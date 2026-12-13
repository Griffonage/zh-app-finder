# ZH App Finder · 中文找应用

[简体中文](README.md) · [Download](https://raw.githubusercontent.com/Griffonage/zh-app-finder/v1.1.1/release/zh-app-finder.zip) · [Gitee](https://gitee.com/jiangmanman/zh-app-finder) · [One-line skill setup](#zhup) · [Privacy](PRIVACY.md) · [MIT](LICENSE)

**Find a Mac app by what it does, even when its name escapes you.** Run `zhapp` in Raycast and try `抓包` (traffic capture), `zhuabao` or `zb`. Compare the descriptions and press Return to launch.

![Example results for traffic capture with Reqable, Charles and Proxyman](docs/search.png)

*Only discoverable apps installed on your Mac appear in results. The extension UI and generated descriptions are in Chinese.*

## Install in two steps

1. Download and unzip **[zh-app-finder.zip](https://raw.githubusercontent.com/Griffonage/zh-app-finder/v1.1.1/release/zh-app-finder.zip)** ([Gitee mirror](https://gitee.com/jiangmanman/zh-app-finder/raw/v1.1.1/release/zh-app-finder.zip)).
2. In [Raycast for Mac](https://www.raycast.com/), run **Import Extension** and select the extracted **zh-app-finder** folder. Return to the main search, run **zhapp** and try `计算器` for Calculator.

The prebuilt extension requires no terminal, Node.js or API key. Use the file above. The repository’s Download ZIP contains source code. Upgrading from 1.0? Disable the old build, import 1.1.1 and check for 手动识别服务 in settings. Automatic AI preferences are retired.

## Why use it?

- **Skip manual aliases.** Search with Chinese fragments, pinyin, initials or combined terms such as `抓包 接口`.
- **Compare similar tools.** Filter by category and subcategory. Press ⌘ I for keywords and the source of each description.
- **Find new apps.** Opening the extension checks for changes. Press ⌘ R or run **zhup** in Raycast to refresh immediately. Background refresh runs about hourly when enabled. Search `新装` for apps discovered in the past seven days after the first scan.
- **Work offline.** The built-in catalog covers common apps. Other apps remain searchable by their original or localized names. Optional AI adds Chinese names, descriptions, keywords and categories, cached locally.

<a id="zhup"></a>

## Optional one-line setup for Codex or DeepSeek

You can install the skill first. Your assistant will show how to import the Raycast extension. The skill needs [Node.js 22+](https://nodejs.org/) and a local assistant with file and shell access on this Mac. DeepSeek users can connect their model to [Codex](https://api-docs.deepseek.com/quick_start/agent_integrations/codex/) or [Claude Code](https://api-docs.deepseek.com/quick_start/agent_integrations/claude_code/). A web chat alone cannot install local skills.

**Paste this entire line into the assistant.** Installation needs no scan or separate key.

```text
Install the zhup skill. Download https://raw.githubusercontent.com/Griffonage/zh-app-finder/v1.1.1/release/zhup.zip and verify SHA256 87274f3f426ccaa993ddd38bc5f0b8e7e0284e7d787b93fb6c9ae0838714ffaf before extracting the zhup folder into the current host’s skills directory (~/.agents/skills/ for Codex or ~/.claude/skills/ for Claude Code). Back up any existing version, verify SKILL.md and scripts/zhup.cjs, and do not scan apps. On success, follow “After installation” in SKILL.md and show me the direct extension download link, the Raycast Import Extension steps and how to verify with zhapp.
```

**After setup**, download and unzip `zh-app-finder.zip`, run **Import Extension** in Raycast and select the `zh-app-finder` folder. Verify by running **zhapp** and searching for `计算器`. If you already use v1.1 or later, skip straight to verification.

Start a new conversation. If needed, restart the client and use `$zhup` in Codex or `/zhup` in Claude Code. You can substitute the [Gitee skill URL](https://gitee.com/jiangmanman/zh-app-finder/raw/v1.1.1/release/zhup.zip) and keep the same checksum.

| Say this to the assistant | Result |
| --- | --- |
| **zhup** or **更新应用索引** | Refresh locally and return counts only |
| **AI 更新索引** | Classify eligible unknowns first discovered in the last seven days after initial setup and save Chinese metadata |
| **AI 补全未分类** | Classify eligible unknowns of any age, including the initial scan |

**The two AI phrases authorize sharing up to eight eligible names per request with your current assistant.** It also receives row numbers, a random batch token and a generic taxonomy. The helper omits paths and bundle IDs. Your assistant may retain conversations and tool output. Reopen `zhapp` after updates. Repeat for more results. Ambiguous names may be skipped.

## Control disclosure

- Use ⌘ K → **禁止 AI 识别此应用** before using AI phrases to exclude that filename in both the extension and skill. Names alone may disclose private information.
- For a preview, use ⌘ K → **配置 AI 服务** to choose local Ollama, Raycast AI or a custom Chat Completions endpoint. Choose individual or batch recognition and check the destination and names before confirming. Searches and regular refreshes never trigger AI.
- ⌘ K → **清除本地索引** deletes cached data and pending batches while retaining exclusions. See [Privacy](PRIVACY.md).

Discovery covers standard app directories and Raycast’s registered apps. The standalone skill checks standard directories and previously indexed paths. Open the extension for newly registered apps in other locations. Unregistered apps in unusual directories may be missed. The catalog is finite and AI can make mistakes. You can retry an individual app manually.

[Skill](integrations/codex/zhup/SKILL.md) · [Checksums](release/SHA256SUMS) · [Development](docs/DEVELOPMENT.md) · [GitHub](https://github.com/Griffonage/zh-app-finder) · [Gitee](https://gitee.com/jiangmanman/zh-app-finder)
