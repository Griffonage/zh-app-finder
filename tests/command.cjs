const vm = require("node:vm");
const fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict"),
  os = require("node:os");
const { buildSync } = require("esbuild");
const fake = fs.mkdtempSync(path.join(os.tmpdir(), "zhup-harness-"));
const { outputFiles } = buildSync({
  entryPoints: ["src/sync-apps.ts"],
  platform: "node",
  format: "cjs",
  bundle: true,
  write: false,
  external: ["@raycast/api", "./mac-apps", "./scan"],
});
const { text } = outputFiles[0];
let apps = [{ name: "InitialDemo", path: "/Applications/InitialDemo.app" }],
  messages = [],
  prompts = [],
  asks = 0,
  approved = false,
  scans = 0,
  stored = {};
const scan = {
  stem: (p) => path.basename(p, ".app"),
  visible: (p) => p.endsWith(".app"),
  scan: async () => apps,
};
let prefs = {};
const provider = {
  getPreferenceValues: () => prefs,
  environment: { supportPath: fake, canAccess: () => true, launchType: "user" },
  AI: {
    ask: async (prompt) => {
      asks++;
      return JSON.stringify(
        JSON.parse(prompt.split("\n").at(-1)).map((o) => ({
          id: o.id,
          zh: "测试应用",
          desc: "本地测试应用的功能",
          tags: ["测试"],
          cat: "doc",
        })),
      );
    },
  },
  LaunchType: { UserInitiated: "user", Background: "back" },
  confirmAlert: async (o) => {
    prompts.push(o);
    return approved;
  },
  LocalStorage: {
    getItem: async (k) => stored[k],
    setItem: async (k, v) => (stored[k] = v),
  },
  getApplications: async () => apps,
  showHUD: async (msg) => messages.push(msg),
};
const m = { exports: {} };
vm.runInNewContext(text, {
  module: m,
  require(x) {
    if (x === "@raycast/api") return provider;
    if (x === "./mac-apps")
      return {
        discoverLocal: async () => {
          scans++;
          return apps;
        },
      };
    if (x === "./scan") return scan;
    return require(x);
  },
  console,
  AbortSignal,
  URL,
  setTimeout,
  clearTimeout,
});
const run = () => m.exports.default({});
(async () => {
  try {
    await run();
    assert.equal(asks, 0);
    assert.equal(prompts.length, 1);
    assert.match(prompts[0].message, /Raycast AI/);
    approved = true;
    await run();
    assert.equal(asks, 1);
    await run();
    assert.equal(asks, 1);
    assert.match(messages.at(-1), /无需识别/);
    prefs = { indexProvider: "offline" };
    apps.push({ name: "Before", path: "/Applications/Before.app" });
    await run();
    assert.equal(asks, 1);
    provider.environment.launchType = "back";
    prefs = { indexProvider: "raycast", automaticUpdates: false };
    stored["zhapp-last-scan-v2"] = 0;
    const paused = scans;
    await run();
    assert.equal(scans, paused);
    prefs = { indexProvider: "raycast", updateMinutes: "10" };
    stored["zhapp-last-scan-v2"] = Date.now();
    await run();
    assert.ok(JSON.parse(stored["zhapp-settings-v2"]).autoSince);
    await new Promise((r) => setTimeout(r, 8));
    const calls = scans;
    await run();
    assert.equal(scans, calls);
    apps.push({ name: "After", path: "/Applications/After.app" });
    stored["zhapp-last-scan-v2"] = Date.now() - 610000;
    await run();
    assert.equal(asks, 2);
    assert.equal(prompts.length, 2);
    const snap = JSON.parse(
      fs.readFileSync(path.join(fake, "apps-v1.json")),
    ).rows;
    assert.equal(snap.find((x) => x.name === "Before").source, "");
    assert.equal(snap.find((x) => x.name === "After").source, "Raycast AI");
    console.log(
      "Command simulation OK: preview, cancel, approved AI, cache, offline, elapsed interval, native preferences, cutoff",
    );
  } finally {
    fs.rmSync(fake, { recursive: true, force: true });
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
