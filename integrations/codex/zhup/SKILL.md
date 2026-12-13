---
name: zhup
description: Install or refresh 中文找应用 (ZH App Finder) for Raycast on macOS. Match zhup, 一键安装中文找应用, 刷新软件列表, 刚装了软件帮我收录, 软件搬家了更新一下, 修复应用路径, 更新应用索引, AI 更新索引, AI 补全未分类, and similar requests about new, moved or missing Mac apps in Raycast. Do not update software versions. Use the Raycast service for zhup and the local-only helper for explicit offline refreshes.
---

# 中文找应用 · ZH App Finder

Resolve the helper relative to this SKILL.md. Use /bin/zsh -f on macOS 13+. The wrapper locates Node.js 22+ including its private runtime. Never enumerate apps or inspect the index, model settings or credentials yourself. Do not print paths or app names from scans. Never execute app names or model output.

## 一键安装 · Full setup

Use only for an explicit request to install the extension and index local apps. For skill-only or no-scan requests, respect the narrower scope and skip setup. For questions about installation, explain the flow without running it.

1. From the verified, extracted `zhup` folder run **one** command. Codex uses `/bin/zsh -f scripts/zhup.sh setup codex`, Claude Code uses `/bin/zsh -f scripts/zhup.sh setup claude`. DeepSeek uses the command for its host. For another local host, install the entire verified skill in its supported skills directory with a backup and run `/bin/zsh -f scripts/zhup.sh setup` there. Run the wrapper even if Node.js is missing. Do not ask for a key.
2. Full setup includes missing prerequisites. Reuse compatible software. The wrapper checks pinned official downloads and verifies Raycast's signing identity. It installs missing Raycast under ~/Applications and, if needed, a private Node binary under ~/Library/Application Support/zh-app-finder/runtime. No sudo, Homebrew, npm or shell profile changes. Respect narrower requests. If the user forbids installing dependencies, do not run setup with missing dependencies.
3. The helper verifies the bundled extension, backs up replaced versions, installs the skill and plugin, builds the index offline and requests registration. If macOS or Raycast requires first-run approval, let the user complete it. On a fresh installation choose **Run Command** when prompted to activate the schedule. Never approve data sharing or change a global shortcut on behalf of the user. Do not run refresh, new or unknown during setup. First indexing only reports counts.
4. If local UI access is available and onboarding is complete, verify the command entries in Raycast Settings → Extensions → 中文找应用. For exact matches, set empty, unclaimed aliases for Zhapp 中文找应用 and Zhset to zhapp and zhset respectively. Preserve existing aliases, never replace conflicts, and never inspect application results. If UI access is unavailable, skip this optional step.
5. Report status and counts in the user's language. `indexed` is total, `chinese` counts names containing Chinese, `chineseSearch` includes Chinese keywords. Counts overlap. Never promise complete Chinese coverage or claim UI verification based only on registration. Give the usage and update instructions below.
6. If a checksum, signature or conflicting installation blocks setup, stop and report the step. Never bypass verification. If registration fails, open Raycast, finish onboarding and retry the same setup. If necessary, use **Import Extension** on `~/.config/raycast/zhup-source/zh-app-finder` or the extracted embedded plugin. To activate background refresh manually, run 更新应用索引 and select Activate Background Refresh if prompted.

## 安装后必讲 · Include after setup

1. 按默认快捷键 **⌥ 空格（Option + Space）** 打开 Raycast。可在 Settings → General → Raycast Hotkey 点击快捷键栏，按下想用的新组合键。
2. 搜索 **zhapp**，选 **Zhapp 中文找应用** 按回车。
3. 搜索中文名或用途，如「计算器」「抓包」，回车打开应用。

- In the user's language explain **zhset** opens Raycast Settings → Extensions → 中文找应用. If needed, type zhset inside zhapp and press Return. Automatic indexing and background recognition are both on by default. Raycast AI needs account access. Once activated, checks default to 10 minutes (1–1440). All eligible newly discovered unknown app names can go to the selected AI without another preview. To require manual review, turn off 后台识别. Choose 本地词库 for offline operation. For Custom or Ollama use **zhmodel** after selecting the service.
- New, moved or uninstalled app? Say **zhup** to this assistant. “刷新软件列表”, “帮我收录新应用” and “软件搬家了，修复路径” also work. These requests use the service selected in **zhset**. In AI mode the user confirms a preview in Raycast before sharing any names. Say “仅本地刷新” for a local-only update.
- Without an assistant, run **zhup** in Raycast, reopen **zhapp**, or press **⌘ R** in it. Choose **Activate Background Refresh** if shown.
- **AI 更新索引** for recent unknown apps or **AI 补全未分类** for the backlog shares all eligible app names in that scope with the current assistant. These are optional. Plain updates share counts only.

## Refresh the index

Match ordinary requests by meaning, including requests to add newly installed apps or repair stale locations. Do not interpret a request to upgrade software as an index refresh. Never read app names or credentials to choose a service. Replace the placeholder with the installed skill folder.

1. For **zhup**, **更新应用索引** or a routine refresh, tell the user to check Raycast for a Run Command prompt and review the provider and names there. Run `/bin/zsh -f "<skill-directory>/scripts/zhup.sh" refresh` once and wait for the matching result while progress continues (120-second inactivity timeout). Never approve sharing on the user's behalf. Report the selected service, status, indexed and generated counts. Cancelled means only local data changed. Unavailable, busy or timeout does not mean AI succeeded. Stop here. Do not fall back to an assistant batch.
2. For **仅本地刷新**, a counts-only or privacy-restricted request, run `/bin/zsh -f "<skill-directory>/scripts/zhup.sh" sync` once, report counts and stop. For explicit assistant AI requests below, use the same `sync` first. If the user requests assistant classification but the scope is unclear, ask which scope they authorize. If the extension is missing, explain how to request full setup and stop.
3. **AI 更新索引** or **AI 识别新应用** explicitly requests the current assistant to classify all eligible unknown apps first seen in the last seven days, excluding the initial scan. Run the same helper with `new` once. **AI 补全未分类** explicitly requests all eligible unknown apps of any age, including first setup. Run it with `unknown` once instead. Honor any narrower privacy request, falling back to counts only if the helper cannot enforce that request. Do not expand the authorized scope.
4. If apps is empty, report that no eligible names were returned. Otherwise use only the returned names and category table. For each confidently recognized app generate its integer id, a short Chinese functional name zh, a single Chinese sentence desc, 4–8 tags including Chinese search terms and useful abbreviations, and a valid category code cat. Skip ambiguous names. If nothing is recognized, report zero updates and stop.
5. Run the same helper with `apply` and pass a JSON object on standard input using a literal, quoted heredoc. Keep the exact batch token and integer ids. For large results you can split writes within that same batch. Add top-level "more": true to every non-final write, omit it on the final write, and sum the updated counts. Never reuse a consumed id. The original 15-minute expiry still applies. Never interpolate a name in a command or write raw model text to a script. Example format, replacing the token and example fields with the current answer:

```json
{"batch":"BATCH_FROM_HELPER","items":[{"id":0,"zh":"演示工具","desc":"创建与放映演示文稿","tags":["幻灯片","演示","课件","PPT"],"cat":"doc"}]}
```

Report only the returned updated count and any skipped count. Reopen zhapp to see changes. If a command fails or a 15-minute batch expires, stop, report that the operation was not confirmed, and let the user retry. Never bypass the exclusion list or switch to another provider.
