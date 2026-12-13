// Generate a reviewable Store checkout from the same runtime as the ZIP.
// Never copy local configuration, assistant installers, or distribution archives.
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = JSON.parse(readFileSync("package.json", "utf8"));
const dest = join("work", "store", root.name);
const output = (name) => join(dest, name);
function copy(source, target = source) {
  copyFileSync(source, output(target));
}
for (const dir of ["src", "assets", "media"])
  mkdirSync(output(dir), { recursive: true });
for (const file of [
  "catalog.ts",
  "find-apps.tsx",
  "mac-apps.ts",
  "mapping-editor.tsx",
  "mappings.ts",
  "model.ts",
  "preferences.ts",
  "privacy.ts",
  "runtime.ts",
  "scan.ts",
  "search.ts",
  "settings.ts",
  "storage.ts",
  "sync-apps.ts",
])
  copy("src/" + file);
for (const file of ["README.md", "CHANGELOG.md", "eslint.config.mjs"])
  copy("store/" + file, file);
copy("assets/icon.png");
copy("docs/search.png", "media/search.png");
copy("THIRD-PARTY-LICENSE.txt");
const config = JSON.parse(readFileSync("tsconfig.json", "utf8"));
const json = (file, data) =>
  writeFileSync(output(file), JSON.stringify(data, null, 2) + "\n");
json("tsconfig.json", { ...config, include: ["src", "raycast-env.d.ts"] });
const { esbuild, tsx, ...devDependencies } = root.devDependencies;
const manifest = Object.fromEntries(
  [
    "$schema",
    "name",
    "title",
    "description",
    "icon",
    "author",
    "platforms",
    "categories",
    "license",
    "commands",
  ].map((k) => [k, root[k]]),
);
json("package.json", {
  ...manifest,
  scripts: {
    build: "ray build -e dist",
    dev: "ray develop",
    lint: "ray lint",
    "fix-lint": "ray lint --fix",
    publish: "npx @raycast/api@latest publish",
  },
  dependencies: root.dependencies,
  devDependencies: {
    ...devDependencies,
    eslint: "^9.39.0",
    "@raycast/eslint-config": "^2.2.0",
  },
  preferences: root.preferences,
});
writeFileSync(
  output(".gitignore"),
  "node_modules/\ndist/\nraycast-env.d.ts\n.DS_Store\n",
);
execFileSync(
  "npm",
  ["install", "--ignore-scripts", "--no-audit", "--no-fund"],
  { cwd: dest, stdio: "inherit" },
);
console.log(
  "Store files prepared in " + dest + ". Review the diff before publishing.",
);
