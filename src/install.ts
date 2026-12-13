import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join, dirname } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

export const extensionName = "zh-app-finder";
export function hasExtension(ext: string) {
  try {
    const pkg = JSON.parse(readFileSync(join(ext, "package.json"), "utf8"));
    return (
      pkg.name === extensionName &&
      (!pkg.commands?.some(
        (p: { name: string }) => p.name === "model-settings",
      ) ||
        lstatSync(join(ext, "model-settings.js")).isFile()) &&
      ((pkg.commands?.some((p: { name: string }) => p.name === "configure") &&
        lstatSync(join(ext, "configure.js")).isFile()) ||
        pkg.preferences?.some(
          (p: { name: string }) => p.name === "recognition",
        )) &&
      ["sync-apps.js", "find-apps.js"].every((f) =>
        lstatSync(join(ext, f)).isFile(),
      )
    );
  } catch {
    return false;
  }
}

const checksum = (b: Buffer) => createHash("sha256").update(b).digest("hex");
const files = [
  "package.json",
  "plugin.json",
  "sync-apps.js",
  "find-apps.js",
  "assets/icon.png",
  "LICENSE",
  "THIRD-PARTY-LICENSE.txt",
];
const info = (path: string) => lstatSync(path, { throwIfNoEntry: false });

// Stage a verified copy on the target filesystem. Never extract unverified bytes.
export function installExtension(
  root: string,
  archive: Buffer,
  expected: string,
  subdir: "extensions" | "zhup-source" = "extensions",
) {
  if (checksum(archive) !== expected) throw Error("archive");
  const target = join(root, subdir, extensionName);
  const existing = info(target);
  if (existing) {
    if (!existing.isDirectory() || existsSync(join(target, "cli.pid")))
      throw Error("conflict");
    const manifest = JSON.parse(
      readFileSync(join(target, "package.json"), "utf8"),
    );
    if (
      manifest.name !== extensionName ||
      !["griffonage", "a7411580828"].includes(manifest.author)
    )
      throw Error("conflict");
  }
  mkdirSync(root, { recursive: true, mode: 0o700 });
  const work = mkdtempSync(join(root, ".zhup-"));
  try {
    const zip = join(work, "bundle.zip");
    writeFileSync(zip, archive, { flag: "wx", mode: 0o600 });
    execFileSync("/usr/bin/unzip", ["-q", zip, "-d", work], {
      stdio: "ignore",
      env: { PATH: "/usr/bin:/bin" },
    });
    const stage = join(work, extensionName);
    if (!hasExtension(stage)) throw Error("invalid extension");
    const payload = existsSync(join(stage, "configure.js"))
      ? [...files, "configure.js"]
      : [...files];
    if (existsSync(join(stage, "model-settings.js")))
      payload.push("model-settings.js");
    const signatures = payload.map((f) =>
      checksum(readFileSync(join(stage, f))),
    );
    const matches = () =>
      payload.every(
        (f, i) =>
          info(join(target, f))?.isFile() &&
          checksum(readFileSync(join(target, f))) === signatures[i],
      );
    if (existing && matches()) return "current";
    if (existing) {
      const version = (dir: string) =>
        String(
          JSON.parse(readFileSync(join(dir, "package.json"), "utf8")).version,
        );
      if (
        version(target).localeCompare(version(stage), "en", { numeric: true }) >
        0
      )
        throw Error("newer");
    }
    mkdirSync(dirname(target), { recursive: true, mode: 0o700 });
    let backup: string | undefined;
    if (existing) {
      const parent = join(root, "zhup-backups");
      mkdirSync(parent, { recursive: true, mode: 0o700 });
      backup = join(mkdtempSync(join(parent, "upgrade-")), extensionName);
      renameSync(target, backup);
    }
    try {
      renameSync(stage, target);
      if (!matches()) throw Error("copy");
    } catch (error) {
      if (!existsSync(stage)) renameSync(target, stage);
      if (backup) renameSync(backup, target);
      throw error;
    }
    return backup ? "upgraded" : "installed";
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

export function raycastAvailable(home: string) {
  return (
    ["/Applications", join(home, "Applications")].some((p) =>
      existsSync(join(p, "Raycast.app/Contents/MacOS/Raycast")),
    ) ||
    !!execFileSync(
      "/usr/bin/lsappinfo",
      ["find", "bundleid=com.raycast.macos"],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
    ).trim()
  );
}

// The local CLI registers commands during a development build. A simple
// build-refresh only updates already registered extensions. Leave no watcher.
export async function notifyRaycast(source: string) {
  const send = (event: string) => {
    const url =
      "raycast://cli/" +
      extensionName +
      "/" +
      event +
      "?cwd=" +
      encodeURIComponent(source) +
      "&info=";
    execFileSync("/usr/bin/open", ["-g", "-b", "com.raycast.macos", url], {
      stdio: "ignore",
      timeout: 10000,
    });
  };
  send("start");
  try {
    await delay(800);
    send("build-start");
    await delay(500);
    send("build-success");
    await delay(500);
  } finally {
    send("stop");
  }
}

const skillFiles = [
  "SKILL.md",
  "LICENSE",
  "scripts/zhup.cjs",
  "scripts/zhup.sh",
  "assets/zh-app-finder.zip",
];
export function installSkill(home: string, source: string, host: string) {
  if (host !== "codex" && host !== "claude") throw Error("host");
  const base = join(home, host === "codex" ? ".agents" : ".claude");
  const parent = join(base, "skills");
  const target = join(parent, "zhup");
  const existing = info(target);
  if (existing && !existing.isDirectory()) throw Error("conflict");
  const payload = skillFiles.map(
    (f) => [f, readFileSync(join(source, f))] as const,
  );
  if (!payload[0][1].toString().startsWith("---\nname: zhup\n"))
    throw Error("skill");
  const matches = () =>
    payload.every(
      ([f, data]) =>
        info(join(target, f))?.isFile() &&
        data.equals(readFileSync(join(target, f))),
    );
  if (existing && matches()) return "current";
  mkdirSync(parent, { recursive: true, mode: 0o700 });
  const stage = mkdtempSync(join(base, ".zhup-"));
  let backup: string | undefined;
  try {
    for (const [file, data] of payload) {
      const name = join(stage, file);
      mkdirSync(dirname(name), { recursive: true, mode: 0o700 });
      writeFileSync(name, data, { mode: 0o600, flag: "wx" });
    }
    if (existing) {
      const backups = join(base, "skill-backups");
      mkdirSync(backups, { recursive: true, mode: 0o700 });
      backup = join(mkdtempSync(join(backups, "zhup-")), "zhup");
      renameSync(target, backup);
    }
    try {
      renameSync(stage, target);
      if (!matches()) throw Error("skill");
    } catch (error) {
      if (!existsSync(stage)) renameSync(target, stage);
      if (backup) renameSync(backup, target);
      throw error;
    }
    return backup ? "upgraded" : "installed";
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}
