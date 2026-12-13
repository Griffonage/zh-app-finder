import { createHash } from "node:crypto";
import { homedir } from "node:os";
import { join } from "node:path";
import { readFileSync } from "node:fs";
import { raycastRefresh, requestRefresh } from "../src/bridge";
import { runAgent } from "../src/agent";
import {
  extensionName,
  hasExtension,
  installExtension,
  installSkill,
  notifyRaycast,
  raycastAvailable,
} from "../src/install";
import { load } from "../src/storage";
declare const PLUGIN_SHA256: string;

async function main() {
  const home = homedir();
  const root = join(home, ".config/raycast");
  const ext = join(root, "extensions", extensionName);
  const mode = process.argv[2];
  const dir = join(
    home,
    "Library/Application Support/com.raycast.macos/extensions",
    extensionName,
  );
  if (
    process.platform !== "darwin" ||
    Number(process.versions.node.split(".")[0]) < 22
  ) {
    console.error("Requires macOS and Node.js 22+.");
    process.exitCode = 2;
    return;
  }
  if (mode === "setup") {
    const bundle = readFileSync(join(__dirname, "../assets/zh-app-finder.zip"));
    if (createHash("sha256").update(bundle).digest("hex") !== PLUGIN_SHA256)
      throw Error("archive");
    const skill = process.argv[3]
      ? installSkill(home, join(__dirname, ".."), process.argv[3])
      : "in-place";
    if (!raycastAvailable(home)) {
      console.error("Install or open Raycast for Mac first, then retry setup.");
      process.exitCode = 2;
      return;
    }
    const status = installExtension(root, bundle, PLUGIN_SHA256);
    installExtension(root, bundle, PLUGIN_SHA256, "zhup-source");
    const counts = await runAgent({ dir, mode: "sync" });
    const rows = load(dir).rows;
    if (
      !rows.length ||
      !counts ||
      !("indexed" in counts) ||
      counts.indexed !== rows.length
    )
      throw Error("index");
    const chinese = rows.filter((r) =>
      /[\p{Script=Han}]/u.test(r.info.zh),
    ).length;
    try {
      await notifyRaycast(join(root, "zhup-source", extensionName));
      // A fresh install still requires the user's Raycast activation prompt.
      if (status === "installed") requestRefresh({ activateOnly: true });
    } catch {
      console.error(
        "Extension files and index written. Raycast did not accept the refresh request. Open Raycast and retry setup.",
      );
      process.exitCode = 3;
      return;
    }
    console.log(
      JSON.stringify({
        skill,
        extension: status,
        chineseSearch: rows.filter((r) =>
          /\p{Script=Han}/u.test([r.info.zh, ...r.info.tags].join("")),
        ).length,
        refreshRequested: true,
        activationRequested: status === "installed",
        ...counts,
        chinese,
      }),
    );
    return;
  }
  if (!hasExtension(ext)) {
    console.error("Raycast extension missing or outdated. Ask for zhup setup.");
    process.exitCode = 2;
    return;
  }
  if (mode === "refresh") {
    console.log(JSON.stringify(await raycastRefresh(dir)));
    return;
  }
  const input = mode === "apply" ? readFileSync(0, "utf8") : undefined;
  const result = await runAgent({ dir, mode, input });
  console.log(JSON.stringify(result));
}
main().catch((err) => {
  const code = err instanceof Error ? err.message : "";
  const reason =
    code === "unconfirmed"
      ? "Check Raycast confirmation and preview. Do not assume completion."
      : code === "archive"
        ? "Archive checksum mismatch."
        : code === "conflict"
          ? "Conflicting or active extension."
          : code === "newer"
            ? "Newer extension installed."
            : "Check installation, lock, permissions or batch expiry.";
  console.error("No update confirmed. " + reason);
  process.exitCode = 1;
});
