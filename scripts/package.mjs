import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  readFileSync,
  writeFileSync,
  chmodSync,
  utimesSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { buildSync } from "esbuild";

const scratch = mkdtempSync(join(tmpdir(), "zhapp-"));
const digest = (b) => createHash("sha256").update(b).digest("hex");
const skill = "integrations/codex/zhup";
function pack(name, files) {
  const paths = [];
  for (const [rel, source] of Object.entries(files)) {
    const data = readFileSync(source);
    if (
      !rel.endsWith(".png") &&
      /\/Users\/|BEGIN [A-Z ]*PRIVATE KEY|ghp_[a-zA-Z0-9]{30,}/.test(
        data.toString(),
      )
    )
      throw Error("Review " + source);
    const file = join(scratch, name, rel);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, data);
    chmodSync(file, 0o644);
    utimesSync(file, 1797120000, 1797120000);
    paths.push(name + "/" + rel);
  }
  const zip = join(scratch, name + ".zip");
  execFileSync("/usr/bin/zip", ["-q", "-X", zip, ...paths.sort()], {
    cwd: scratch,
    env: { ...process.env, TZ: "UTC" },
  });
  const data = readFileSync(zip);
  writeFileSync(resolve("release", name + ".zip"), data);
  return digest(data) + "  " + name + ".zip\n";
}
try {
  mkdirSync("release", { recursive: true });
  buildSync({
    entryPoints: ["scripts/agent-entry.ts"],
    outfile: skill + "/scripts/zhup.cjs",
    platform: "node",
    target: "node22",
    bundle: true,
    format: "cjs",
    charset: "utf8",
    legalComments: "none",
  });
  const plugin = Object.fromEntries(
    [
      "find-apps.js",
      "sync-apps.js",
      "plugin.json",
      "package.json",
      "assets/icon.png",
    ].map((f) => [f, "dist/" + f]),
  );
  const a = pack("zh-app-finder", {
    ...plugin,
    LICENSE: "LICENSE",
    "THIRD-PARTY-LICENSE.txt": "THIRD-PARTY-LICENSE.txt",
  });
  const b = pack("zhup", {
    "SKILL.md": skill + "/SKILL.md",
    "scripts/zhup.cjs": skill + "/scripts/zhup.cjs",
    LICENSE: "LICENSE",
  });
  writeFileSync("release/SHA256SUMS", a + b);
  console.log(a + b);
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
