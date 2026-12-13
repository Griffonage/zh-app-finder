import { environment, LaunchType, showHUD } from "@raycast/api";
import { refresh } from "./runtime";
export default async function command() {
  const manual = environment.launchType === LaunchType.UserInitiated;
  try {
    const { busy, rows } = await refresh();
    if (manual)
      await showHUD(
        busy
          ? "索引正在更新"
          : `已在本机索引 ${rows.length} 款应用 · 未调用 AI`,
      );
  } catch {
    if (manual) await showHUD("更新失败，已保留上次索引");
  }
}
