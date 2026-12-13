import {
  environment,
  LaunchType,
  LaunchProps,
  showHUD,
  LocalStorage,
} from "@raycast/api";
import { writeFileSync, renameSync } from "node:fs";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { updateIndex } from "./runtime";
import { preferences, lastScan } from "./preferences";
import { due } from "./settings";
export default async function command(props: LaunchProps) {
  const manual = environment.launchType === LaunchType.UserInitiated;
  try {
    const opts = await preferences();
    if (manual && props?.launchContext?.activateOnly === true) {
      await showHUD(
        opts.automatic
          ? "已启用后台更新 · 每 " + opts.minutes + " 分钟检查一次"
          : "自动更新已暂停，可用 zhset 开启",
      );
      return;
    }
    // The Raycast manifest provides a one-minute tick. No scan or AI call
    // takes place until the user's interval has elapsed.
    if (!manual && !due(opts, await LocalStorage.getItem<number>(lastScan)))
      return;
    const started = Date.now();
    const result = await updateIndex(opts, manual);
    if (result.state !== "busy") await LocalStorage.setItem(lastScan, started);
    if (manual) {
      const request = props?.launchContext?.request;
      if (typeof request === "string" && /^[0-9a-f-]{36}$/.test(request)) {
        const tmp = join(environment.supportPath, randomUUID() + ".tmp");
        const { state, provider, indexed, generated } = result;
        writeFileSync(
          tmp,
          JSON.stringify({ request, state, provider, indexed, generated }),
          { mode: 0o600, flag: "wx" },
        );
        renameSync(tmp, join(environment.supportPath, "zhup-result.json"));
      }
      await showHUD(result.message);
    }
  } catch {
    if (manual) await showHUD("更新未完成，请用 zhset 检查识别服务或稍后重试");
  }
}
