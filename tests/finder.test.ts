import test, { TestContext } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { tmpdir } from "node:os";
import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  symlinkSync,
  rmSync,
  realpathSync,
  utimesSync,
} from "node:fs";
import { createServer } from "node:http";
import { scan, App } from "../src/scan";
import { lookup, readMappings, saveMappings } from "../src/mappings";
import {
  clearIndex,
  merge,
  load,
  synchronize,
  reserveAIRequest,
} from "../src/storage";
import { makeEngine, parseReply, promptFor } from "../src/model";
import { search, indexRow } from "../src/search";
const app = (name: string): App => ({
  name,
  path: "/Applications/" + name + ".app",
  bundleId: "test." + name,
});
const testApps = [
  "Reqable",
  "Charles",
  "Proxyman",
  "Fiddler Everywhere",
  "Postman",
  "WeChat",
  "Keka",
  "CleanShot X",
  "Visual Studio Code",
].map(app);
const approve = (apps: App[]) => new Map(apps.map((a) => [a.path, a.name]));
const output = {
  id: 0,
  zh: "测试软件",
  desc: "分析网络流量",
  tags: ["分析", "网络", "抓包"],
  cat: "proxy",
};
const result = (id = 0) => JSON.stringify([{ ...output, id }]);
function tmp(t: TestContext) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "zh-finder-")));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}
test("中文、拼音和首字母搜索，限定分类与多词交集", () => {
  const items = merge([], testApps).map(indexRow);
  const names = (q: string, filter?: string) =>
    search(items, q, filter).map((x) => x.row.name);
  const expected = ["Charles", "Fiddler Everywhere", "Proxyman", "Reqable"];
  for (const q of ["抓包", "zhuabao", "ZB", "抓 包"])
    assert.deepEqual(names(q).slice(0, 4).sort(), expected);
  assert.deepEqual(names("抓包", "开发工具/网络调试").sort(), expected);
  assert.deepEqual(names("抓包", "系统工具"), []);
  assert.deepEqual(names("抓包 req", "开发工具"), ["Reqable"]);
  assert.equal(names("微信")[0], "WeChat");
  assert.equal(names("vScOdE")[0], "Visual Studio Code");
  assert.equal(names("截图")[0], "CleanShot X");
  assert.equal(names("滚图")[0], "CleanShot X");
  assert.equal(names("解压")[0], "Keka");
});
test("合并应用目录和注册列表，过滤嵌套包、重复链接与失效路径", async (t) => {
  const dir = tmp(t);
  function bundle(rel: string) {
    const path = join(dir, rel + ".app");
    mkdirSync(join(path, "Contents"), { recursive: true });
    writeFileSync(join(path, "Contents", "Info.plist"), "");
    return path;
  }
  const a = bundle("Apps/Tools/One"),
    b = bundle("More/Two"),
    child = bundle("Apps/Tools/One.app/Contents/Helper");
  symlinkSync(a, join(dir, "Apps", "Alias.app"));
  const rows = await scan(
    [
      { name: "Two", path: b },
      { name: "Helper", path: child },
      { name: "Gone", path: join(dir, "NotFound.app") },
    ],
    [join(dir, "Apps")],
  );
  assert.equal(rows.length, 2);
  assert.ok(rows.some((r) => r.path === b));
  assert.ok(rows.some((r) => realpathSync(r.path) === a));
});
test("首轮识别后不重复请求，增装 SouthSample 只发送新应用，卸载即移除", async (t) => {
  const dir = tmp(t);
  let apps = [app("NorthSample")];
  const calls: string[] = [];
  const engine = {
    name: "mock",
    async ask(text: string) {
      calls.push(text);
      return result();
    },
  };
  const sync = () =>
    synchronize({
      dir,
      engine,
      approved: approve(apps),
      discover: async () => apps,
    });
  await sync();
  await sync();
  assert.equal(calls.length, 1);
  apps.push(app("SouthSample"));
  await sync();
  assert.equal(calls.length, 2);
  assert.match(calls[1], /SouthSample/);
  assert.doesNotMatch(calls[1], /NorthSample/);
  assert.equal(search(load(dir).rows.map(indexRow), "抓包").length, 2);
  apps = [{ ...apps[1], path: "/Users/test/Applications/SouthSample.app" }];
  await sync();
  assert.equal(calls.length, 2);
  assert.equal(load(dir).rows.length, 1);
  assert.equal(load(dir).rows[0].path, apps[0].path);
});
test("只接受合法中文资料、有效分类和唯一请求序号", () => {
  assert.equal(parseReply("prefix " + result() + " suffix", 1).size, 1);
  for (const payload of [
    "broken",
    result(8),
    JSON.stringify([output, output]),
    JSON.stringify([{ ...output, cat: "__proto__" }]),
    JSON.stringify([{ ...output, zh: "English" }]),
  ])
    assert.equal(parseReply(payload, 1).size, 0);
  const text = promptFor([
    {
      name: "Demo",
      path: "/Users/hidden/Demo.app",
      localizedName: "私有",
      bundleId: "test.demo",
    },
  ]);
  assert.doesNotMatch(text, /hidden|私有|Applications/);
  assert.doesNotMatch(text, /test.demo/);
  assert.deepEqual(JSON.parse(text.split("\n").at(-1)!), [
    { id: 0, name: "Demo" },
  ]);
});
test("部分响应仅重试缺失项，API 失败时保留原缓存", async (t) => {
  const dir = tmp(t),
    discover = async () => [app("UnoSample"), app("DuoSample")];
  const approved = approve(await discover());
  let calls = 0;
  const engine = {
    name: "mock",
    async ask() {
      calls++;
      return result();
    },
  };
  await synchronize({ dir, approved, engine, discover });
  assert.equal(load(dir).rows.filter((x) => x.source).length, 1);
  await synchronize({ dir, approved, engine, discover });
  assert.equal(calls, 1);
  await synchronize({ dir, approved, engine, discover, retry: true });
  assert.equal(calls, 2);
  assert.equal(load(dir).rows.filter((x) => x.source).length, 2);
  const err = await synchronize({
    dir,
    engine: {
      name: "mock",
      async ask() {
        throw Error("secret");
      },
    },
    discover,
    approved,
    target: app("UnoSample").path,
  });
  assert.ok(err.lastError);
  assert.doesNotMatch(err.lastError, /secret/);
  assert.equal(load(dir).rows[0].info.zh, output.zh);
});
test("同步互斥，过期锁与损坏缓存可恢复", async (t) => {
  const dir = tmp(t),
    discover = async () => testApps;
  writeFileSync(join(dir, "apps-v1.json"), "broken");
  assert.equal(load(dir).rows.length, 0);
  const lock = join(dir, "sync.lock");
  writeFileSync(lock, "stale");
  utimesSync(lock, 1, 1);
  const [first, second] = await Promise.all([
    synchronize({ dir, discover }),
    synchronize({ dir, discover }),
  ]);
  assert.equal(first.busy, false);
  assert.equal(second.busy, true);
  assert.equal(load(dir).rows.length, testApps.length);
  await assert.rejects(synchronize({ dir, discover: async () => [] }));
  assert.equal(load(dir).rows.length, testApps.length);
});
test("自定义模型仅接受本机 HTTP 或 HTTPS，离线模式不会调用模型", () => {
  assert.throws(() =>
    makeEngine({
      recognition: "custom",
      endpoint: "http://example.com",
      model: "demo",
    }),
  );
  assert.throws(() =>
    makeEngine({
      recognition: "custom",
      endpoint: "https://example.com/chat/completions?secret=x",
      model: "demo",
    }),
  );
  assert.equal(makeEngine({ recognition: "offline" }), undefined);
  assert.equal(makeEngine({ recognition: "raycast" }), undefined);
  assert.equal(makeEngine({ recognition: "ollama" })?.name, "Ollama");
});
test("通过本机模拟 Chat Completions 验证请求与缓存", async (t) => {
  const dir = tmp(t);
  let request = "",
    auth = "";
  const server = createServer(async (req, res) => {
    auth = req.headers.authorization || "";
    for await (const chunk of req) request += chunk;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ choices: [{ message: { content: result() } }] }));
  });
  await new Promise<void>((resolve, reject) =>
    server.once("error", reject).listen(0, "127.0.0.1", resolve),
  );
  t.after(() => {
    server.close();
  });
  const address = server.address();
  assert.ok(address && typeof address === "object");
  const engine = makeEngine({
    recognition: "custom",
    endpoint: "http://127.0.0.1:" + address.port + "/v1/chat/completions",
    model: "demo",
    apiKey: "test-only",
  });
  const r = await synchronize({
    dir,
    engine,
    approved: approve([app("Demo")]),
    discover: async () => [app("Demo")],
  });
  assert.equal(r.generated, 1);
  assert.equal(JSON.parse(request).model, "demo");
  assert.equal(auth, "Bearer test-only");
  assert.doesNotMatch(request, /Applications|test-only/);
  assert.equal(load(dir).rows[0].source, "自定义 AI");
});

test("模型输出未分类时，沿用词库的两级分类并保留生成的描述", async (t) => {
  const dir = tmp(t);
  const engine = {
    name: "mock",
    async ask() {
      return JSON.stringify([{ ...output, cat: "other" }]);
    },
  };
  const res = await synchronize({
    dir,
    engine,
    approved: approve([app("App Store")]),
    target: app("App Store").path,
    discover: async () => [app("App Store")],
  });
  assert.equal(res.rows[0].info.cat, "system");
  assert.equal(load(dir).rows[0].info.desc, output.desc);
  assert.equal(load(dir).rows[0].info.cat, "system");
});

test("新装只显示首次建库以后发现的应用，支持组合词、七天过期与移动路径", async () => {
  const { recent } = await import("../src/search");
  const base = merge([], [app("Charles")]);
  assert.equal(search(base.map(indexRow), "新装").length, 0);
  const rows = merge(base, [app("Charles"), app("Proxyman"), app("Keka")]);
  assert.deepEqual(
    search(rows.map(indexRow), "新装 抓包").map((r) => r.row.name),
    ["Proxyman"],
  );
  assert.equal(recent(rows[1], rows[1].discoveredAt! + 7 * 86400000), false);
  const moved = merge(rows, [
    { ...app("Charles"), path: "/Applications/Tools/Charles.app" },
    app("Keka"),
  ]);
  assert.equal(moved[0].discoveredAt, undefined);
  assert.equal(moved[1].discoveredAt, rows[2].discoveredAt);
});

test("旧设置、缺省设置和越界授权都不会调用模型", async (t) => {
  const dir = tmp(t),
    apps = [app("NewApp"), app("Charles")],
    discover = async () => apps;
  let calls = 0;
  const engine = {
    name: "mock",
    async ask() {
      calls++;
      return result();
    },
  };
  for (const settings of [
    {},
    { provider: "auto" },
    { provider: "custom" },
    { recognition: "invalid" },
  ]) {
    assert.equal(
      makeEngine(settings as import("../src/model").Settings, engine),
      undefined,
    );
  }
  await synchronize({ dir, discover, engine });
  await synchronize({
    dir,
    discover,
    engine,
    approved: new Map([[apps[0].path, "Different"]]),
  });
  await synchronize({ dir, discover, engine, approved: approve([apps[1]]) });
  assert.equal(calls, 0);
  await synchronize({ dir, discover, engine, approved: approve(apps) });
  assert.equal(calls, 1);
});
test("隐私标记拦截 AI、清缓存保留标记、损坏配置时拒绝共享", async (t) => {
  const { canShare, setPrivate } = await import("../src/privacy");
  const { clearIndex } = await import("../src/storage");
  const dir = tmp(t),
    apps = [app("DemoCase")],
    discover = async () => apps;
  for (const bad of [
    "token-123",
    "123456789",
    "Team@Company",
    "内部系统",
    "Vault",
    "password",
    "Secret",
  ]) {
    assert.equal(canShare(dir, app(bad)), false, bad);
  }
  setPrivate(dir, apps[0], true);
  let calls = 0;
  await synchronize({
    dir,
    discover,
    engine: {
      name: "mock",
      ask: async () => {
        calls++;
        return result();
      },
    },
    approved: approve(apps),
    target: apps[0].path,
  });
  assert.equal(calls, 0);
  clearIndex(dir);
  assert.equal(load(dir).rows.length, 0);
  assert.equal(canShare(dir, apps[0]), false);
  setPrivate(dir, apps[0], false);
  assert.ok(canShare(dir, apps[0]));
  writeFileSync(join(dir, "private-apps.json"), "invalid");
  assert.equal(canShare(dir, apps[0]), false);
});

test("自定义词优先于应用名、特殊指令和分类，不重复、不模糊误匹配", () => {
  const target = app("WeChat");
  const items = merge([], testApps).map(indexRow);
  const mappings = ["Keka", "新装", "待识别", "zhset", "C++ 入门", "微信"].map(
    (keyword) => ({ ...target, keyword }),
  );
  for (const q of [" kEKa ", "新装", "待识别", "zhset", "C++ 入门", "微信"]) {
    const mapping = lookup(mappings, q);
    assert.ok(mapping);
    for (const filter of ["", "其他分类"]) {
      const results = search(items, q, filter, mapping);
      assert.equal(results[0].row.path, target.path);
      assert.equal(results.filter((i) => i.row.path === target.path).length, 1);
    }
  }
  assert.equal(lookup(mappings, "C 入门"), undefined);
  assert.equal(lookup(mappings, "Kek"), undefined);
  assert.equal(search(items, "Keka")[0].row.name, "Keka");
});

test("清除、AI 更新、应用移动或被替换都不改写映射或改绑同名应用", async (t) => {
  const dir = tmp(t);
  const target = app("SyntheticDemo");
  const mapping = { ...target, keyword: "私人关键词" };
  saveMappings(dir, [], [mapping]);
  const bytes = () => readFileSync(join(dir, "user-mappings.json"));
  const before = bytes();
  let prompt = "";
  const updated = await synchronize({
    dir,
    discover: async () => [target],
    target: target.path,
    approved: approve([target]),
    engine: {
      name: "Test",
      ask: async (text) => {
        prompt = text;
        return result();
      },
    },
  });
  assert.equal(updated.generated, 1);
  assert.ok(prompt && !prompt.includes(mapping.keyword));
  for (const replacement of [
    { ...target, path: "/Other/SyntheticDemo.app" },
    { ...target, bundleId: "other.id" },
    app("私人关键词"),
  ]) {
    const { rows } = await synchronize({
      dir,
      discover: async () => [replacement],
    });
    assert.deepEqual(
      search(rows.map(indexRow), mapping.keyword, "", mapping),
      [],
    );
    assert.deepEqual(bytes(), before);
  }
  clearIndex(dir);
  assert.deepEqual(bytes(), before);
  assert.deepEqual(readMappings(dir), [mapping]);
});

test("手动保存、修改、删除映射，拒绝重名、过期编辑和损坏文件覆盖", (t) => {
  const dir = tmp(t);
  const a = { ...app("A"), keyword: "Work" };
  const b = { ...app("B"), keyword: " work " };
  assert.throws(() => saveMappings(dir, [], [a, b]));
  assert.throws(() => saveMappings(dir, [], [{ ...a, keyword: " " }]));
  saveMappings(dir, [], [a]);
  assert.throws(() => saveMappings(dir, [], [b]));
  assert.deepEqual(readMappings(dir), [a]);
  saveMappings(dir, [a], [b]);
  assert.deepEqual(readMappings(dir), [b]);
  saveMappings(dir, [b], []);
  assert.deepEqual(readMappings(dir), []);
  const path = join(dir, "user-mappings.json");
  writeFileSync(path, "invalid");
  assert.throws(() => saveMappings(dir, [], [a]));
  assert.equal(readFileSync(path, "utf8"), "invalid");
});

test("Raycast AI 的滚动分钟与小时额度跨刷新共享，清除索引不重置", (t) => {
  const dir = tmp(t),
    start = Date.now();
  for (let minute = 0; minute < 10; minute++) {
    for (let i = 0; i < 10; i++)
      assert.equal(reserveAIRequest(dir, start + minute * 60000), true);
    assert.equal(reserveAIRequest(dir, start + minute * 60000 + 59999), false);
  }
  clearIndex(dir);
  assert.equal(reserveAIRequest(dir, start + 3599999), false);
  assert.equal(reserveAIRequest(dir, start + 3600000), true);
});
test("映射保存能恢复中断的写入，不抢占活跃锁或覆盖后续编辑", (t) => {
  const dir = tmp(t),
    file = join(dir, "user-mappings.json"),
    lock = file + ".lock";
  const first = { ...app("A"), keyword: "one" },
    second = { ...app("B"), keyword: "two" };
  saveMappings(dir, [], [first]);
  writeFileSync(file + ".tmp", "incomplete");
  mkdirSync(lock);
  assert.throws(() => saveMappings(dir, [first], [second]));
  assert.equal(readFileSync(file + ".tmp", "utf8"), "incomplete");
  assert.deepEqual(readMappings(dir), [first]);
  utimesSync(lock, 1, 1);
  saveMappings(dir, [first], [second]);
  assert.throws(() => saveMappings(dir, [first], []));
  assert.deepEqual(readMappings(dir), [second]);
});
