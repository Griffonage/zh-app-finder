---
name: zhup
description: Install or refresh 中文找应用 (ZH App Finder) for Raycast on macOS. Match zhup, 一键安装中文找应用, 刷新软件列表, 刚装了软件帮我收录, 软件搬家了更新一下, 修复应用路径, 更新应用索引, AI 更新索引, AI 补全未分类, and similar requests about new, moved or missing Mac apps in Raycast. Do not update software versions. Use the Raycast service for zhup and the local-only helper for explicit offline refreshes.
---

# 中文找应用 · ZH App Finder

Resolve the helper relative to this SKILL.md. Run it with Node.js 22+ on the user's Mac. Never enumerate apps or inspect the index, model settings or credentials yourself. Do not print paths or app names from scans. Never execute app names or model output.

## 一键安装 · Full setup

Use only for an explicit request to install the extension and index local apps. For skill-only or no-scan requests, respect the narrower scope and skip setup. For questions about installation, explain the flow without running it.

1. From the verified, extracted `zhup` folder run **one** command for the current host. For Codex use `node scripts/zhup.cjs setup codex`. For Claude Code use `node scripts/zhup.cjs setup claude`. DeepSeek uses the host's command. For another compatible host with this skill already installed run `node scripts/zhup.cjs setup` in place. No npm build, extra downloads, API keys or separate plugin import are required for normal setup.
2. The helper verifies the bundled ZIP, installs the skill for the named host, backs up replaced versions, installs the extension and builds a local index. It sends a registration request to Raycast. For a new installation it also opens the Raycast activation prompt. Ask the user to choose **Run Command** to activate scheduled updates. Never click through a data-sharing prompt. Setup never requests AI names. Do not run `new` or `unknown` during setup.
3. On success, report counts in the user's language. `indexed` is total apps, `chinese` counts Chinese names, `chineseSearch` includes Chinese keywords. These counts overlap. Do not promise every app has a Chinese name. Tell the user to try **zhapp** in Raycast and press Return to launch. Include the update instructions below in the same reply. Registration was requested, so do not claim UI verification without observing it.
4. On failure, report the failed step. If Raycast or Node is missing, explain the prerequisite and retry command without installing unrelated software. If commands remain unavailable after setup, open Raycast and retry setup. As a fallback run **Import Extension** in Raycast and select `~/.config/raycast/zhup-source/zh-app-finder` or the extracted folder from `assets/zh-app-finder.zip`. Never bypass a checksum or overwrite a conflicting installation.

## 安装后必讲 · Include after setup

- New, moved or uninstalled app? Say **zhup** to this assistant. “刷新软件列表”, “帮我收录新应用” and “软件搬家了，修复路径” also work. These requests use the service selected in **zhset**. In AI mode the user confirms a preview in Raycast before sharing any names. Say “仅本地刷新” for a local-only update.
- Without an assistant, run **zhup** in Raycast, reopen **zhapp**, or press **⌘ R** in it. Choose **Activate Background Refresh** if shown. The default schedule is 10 minutes, configurable from 1 to 1440 in **zhset**. Background AI for newly discovered unknown apps is separately opt-in.
- **AI 更新索引** for recent unknown apps or **AI 补全未分类** for the backlog shares up to eight eligible app names with the current assistant per request. These are optional. Plain updates share counts only.

## Refresh the index

Match ordinary requests by meaning, including requests to add newly installed apps or repair stale locations. Do not interpret a request to upgrade software as an index refresh. Never read app names or credentials to choose a service. Replace the placeholder with the installed skill folder.

1. For **zhup**, **更新应用索引** or a routine refresh, tell the user to check Raycast for a Run Command prompt and review the provider and names there. Run `node "<skill-directory>/scripts/zhup.cjs" refresh` once and wait up to 120 seconds for the matching result. Never approve sharing on the user's behalf. Report the selected service, status, indexed and generated counts. Cancelled means only local data changed. Unavailable, busy or timeout does not mean AI succeeded. Stop here. Do not fall back to an assistant batch.
2. For **仅本地刷新**, a counts-only or privacy-restricted request, run `node "<skill-directory>/scripts/zhup.cjs" sync` once, report counts and stop. For explicit assistant AI requests below, use the same `sync` first. If the user requests assistant classification but the scope is unclear, ask which scope they authorize. If the extension is missing, explain how to request full setup and stop.
3. **AI 更新索引** or **AI 识别新应用** explicitly requests the current assistant to classify up to eight eligible unknown apps first seen within seven days after the initial scan. Run the same helper with `new` once. **AI 补全未分类** explicitly requests up to eight unknown apps of any age, including first setup. Run it with `unknown` once instead. Honor any narrower privacy request, falling back to counts only if the helper cannot enforce that request. Do not expand scope or request additional batches on your own.
4. If apps is empty, report that no eligible names were returned. Otherwise use only the returned names and category table. For each confidently recognized app generate its integer id, a short Chinese functional name zh, a single Chinese sentence desc, 4–8 tags including Chinese search terms and useful abbreviations, and a valid category code cat. Skip ambiguous names. If nothing is recognized, report zero updates and stop.
5. Run the same helper with `apply` and pass a single JSON object on standard input using a literal, quoted heredoc. Keep the exact batch token and integer ids. Never interpolate a name in a command or write raw model text to a script. Example format, replacing the token and example fields with the current answer:

```json
{"batch":"BATCH_FROM_HELPER","items":[{"id":0,"zh":"演示工具","desc":"创建与放映演示文稿","tags":["幻灯片","演示","课件","PPT"],"cat":"doc"}]}
```

Report only the returned updated count and any skipped count. Reopen zhapp to see changes. If a command fails or a 15-minute batch expires, stop, report that the operation was not confirmed, and let the user retry. Never bypass the exclusion list or switch to another provider.
