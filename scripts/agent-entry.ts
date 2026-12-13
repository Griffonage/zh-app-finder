import { homedir } from "node:os";
import { join } from "node:path";
import { readFileSync, existsSync } from "node:fs";
import { runAgent } from "../src/agent";
async function main() {
  const ext = join(homedir(), ".config/raycast/extensions/zh-app-finder");
  if (
    process.platform !== "darwin" ||
    !existsSync(join(ext, "sync-apps.js")) ||
    !JSON.parse(
      readFileSync(join(ext, "package.json"), "utf8"),
    ).preferences?.some((p: { name: string }) => p.name === "recognition")
  ) {
    console.error("Install ZH App Finder 1.1+ in Raycast first.");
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
