import { test } from "node:test";
import assert from "node:assert/strict";
import {
  mkdirSync,
  mkdtempSync,
  realpathSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
  utimesSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { scan, App } from "../src/scan";
import { scanMetadata } from "../src/mac-apps";
import { synchronize } from "../src/storage";

test("后台只解析新增或变化的应用，无变化时保留原索引，手动更新完整读取", async (t) => {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "zh-incremental-")));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const bundle = (name: string, body = "v1") => {
    const path = join(dir, name + ".app");
    mkdirSync(join(path, "Contents"), { recursive: true });
    writeFileSync(join(path, "Contents", "Info.plist"), body);
    return path;
  };
  const a = bundle("Alpha"),
    b = bundle("Beta");
  const parsed: string[] = [];
  let fail = false;
  const read = async (app: App) => {
    parsed.push(app.path);
    if (fail) return false;
    app.bundleId = app.path === a ? "test.a" : "test.b";
    app.localizedName = app.path === a ? "甲" : "乙";
    return true;
  };
  const run = (incremental = true) =>
    synchronize({
      dir,
      discover: (old) => scanMetadata(old, [], incremental, [dir], read),
    });
  const quick = () => synchronize({ dir, discover: (old) => scan(old, [dir]) });
  await quick(); // Simulate an old index without metadata stamps.
  await run();
  assert.deepEqual(parsed.splice(0), [a, b]);
  await quick();
  const index = join(dir, "apps-v1.json");
  utimesSync(index, 1, 1);
  const before = statSync(index);
  await run();
  assert.deepEqual(parsed, []);
  assert.equal(statSync(index).mtimeMs, before.mtimeMs);
  assert.equal(statSync(index).ino, before.ino);
  bundle("Alpha", "v2 updated");
  await quick(); // Must not mark the new file version as already parsed.
  const updated = await run();
  assert.deepEqual(parsed.splice(0), [a]);
  assert.equal(updated.rows.find((r) => r.path === b)?.localizedName, "乙");
  const moved = join(dir, "Moved.app");
  renameSync(b, moved);
  await run();
  assert.deepEqual(parsed.splice(0), [moved]);
  rmSync(moved, { recursive: true });
  assert.deepEqual(
    (await run()).rows.map((r) => r.path),
    [a],
  );
  assert.deepEqual(parsed, []);
  const c = bundle("Gamma");
  fail = true;
  await run();
  fail = false;
  await run();
  await run();
  assert.deepEqual(parsed.splice(0), [c, c]);
  await run(false);
  assert.deepEqual(parsed, [a, c]);
});
