# ZH App Finder · 中文找应用

[简体中文](README.md) · [Download](https://raw.githubusercontent.com/Griffonage/zh-app-finder/v1.3.0/release/zh-app-finder.zip) · [Gitee](https://gitee.com/jiangmanman/zh-app-finder) · [One-line setup](#zhup) · [Privacy](PRIVACY.md) · [MIT](LICENSE)

**Find a Mac app by what it does, even when its name escapes you.** Run `zhapp` in Raycast and try `抓包` (traffic capture), `zhuabao` or `zb`. Compare the descriptions and press Return to launch.

![Example results for traffic capture with Reqable, Charles and Proxyman](docs/search.png)

*Only discoverable apps installed on your Mac appear in results. The extension UI and generated descriptions are in Chinese.*

<a id="zhup"></a>

## One line to install the skill, extension and local index

Requires [Raycast for Mac](https://www.raycast.com/), [Node.js 22+](https://nodejs.org/) and a local Codex or Claude Code assistant with shell access. DeepSeek users can connect to [Codex](https://api-docs.deepseek.com/quick_start/agent_integrations/codex/) or [Claude Code](https://api-docs.deepseek.com/quick_start/agent_integrations/claude_code/). A standalone web chat cannot install local software.

**Paste this entire line into your assistant.** The verified download contains the prebuilt extension and the skill. Setup backs up replaced versions and indexes locally. No separate API key is needed.

```text
Download https://raw.githubusercontent.com/Griffonage/zh-app-finder/v1.3.0/release/zhup.zip and verify SHA256 985bde761b57c8690d90854c68b742e11d00c24c5cfda8467314e8aa293dd5a9 before extracting. Read zhup/SKILL.md from this archive and run Full setup for the current host to install the skill and Raycast extension and build the local Chinese app index offline. Report counts only, share no app names, and finish by telling me how to refresh after adding or moving apps.
```

On first install, choose **Run Command** in Raycast to activate background checks. This activation does not send names. **After setup**, run `zhapp` in Raycast, search for `计算器` and press Return. Offline indexing uses a generic catalog, Chinese names supplied by apps and macOS categories. Only status and counts reach the assistant. Some apps remain searchable only by their original names until optional AI classification.

## After installing, moving or removing apps

**Say `zhup` to your assistant.** Natural variations work too.

| Tell the assistant | Result |
| --- | --- |
| `zhup`, refresh my app list, index newly installed apps | Refresh paths and classify unknowns using the service selected in Raycast |
| My apps moved, fix their paths | The same local refresh matches by bundle ID when available and reuses metadata |
| `仅本地刷新` | Local refresh only, no model request |
| `AI 更新索引` | Use the assistant to classify recent unknowns discovered within seven days after initial setup |
| `AI 补全未分类` | Include older unknowns from the first scan |

**Without an assistant**, run `zhup` in Raycast or press ⌘ R inside the extension. Both use the same provider as an ordinary assistant refresh. In AI mode, review the destination and eligible names in Raycast before confirming. Cancellation keeps local changes. Opening `zhapp` and typing a query stay offline.

## Recognition and scheduling · zhset

Search Raycast for `zhset` and open **识别与更新设置** or select it from ⌘ K inside the extension. Press ⌘ ↵ to save. Older custom credentials are not imported. Reconfigure previous services here after upgrading.

- **Raycast AI** is selected by default and requires access. Select 本地词库 for local-only mode. Only Custom shows the endpoint and API key fields. Ollama needs just a local model name.
- **Automatic checks default to 10 minutes** and can be disabled or set to 1–1440 minutes. Activate Background Refresh in Raycast if prompted. Raycast checks the timer every minute. Scans run only when due. Sleep and energy settings can affect the actual interval. [Raycast background refresh](https://developers.raycast.com/information/lifecycle/background-refresh)
- **Background AI** requires opt-in. It considers up to eight eligible, unclassified apps first seen after authorization. Switching services requires fresh consent.
- **DeepSeek example** uses `https://api.deepseek.com/chat/completions` and `deepseek-flash`. Enter credentials only in the password field. Keep them out of chat, URLs and repositories. [Official API guide](https://api-docs.deepseek.com/)

Ordinary `zhup` reports only provider, status and counts to the assistant. The two explicit assistant AI phrases share up to eight eligible names, row numbers, a random batch token and the taxonomy with the current assistant. The host may retain tool output. Reopen `zhapp` after updates.

<details>
<summary>Setup and refresh troubleshooting</summary>

- Replace the URL with the [Gitee skill link](https://gitee.com/jiangmanman/zh-app-finder/raw/v1.3.0/release/zhup.zip) if needed. Keep the same checksum and stop on any mismatch.
- If the skill is missing, start a new conversation or restart the host. Specify `$zhup` in Codex or `/zhup` in Claude Code.
- If commands are missing, open Raycast and ask for full setup again. As a fallback, run **Import Extension**, press ⇧⌘G and select `~/.config/raycast/zhup-source/zh-app-finder`, or follow the manual steps below.
- For a skill-only install, explicitly request copying the extracted zhup directory to the host's skills folder without running setup or scanning apps.

</details>

## Manual install for Raycast only

1. Download and unzip **[zh-app-finder.zip](https://raw.githubusercontent.com/Griffonage/zh-app-finder/v1.3.0/release/zh-app-finder.zip)** ([Gitee mirror](https://gitee.com/jiangmanman/zh-app-finder/raw/v1.3.0/release/zh-app-finder.zip)).
2. In [Raycast for Mac](https://www.raycast.com/), run **Import Extension** and select the extracted **zh-app-finder** folder. Return to the main search, run **zhapp** and try `计算器` for Calculator.

The prebuilt extension requires no terminal, Node.js or API key. Use the file above. The repository’s Download ZIP contains source code. After manual import run `zhup` once to activate background checks.

## Why use it?

- **Skip manual aliases.** Search with Chinese fragments, pinyin, initials or combined terms such as `抓包 接口`.
- **Compare similar tools.** Filter by category and subcategory. Press ⌘ I for keywords and the source of each description.
- **Find new apps.** Opening the extension checks for changes. Press ⌘ R or run **zhup** in Raycast to refresh immediately. Background refresh runs about every ten minutes by default when enabled. Search `新装` for apps discovered in the past seven days after the first scan.
- **Work offline.** The built-in catalog covers common apps. Other apps remain searchable by their original or localized names. Optional AI adds Chinese names, descriptions, keywords and categories, cached locally.

## Control disclosure

- Use ⌘ K → **禁止 AI 识别此应用** before using AI phrases to exclude that filename in both the extension and skill. Names alone may disclose private information.
- For review before each model request, leave background recognition off and use `zhup` or individual recognition via ⌘ K.
- ⌘ K → **清除本地索引** deletes cached data and pending batches while retaining exclusions. See [Privacy](PRIVACY.md).

Discovery covers standard app directories and Raycast’s registered apps. The skill checks standard directories, previous paths and Spotlight app results in your home folder. Open the extension for newly registered apps in other locations. Unregistered apps in unusual directories may be missed. The catalog is finite and AI can make mistakes. You can retry an individual app manually.

[Skill](integrations/codex/zhup/SKILL.md) · [Checksums](release/SHA256SUMS) · [Development](docs/DEVELOPMENT.md) · [GitHub](https://github.com/Griffonage/zh-app-finder) · [Gitee](https://gitee.com/jiangmanman/zh-app-finder)
