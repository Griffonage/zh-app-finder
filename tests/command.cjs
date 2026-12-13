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
const recognition = require("../package.json").preferences.find(
  (pref) => pref.name === "recognition",
);
assert.equal(recognition.default, "raycast");
let prefs = { recognition: recognition.default };
const progress = [];
const provider = {
  getPreferenceValues: () => prefs,
  environment: { supportPath: fake, canAccess: () => true, launchType: "user" },
  AI: {
    ask: async (prompt) => {
      asks++;
      const resultPath = path.join(fake, "zhup-result.json");
      if (fs.existsSync(resultPath))
        progress.push(JSON.parse(fs.readFileSync(resultPath)));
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
    removeItem: async (k) => delete stored[k],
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
        discoverLocal: async (previous, registered, incremental) => {
          assert.equal(incremental, provider.environment.launchType === "back");
          scans++;
          if (incremental && previous.length === registered.length) return null;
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
    prefs = { recognition: "offline" };
    apps.push({ name: "Before", path: "/Applications/Before.app" });
    await run();
    assert.equal(asks, 1);
    provider.environment.launchType = "back";
    prefs = { recognition: "raycast", automaticUpdates: false };
    stored["last-scan"] = 0;
    const paused = scans;
    await run();
    assert.equal(scans, paused);
    prefs = { recognition: "raycast", updateMinutes: "10" };
    stored["last-scan"] = Date.now();
    await run();
    assert.equal(stored["recognition-cutoff"], undefined);
    assert.equal(
      require("../package.json").preferences.find(
        (p) => p.name === "recognizeNew",
      ).default,
      false,
    );
    prefs.recognizeNew = true;
    await run();
    assert.ok(stored["recognition-cutoff"]);
    await new Promise((r) => setTimeout(r, 8));
    const calls = scans;
    await run();
    assert.equal(scans, calls);
    apps.push({ name: "After", path: "/Applications/After.app" });
    stored["last-scan"] = Date.now() - 610000;
    await run();
    assert.equal(asks, 2);
    assert.equal(prompts.length, 2);
    const snap = JSON.parse(
      fs.readFileSync(path.join(fake, "apps-v1.json")),
    ).rows;
    assert.equal(snap.find((x) => x.name === "Before").source, "");
    assert.equal(snap.find((x) => x.name === "After").source, "Raycast AI");
    // An unchanged index may still contain an eligible AI retry.
    const indexPath = path.join(fake, "apps-v1.json");
    const retryData = JSON.parse(fs.readFileSync(indexPath));
    const afterRow = retryData.rows.find((r) => r.name === "After");
    afterRow.source = "";
    afterRow.retry = Date.now() + 3600000;
    fs.writeFileSync(indexPath, JSON.stringify(retryData));
    stored["last-scan"] = 0;
    await run();
    assert.equal(asks, 2);
    afterRow.retry = Date.now() - 1;
    fs.writeFileSync(indexPath, JSON.stringify(retryData));
    stored["last-scan"] = 0;
    await run();
    assert.equal(asks, 3);
    assert.equal(prompts.length, 2);
    const addMany = (prefix, n) => {
      for (let i = 0; i < n; i++)
        apps.push({
          name: prefix + i,
          path: "/Applications/" + prefix + i + ".app",
        });
    };
    addMany("AutoTool", 27);
    stored["last-scan"] = 0;
    await run();
    const rows = () =>
      JSON.parse(fs.readFileSync(path.join(fake, "apps-v1.json"))).rows;
    assert.equal(
      rows().filter(
        (x) => x.name.startsWith("AutoTool") && x.source === "Raycast AI",
      ).length,
      27,
    );
    assert.equal(rows().find((x) => x.name === "Before").source, "");
    assert.equal(prompts.length, 2);
    provider.environment.launchType = "user";
    addMany("ManualTool", 53);
    approved = false;
    const before = asks;
    await run();
    assert.equal(asks, before);
    assert.equal(prompts.length, 3);
    assert.match(prompts.at(-1).title, /54/);
    // Discovery may span multiple milliseconds. Preview the newest three.
    const sample = rows()
      .filter((row) => row.name.startsWith("ManualTool"))
      .sort((a, b) => b.discoveredAt - a.discoveredAt)
      .slice(0, 3)
      .map((row) => row.name);
    assert.equal(
      prompts.at(-1).message.split("\n")[1],
      sample.join("、") + " 等 54 款",
    );
    approved = true;
    const request = "00000000-1111-2222-3333-444444444444";
    await m.exports.default({ launchContext: { request } });
    assert.equal(prompts.length, 4);
    assert.ok(progress.length > 1);
    assert.equal(progress[0].pending, 54);
    assert.ok(
      progress.every(
        (x) => x.request === request && x.state === "working" && x.pending > 0,
      ),
    );
    const receipt = JSON.parse(
      fs.readFileSync(path.join(fake, "zhup-result.json")),
    );
    assert.deepEqual(receipt, {
      request,
      state: "partial",
      provider: "raycast",
      indexed: apps.length,
      generated: 40,
    });
    assert.equal(asks, 10);
    assert.equal(rows().filter((x) => !x.source).length, 14);
    await run();
    assert.equal(asks, 10);
    // Advance the rolling minute without sleeping or losing the hourly budget.
    const ledger = path.join(fake, "raycast-ai-requests.json");
    fs.writeFileSync(
      ledger,
      JSON.stringify(JSON.parse(fs.readFileSync(ledger)).map((t) => t - 61000)),
    );
    await run();
    assert.equal(asks, 12);
    assert.equal(
      rows().filter((x) => x.source === "Raycast AI").length,
      apps.length,
    );
    const after = asks;
    await run();
    assert.equal(asks, after);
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
