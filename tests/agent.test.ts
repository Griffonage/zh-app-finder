import test from "node:test";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  rmSync,
  readFileSync,
  statSync,
  writeFileSync,
  existsSync,
} from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { runAgent } from "../src/agent";
import { setPrivate } from "../src/privacy";
import { load, clearIndex } from "../src/storage";
import { indexRow, search } from "../src/search";
const app = (name: string) => ({
  name,
  path: "/Applications/" + name + ".app",
  bundleId: "local.marker." + name,
  localizedName: "LocalSecret",
});
const info = {
  id: 0,
  zh: "色板工具",
  tags: ["配色", "取色"],
  cat: "image",
  desc: "采集和管理颜色",
};
test("助手默认只返回数量；按范围授权，写回后中文可搜且不会重复外发", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "zhup-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const apps = [app("OldDemo"), app("Calculator")];
  const invoke = (mode: string, input?: string) =>
    runAgent({ dir, mode, input, discover: async () => apps });
  assert.deepEqual(await invoke("sync"), {
    indexed: 2,
    newUnknown: 0,
    unknown: 1,
  });
  assert.deepEqual(await invoke("new"), { apps: [] });
  apps.push(
    app("NewDemo"),
    app("BlockedDemo"),
    app("Vault"),
    app("bad@example.com"),
  );
  setPrivate(dir, apps[3], true);
  assert.deepEqual(await invoke("sync"), {
    indexed: 6,
    newUnknown: 1,
    unknown: 2,
  });
  const first = (await invoke("new")) as { batch: string; apps: object[] };
  assert.deepEqual(first.apps, [{ id: 0, name: "NewDemo" }]);
  assert.doesNotMatch(
    JSON.stringify(first),
    /local.marker|LocalSecret|Applications|BlockedDemo|OldDemo|Vault|@example/,
  );
  const pending = join(dir, "zhup-pending.json");
  assert.equal(statSync(pending).mode & 0o777, 0o600);
  assert.doesNotMatch(readFileSync(pending, "utf8"), /Demo|Applications/);
  const input = JSON.stringify({
    batch: first.batch,
    items: [{ ...info, path: "/tmp/Replace.app" }],
  });
  await assert.rejects(invoke("apply", input.replace(first.batch, "fake")));
  await assert.rejects(invoke("apply", input.replace("image", "bad-cat")));
  assert.deepEqual(await invoke("apply", input), { updated: 1 });
  await assert.rejects(invoke("apply", input));
  assert.equal(
    search(load(dir).rows.map(indexRow), "配色")[0].row.path,
    apps[2].path,
  );
  assert.deepEqual(await invoke("new"), { apps: [] });
  const next = (await invoke("unknown")) as { batch: string; apps: object[] };
  assert.deepEqual(next.apps, [{ id: 0, name: "OldDemo" }]);
  setPrivate(dir, apps[0], true);
  await assert.rejects(
    invoke("apply", JSON.stringify({ batch: next.batch, items: [info] })),
  );
  clearIndex(dir);
  assert.equal(existsSync(pending), false);
});
test("卸载或替换应用后无法把助手结果写到另一款应用", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "zhup-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const apps = [app("PlainDemo")];
  const discover = async () => apps;
  const { batch } = (await runAgent({ dir, mode: "unknown", discover })) as {
    batch: string;
  };
  apps[0].bundleId = "changed.app";
  await assert.rejects(
    runAgent({
      dir,
      mode: "apply",
      discover,
      input: JSON.stringify({ batch, items: [info] }),
    }),
  );
  assert.equal(load(dir).rows[0].source, "");
});

test("助手每批最多八款，过期批次不能写入", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "zhup-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const apps = Array.from({ length: 10 }, (_, i) => app("ExampleTool" + i));
  const invoke = (mode: string, input?: string) =>
    runAgent({ dir, mode, input, discover: async () => apps });
  const result = (await invoke("unknown")) as { batch: string; apps: object[] };
  assert.equal(result.apps.length, 8);
  const path = join(dir, "zhup-pending.json");
  const ticket = JSON.parse(readFileSync(path, "utf8"));
  ticket.expires = Date.now() - 1;
  writeFileSync(path, JSON.stringify(ticket));
  await assert.rejects(
    invoke("apply", JSON.stringify({ batch: result.batch, items: [info] })),
  );
  assert.equal(load(dir).rows.filter((r) => r.source).length, 0);
});
