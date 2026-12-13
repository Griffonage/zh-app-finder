import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { readFileSync } from "node:fs";
import { setTimeout as delay } from "node:timers/promises";

export function receipt(raw: string, request: string) {
  const data = JSON.parse(raw);
  if (
    data.request !== request ||
    !["offline", "custom", "raycast", "ollama"].includes(data.provider) ||
    ![
      "busy",
      "local",
      "unavailable",
      "cached",
      "cancelled",
      "partial",
      "recognized",
    ].includes(data.state) ||
    !Number.isSafeInteger(data.indexed) ||
    data.indexed < 0 ||
    !Number.isSafeInteger(data.generated) ||
    data.generated < 0 ||
    data.generated > data.indexed
  )
    return;
  const { state, provider, indexed, generated } = data;
  return { state, provider, indexed, generated };
}
export function requestRefresh(
  context: { request: string } | { activateOnly: true },
) {
  const url =
    "raycast://extensions/a7411580828/zh-app-finder/sync-apps?context=" +
    encodeURIComponent(JSON.stringify(context));
  execFileSync("/usr/bin/open", ["-b", "com.raycast.macos", url], {
    stdio: "ignore",
    timeout: 10000,
  });
}
export async function raycastRefresh(dir: string) {
  const request = randomUUID();
  requestRefresh({ request });
  let deadline = Date.now() + 120000;
  let previous = "";
  while (Date.now() < deadline) {
    await delay(500);
    try {
      const raw = readFileSync(join(dir, "zhup-result.json"), "utf8");
      if (previous === raw) continue;
      previous = raw;
      const progress = JSON.parse(raw);
      if (
        progress.request === request &&
        progress.state === "working" &&
        Number.isSafeInteger(progress.pending) &&
        progress.pending > 0
      ) {
        deadline = Date.now() + 120000;
        continue;
      }
      const result = receipt(raw, request);
      if (result) return result;
    } catch {
      /* Raycast hasn't written the receipt yet. */
    }
  }
  throw Error("unconfirmed");
}
