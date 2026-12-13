import { test, TestContext } from "node:test";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  rmSync,
  readFileSync,
  mkdirSync,
  writeFileSync,
  readdirSync,
  renameSync,
  symlinkSync,
  realpathSync,
} from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { tmpdir } from "node:os";
import {
  installSkill,
  installExtension,
  hasExtension,
  extensionName,
} from "../src/install";
import { readMetadata } from "../src/mac-apps";
import { scan } from "../src/scan";
import { merge } from "../src/storage";
import { indexRow, search } from "../src/search";

function temp(t: TestContext) {
  const home = realpathSync(mkdtempSync(join(tmpdir(), "zhapp-setup-")));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  return home;
}
test("技能安装区分宿主，重复运行不覆盖，升级把旧技能移到发现目录以外", (t) => {
  const home = temp(t);
  const source = join(process.cwd(), "integrations/codex/zhup");
  for (const [host, root] of [
    ["codex", ".agents"],
    ["claude", ".claude"],
  ]) {
    const base = join(home, root);
    assert.equal(installSkill(home, source, host), "installed");
    assert.equal(installSkill(home, source, host), "current");
    assert.deepEqual(
      readFileSync(join(base, "skills/zhup/scripts/zhup.sh")),
      readFileSync(join(source, "scripts/zhup.sh")),
    );
    writeFileSync(join(base, "skills/zhup/SKILL.md"), "private customization");
    assert.equal(installSkill(home, source, host), "upgraded");
    const backups = join(base, "skill-backups");
    assert.equal(
      readFileSync(
        join(backups, readdirSync(backups)[0], "zhup/SKILL.md"),
        "utf8",
      ),
      "private customization",
    );
    assert.deepEqual(readdirSync(join(base, "skills")), ["zhup"]);
  }
  assert.throws(() => installSkill(home, source, "bad"));
});
test("校验失败不安装，已安装版本可恢复，拒绝符号链接和开发中扩展", (t) => {
  const home = temp(t);
  const archive = readFileSync("release/zh-app-finder.zip");
  const hash = createHash("sha256").update(archive).digest("hex");
  const target = join(home, "extensions", extensionName);
  assert.throws(() => installExtension(home, archive, "invalid"), /archive/);
  assert.deepEqual(readdirSync(home), []);
  assert.equal(installExtension(home, archive, hash), "installed");
  assert.equal(hasExtension(target), true);
  assert.equal(installExtension(home, archive, hash), "current");
  const manifest = JSON.parse(
    readFileSync(join(target, "package.json"), "utf8"),
  );
  writeFileSync(
    join(target, "package.json"),
    JSON.stringify({ ...manifest, author: "other" }),
  );
  assert.throws(() => installExtension(home, archive, hash), /conflict/);
  writeFileSync(
    join(target, "package.json"),
    JSON.stringify({ ...manifest, author: "griffonage" }),
  );
  writeFileSync(join(target, "sync-apps.js"), "old");
  assert.equal(installExtension(home, archive, hash), "upgraded");
  const backups = join(home, "zhup-backups");
  assert.equal(
    readFileSync(
      join(backups, readdirSync(backups)[0], extensionName, "sync-apps.js"),
      "utf8",
    ),
    "old",
  );
  writeFileSync(join(target, "cli.pid"), "1");
  assert.throws(() => installExtension(home, archive, hash), /conflict/);
  renameSync(target, join(home, "saved"));
  symlinkSync(join(home, "saved"), target);
  assert.throws(() => installExtension(home, archive, hash), /conflict/);
});
test(
  "离线读取中文名称，应用跨目录移动后按包标识沿用缓存并清理旧路径",
  { skip: process.platform !== "darwin" },
  async (t) => {
    const home = temp(t);
    const app = join(home, "First/PaletteDemo.app");
    const locale = join(app, "Contents/Resources/zh-Hans.lproj");
    mkdirSync(locale, { recursive: true });
    writeFileSync(
      join(app, "Contents/Info.plist"),
      JSON.stringify({
        CFBundleIdentifier: "com.example.palette",
        LSApplicationCategoryType: "public.app-category.graphics-design",
      }),
    );
    writeFileSync(
      join(locale, "InfoPlist.strings"),
      '"CFBundleDisplayName" = "示例色板";',
    );
    const discover = async () => {
      const apps = await scan([], [home]);
      await Promise.all(apps.map(readMetadata));
      return apps;
    };
    const old = merge([], await discover());
    assert.equal(old[0].bundleId, "com.example.palette");
    assert.equal(old[0].info.zh, "示例色板");
    assert.equal(search(old.map(indexRow), "设计").length, 1);
    old[0].source = "mock";
    old[0].info.zh = "自定义色板";
    const moved = join(home, "Second/NewPalette.app");
    mkdirSync(join(home, "Second"));
    renameSync(app, moved);
    const rows = merge(old, await discover());
    assert.equal(rows.length, 1);
    assert.equal(rows[0].path, moved);
    assert.equal(rows[0].info.zh, "自定义色板");
    assert.equal(rows[0].discoveredAt, undefined);
  },
);

test(
  "Mac 安装入口复用已有 Node，并将标准输入和参数原样传给技能",
  { skip: process.platform !== "darwin" },
  async (t) => {
    const { execFileSync } = await import("node:child_process");
    const home = temp(t);
    const wrapper = join(home, "zhup.sh");
    writeFileSync(
      wrapper,
      readFileSync("integrations/codex/zhup/scripts/zhup.sh"),
    );
    writeFileSync(
      join(home, "zhup.cjs"),
      "process.stdout.write(process.argv[2] + require('fs').readFileSync(0,'utf8'))",
    );
    const options = {
      env: { HOME: home, PATH: process.env.PATH },
      input: '{"items":[]}',
      encoding: "utf8" as const,
    };
    assert.equal(
      execFileSync("/bin/zsh", ["-f", wrapper, "apply"], options),
      'apply{"items":[]}',
    );
    assert.deepEqual(readdirSync(home).sort(), ["zhup.cjs", "zhup.sh"]);
  },
);
