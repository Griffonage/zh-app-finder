import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import {
  readOptions,
  nativeOptions,
  formOptions,
  defaults,
  due,
  candidates,
} from "../src/settings";
import { makeEngine } from "../src/model";
import { merge, synchronize } from "../src/storage";
import { setPrivate } from "../src/privacy";
import { receipt } from "../src/bridge";

test("默认选用 Raycast AI，每十分钟执行一次，支持更改频率与暂停", () => {
  const opts = readOptions();
  assert.deepEqual(opts, {
    recognition: "raycast",
    automatic: true,
    minutes: 10,
  });
  const mock = { name: "Raycast AI", ask: async () => "[]" };
  assert.equal(makeEngine(opts, mock), mock);
  assert.ok(due(opts, undefined, 0));
  assert.ok(!due(opts, 100, 599999 + 100));
  assert.ok(due(opts, 100, 600000 + 100));
  assert.ok(due({ ...opts, minutes: 2 }, 100, 120100));
  assert.ok(!due({ ...opts, automatic: false }, undefined));
  for (const minutes of ["0", "-1", "1.5", "1441", "abc", ""]) {
    assert.throws(() =>
      formOptions(opts, {
        automatic: true,
        autoAI: false,
        minutes,
      }),
    );
  }
});
test("非自定义服务丢弃地址和密钥，更换主机时禁止复用密钥或自动授权", () => {
  const base = {
    recognition: "custom" as const,
    automatic: true,
    minutes: 15,
  };
  const edit = {
    endpoint: "https://example.com/v1/chat/completions",
    model: "example",
    apiKey: "mock-test",
    automatic: true,
    minutes: "15",
    autoAI: true,
  };
  const custom = formOptions(base, edit, 10);
  assert.equal(custom.recognition, "custom");
  assert.equal(custom.autoSince, 10);
  assert.equal(
    formOptions(custom, { ...edit, apiKey: "" }, 20).apiKey,
    "mock-test",
  );
  assert.throws(() =>
    formOptions(custom, {
      ...edit,
      apiKey: "",
      endpoint: "https://other.example.com/chat/completions",
    }),
  );
  assert.throws(() =>
    formOptions(base, { ...edit, endpoint: "https://example.com/?secret=x" }),
  );
  assert.equal(
    formOptions(custom, { ...edit, clearKey: true }, 30).apiKey,
    undefined,
  );
  for (const recognition of ["raycast", "offline", "ollama"] as const) {
    const switched = nativeOptions({ recognition }, custom, 40);
    assert.equal(switched.apiKey, undefined);
    assert.equal(switched.endpoint, undefined);
    assert.equal(
      readOptions(JSON.stringify({ ...custom, recognition })).apiKey,
      undefined,
    );
  }
  assert.equal(
    nativeOptions({ recognition: "offline" }, custom, 40).autoSince,
    undefined,
  );
  assert.equal(
    formOptions(custom, { ...edit, automatic: false }).autoSince,
    undefined,
  );
});
test("后台仅选启用后新增的未分类项，跳过禁用、已识别、已有词条、首次建库与等待重试的项", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "zh-schedule-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const apps = [
    "Initial",
    "Before",
    "Blocked",
    "Calculator",
    "Cached",
    "Retry",
    "NewDemo",
  ].map((name) => ({ name, path: "/Applications/" + name + ".app" }));
  const rows = merge([], apps);
  for (const r of rows.slice(1)) r.discoveredAt = 500;
  rows[1].discoveredAt = 123;
  setPrivate(dir, apps[2], true);
  rows[4].source = "mock";
  rows[5].retry = 1000;
  const approved = candidates(dir, rows, 250, 700);
  assert.deepEqual([...approved.values()], ["NewDemo"]);
  assert.equal(candidates(dir, rows, 0, 700).size, 0);
  assert.deepEqual([...candidates(dir, rows).values()].sort(), [
    "Before",
    "Initial",
    "NewDemo",
    "Retry",
  ]);
  let calls = 0;
  const engine = {
    name: "Raycast AI",
    async ask(prompt: string) {
      calls++;
      assert.deepEqual(JSON.parse(prompt.split("\n").at(-1)!), [
        { id: 0, name: "NewDemo" },
      ]);
      return JSON.stringify([
        {
          id: 0,
          zh: "演示工具",
          tags: ["演示"],
          cat: "doc",
          desc: "用于创建演示",
        },
      ]);
    },
  };
  const run = () =>
    synchronize({ dir, discover: async () => apps, engine, approved });
  assert.equal((await run()).generated, 1);
  assert.equal((await run()).generated, 0);
  assert.equal(calls, 1);
});
test("助手回执由本次请求匹配，只报告服务、状态与数量", () => {
  const data = {
    request: "this",
    state: "cancelled",
    provider: "raycast",
    indexed: 12,
    generated: 0,
  };
  const raw = JSON.stringify({ ...data, apiKey: "fake", name: "private" });
  assert.deepEqual(receipt(raw, "this"), {
    state: data.state,
    provider: data.provider,
    indexed: 12,
    generated: 0,
  });
  assert.equal(receipt(raw, "other"), undefined);
  assert.equal(
    receipt(JSON.stringify({ ...data, provider: "secret" }), "this"),
    undefined,
  );
});

test("原生设置默认开启双开关，切换和重启更新后不发送存量应用", () => {
  const initial = nativeOptions({}, defaults, 100);
  assert.deepEqual(initial, { ...defaults, autoSince: 100 });
  assert.equal(
    nativeOptions({ updateMinutes: "24" }, initial, 150).autoSince,
    100,
  );
  assert.equal(nativeOptions({ updateMinutes: "24" }, initial).minutes, 24);
  for (const updateMinutes of ["", "0", "1441", "1.5", "abc"])
    assert.equal(nativeOptions({ updateMinutes }, initial).minutes, 10);
  for (const native of [
    { automaticUpdates: false },
    { recognizeNew: false },
  ]) {
    const off = nativeOptions(native, initial, 200);
    assert.equal(off.autoSince, undefined);
    assert.equal(nativeOptions({}, off, 250).autoSince, 250);
  }
  const custom = {
    ...initial,
    recognition: "custom" as const,
    apiKey: "mock",
    model: "demo",
    endpoint: "https://example.org",
  };
  // 未选择原生服务时沿用已保存的服务与密钥。
  assert.deepEqual(nativeOptions({}, custom, 300), custom);
  // 相同服务下调度开关不影响密钥，并沿用已有授权起点。
  assert.deepEqual(nativeOptions({ recognition: "custom" }, custom), custom);
  assert.deepEqual(
    nativeOptions({ recognition: "custom", updateMinutes: "24" }, custom),
    { ...custom, minutes: 24 },
  );
  // 切换到离线会丢弃自定义服务的密钥且不设授权起点。
  assert.deepEqual(nativeOptions({ recognition: "offline" }, custom, 200), {
    recognition: "offline",
    automatic: true,
    minutes: 10,
  });
  // Raycast 原生字段填了参数时优先于本地保存的值。
  assert.deepEqual(
    nativeOptions(
      {
        recognition: "custom",
        endpoint: "https://native.example.com/chat/completions",
        apiKey: "native-key",
        model: "native-model",
      },
      custom,
      300,
    ),
    {
      ...custom,
      endpoint: "https://native.example.com/chat/completions",
      apiKey: "native-key",
      model: "native-model",
    },
  );
});

test("大批量回执允许写入数超过八，但不超过索引总数", () => {
  const base = {
    request: "same",
    provider: "raycast",
    state: "recognized",
    indexed: 300,
  };
  const result = (generated: number) =>
    receipt(JSON.stringify({ ...base, generated }), "same");
  assert.equal(result(220)?.generated, 220);
  for (const invalid of [-1, 301, 1.5])
    assert.equal(result(invalid), undefined);
  assert.equal(
    receipt(JSON.stringify({ ...base, state: "working", pending: 12 }), "same"),
    undefined,
  );
});
