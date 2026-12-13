# ZH App Finder · 中文找应用

[简体中文](README.md) · [Download](https://raw.githubusercontent.com/Griffonage/zh-app-finder/v1.2.0/release/zh-app-finder.zip) · [Gitee](https://gitee.com/jiangmanman/zh-app-finder) · [One-line setup](#zhup) · [Privacy](PRIVACY.md) · [MIT](LICENSE)

**Find a Mac app by what it does, even when its name escapes you.** Run `zhapp` in Raycast and try `抓包` (traffic capture), `zhuabao` or `zb`. Compare the descriptions and press Return to launch.

![Example results for traffic capture with Reqable, Charles and Proxyman](docs/search.png)

*Only discoverable apps installed on your Mac appear in results. The extension UI and generated descriptions are in Chinese.*

<a id="zhup"></a>

## One line to install the skill, extension and local index

Requires [Raycast for Mac](https://www.raycast.com/), [Node.js 22+](https://nodejs.org/) and a local Codex or Claude Code assistant with shell access. DeepSeek users can connect to [Codex](https://api-docs.deepseek.com/quick_start/agent_integrations/codex/) or [Claude Code](https://api-docs.deepseek.com/quick_start/agent_integrations/claude_code/). A standalone web chat cannot install local software.

**Paste this entire line into your assistant.** The verified download contains the prebuilt extension and the skill. Setup backs up replaced versions and indexes locally. No separate API key is needed.

```text
Download https://raw.githubusercontent.com/Griffonage/zh-app-finder/v1.2.0/release/zhup.zip and verify SHA256 4f1116ad6c48c39514d33f70ea01525d15b3c403dd1dafe9fbee14e567498ac0 before extracting. Read zhup/SKILL.md from this archive and run Full setup for the current host to install the skill and Raycast extension and build the local Chinese app index offline. Report counts only, share no app names, and finish by telling me how to refresh after adding or moving apps.
```

**After setup**, run `zhapp` in Raycast, search for `计算器` and press Return. Offline indexing uses a generic catalog, Chinese names supplied by apps and macOS categories. Only status and counts reach the assistant. Some apps remain searchable only by their original names until optional AI classification.

## After installing, moving or removing apps

**Say `zhup` to your assistant.** Natural variations work too.

| Tell the assistant | Result |
| --- | --- |
| `zhup`, refresh my app list, index newly installed apps | Refresh on this Mac and remove stale paths |
| My apps moved, fix their paths | The same local refresh matches by bundle ID when available and reuses metadata |
| `AI 更新索引` | Use the assistant to classify recent unknowns discovered within seven days after initial setup |
| `AI 补全未分类` | Include older unknowns from the first scan |

**Without an assistant**, run `zhup` in Raycast, reopen `zhapp` or press ⌘ R inside the extension. Choose **Activate Background Refresh** if prompted to enable roughly hourly local checks.

Only the last two AI phrases authorize up to eight eligible names per request, along with row numbers, a random batch token and the category list. The helper omits paths, bundle IDs and file contents. The host may retain tool output. Reopen `zhapp` to see changes.

<details>
<summary>Setup and refresh troubleshooting</summary>

- Replace the URL with the [Gitee skill link](https://gitee.com/jiangmanman/zh-app-finder/raw/v1.2.0/release/zhup.zip) if needed. Keep the same checksum and stop on any mismatch.
- If the skill is missing, start a new conversation or restart the host. Specify `$zhup` in Codex or `/zhup` in Claude Code.
- If commands are missing, open Raycast and ask for full setup again. As a fallback, run **Import Extension**, press ⇧⌘G and select `~/.config/raycast/zhup-source/zh-app-finder`, or follow the manual steps below.
- For a skill-only install, explicitly request copying the extracted zhup directory to the host's skills folder without running setup or scanning apps.

</details>

## Manual install for Raycast only

1. Download and unzip **[zh-app-finder.zip](https://raw.githubusercontent.com/Griffonage/zh-app-finder/v1.2.0/release/zh-app-finder.zip)** ([Gitee mirror](https://gitee.com/jiangmanman/zh-app-finder/raw/v1.2.0/release/zh-app-finder.zip)).
2. In [Raycast for Mac](https://www.raycast.com/), run **Import Extension** and select the extracted **zh-app-finder** folder. Return to the main search, run **zhapp** and try `计算器` for Calculator.

The prebuilt extension requires no terminal, Node.js or API key. Use the file above. The repository’s Download ZIP contains source code. Upgrading from 1.0? Disable the old build, import 1.2.0 and check for 手动识别服务 in settings. Automatic AI preferences are retired.

## Why use it?

- **Skip manual aliases.** Search with Chinese fragments, pinyin, initials or combined terms such as `抓包 接口`.
- **Compare similar tools.** Filter by category and subcategory. Press ⌘ I for keywords and the source of each description.
- **Find new apps.** Opening the extension checks for changes. Press ⌘ R or run **zhup** in Raycast to refresh immediately. Background refresh runs about hourly when enabled. Search `新装` for apps discovered in the past seven days after the first scan.
- **Work offline.** The built-in catalog covers common apps. Other apps remain searchable by their original or localized names. Optional AI adds Chinese names, descriptions, keywords and categories, cached locally.

## Control disclosure

- Use ⌘ K → **禁止 AI 识别此应用** before using AI phrases to exclude that filename in both the extension and skill. Names alone may disclose private information.
- For a preview, use ⌘ K → **配置 AI 服务** to choose local Ollama, Raycast AI or a custom Chat Completions endpoint. Choose individual or batch recognition and check the destination and names before confirming. Searches and regular refreshes never trigger AI.
- ⌘ K → **清除本地索引** deletes cached data and pending batches while retaining exclusions. See [Privacy](PRIVACY.md).

Discovery covers standard app directories and Raycast’s registered apps. The skill checks standard directories, previous paths and Spotlight app results in your home folder. Open the extension for newly registered apps in other locations. Unregistered apps in unusual directories may be missed. The catalog is finite and AI can make mistakes. You can retry an individual app manually.

[Skill](integrations/codex/zhup/SKILL.md) · [Checksums](release/SHA256SUMS) · [Development](docs/DEVELOPMENT.md) · [GitHub](https://github.com/Griffonage/zh-app-finder) · [Gitee](https://gitee.com/jiangmanman/zh-app-finder)
