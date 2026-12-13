import { homedir } from "node:os";
import { join } from "node:path";
import { readFileSync, existsSync } from "node:fs";
import { runAgent } from "../src/agent";
function hasExtension(ext: string) {
  try {
    if (
      !existsSync(join(ext, "sync-apps.js")) ||
      !existsSync(join(ext, "find-apps.js"))
    )
      return false;
    const manifest = JSON.parse(
      readFileSync(join(ext, "package.json"), "utf8"),
    );
    return manifest.preferences?.some(
      (p: { name: string }) => p.name === "recognition",
    );
  } catch {
    return false;
  }
}

async function main() {
  const ext = join(homedir(), ".config/raycast/extensions/zh-app-finder");
  if (process.platform !== "darwin" || !hasExtension(ext)) {
    console.error(
      "需要在 Mac 上导入中文找应用 v1.1+。请按 SKILL.md 的安装指引下载并解压 zh-app-finder.zip，在 Raycast 运行 Import Extension，选择 zh-app-finder 文件夹，再运行 zhapp 验证。",
    );
    process.exitCode = 2;
    return;
  }
  const mode = process.argv[2];
  const input = mode === "apply" ? readFileSync(0, "utf8") : undefined;
  const dir = join(
    homedir(),
    "Library/Application Support/com.raycast.macos/extensions/zh-app-finder",
  );
  const result = await runAgent({ dir, mode, input });
  console.log(JSON.stringify(result));
}
main().catch(() => {
  console.error(
    "No update confirmed. Check the command, privacy settings, lock or batch expiry.",
  );
  process.exitCode = 1;
});
