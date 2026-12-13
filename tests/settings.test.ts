import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { nativeOptions, defaults, due, candidates } from "../src/settings";
import { makeEngine } from "../src/model";
import { merge, synchronize } from "../src/storage";
import { setPrivate } from "../src/privacy";
import { receipt } from "../src/bridge";

test("默认选用 Raycast AI，每十分钟执行一次，支持更改频率与暂停", () => {
  const opts = nativeOptions({});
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
  for (const updateMinutes of ["0", "-1", "1.5", "1441", "abc", ""])
    assert.equal(nativeOptions({ updateMinutes }).minutes, defaults.minutes);
  assert.equal(nativeOptions({ updateMinutes: "24" }).minutes, 24);
});

test("只有自定义服务读取原生密钥，切换服务不复用密钥", () => {
  const fields = {
    model: "test",
    endpoint: "https://example.com/v1/chat/completions",
    apiKey: "fake",
  };
  const custom = nativeOptions({ ...fields, recognition: "custom" });
  assert.equal(custom.apiKey, "fake");
  assert.equal(custom.endpoint, fields.endpoint);
  assert.throws(() =>
    makeEngine({ ...custom, endpoint: fields.endpoint + "?secret=x" }),
  );
  for (const recognition of ["raycast", "offline", "ollama"] as const) {
    const other = nativeOptions({ ...fields, recognition });
    assert.equal(other.apiKey, undefined);
    assert.equal(other.endpoint, undefined);
    assert.equal(other.model, recognition === "ollama" ? "test" : undefined);
  }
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
