# Chinese App Finder for Mac (macOS 13+) · 中文找应用

[简体中文](README.md) · [Gitee](https://gitee.com/jiangmanman/zh-app-finder) · [Privacy](PRIVACY.md) · [MIT](LICENSE)

**Find an app by what it does, even if its name escapes you.** Search in Chinese, pinyin or initials. Try `抓包` (traffic capture), `zhuabao` or `zb`, compare short descriptions and press Return to launch. Search and indexing run locally.

**Upgrading from 中文找应用?** Both versions use the same local data folder. Before removing the old registration, back up `~/Library/Application Support/com.raycast.macos/extensions/zh-app-finder/`. Remove the old registration first, restore the backup if needed, then install Chinese App Finder. Check custom keywords and provider settings after upgrading.

<a id="zhup"></a>

## Paste this line into Codex or Claude Code or WorkBuddy on your Mac

```text
Install Chinese App Finder following https://raw.githubusercontent.com/Griffonage/zh-app-finder/v1.6.1/INSTALL.md
```

## Launch an app in three steps

1. Press [**⌥ Space (Option + Space)**](https://manual.raycast.com/settings), the default Raycast shortcut.
2. Search for **`zhapp`**, select **Search Apps in Chinese** and press Return.
3. **Enter a Chinese name or function** such as `计算器` (calculator) or `抓包` (traffic capture). Press Return to launch.

To change the shortcut, open **Raycast Settings → General → Raycast Hotkey**, click the shortcut field and press your preferred key combination.

![Example results for traffic capture with Reqable, Charles and Proxyman](docs/search.png)

*Only discoverable apps on your Mac appear. The UI and descriptions are in Chinese. The offline catalog uses built-in aliases, localized names and system categories. Some apps may initially match only their original names.*

## Pin an app to a keyword

In `zhapp`, select an app and press **⌘ ⇧ K** to save a keyword. Exact matches ignore case and surrounding whitespace. They outrank filters, app names, AI results and built-in queries. You can add multiple keywords per app.

Use **⌘ K → 管理自定义映射** to rename or delete a keyword. To reassign it, add it to another app and confirm. Mappings stay on this Mac and survive index clearing, AI updates and app removal. If the app moves, reassign the keyword manually.

## After installing, moving or removing apps

**Say `zhup` to your assistant.** Natural variations work too.

| Tell the assistant | Result |
| --- | --- |
| `zhup`, refresh my app list, index newly installed apps | Refresh paths and classify unknowns using the service selected in Raycast |
| My apps moved, fix their paths | The same local refresh matches by bundle ID when available and reuses metadata |
| `仅本地刷新` | Local refresh only, no model request |
| `AI 更新索引` | Use the assistant to classify recent unknowns discovered within seven days after initial setup |
| `AI 补全未分类` | Include older unknowns from the first scan |

**Without an assistant**, run `zhup` in Raycast or press ⌘ R inside the extension. Both use the same provider as an ordinary assistant refresh. In AI mode, review the destination and eligible names in Raycast before confirming. One confirmation covers all eligible names. Large updates split into multiple requests automatically. Cancellation keeps local changes. Opening `zhapp` and typing a query stay offline.

## Recognition and scheduling · zhset

Open **Raycast Settings → Extensions → Chinese App Finder**, or type `zhset` inside `zhapp` and press Return. After upgrading, check your provider, credentials, aliases and switches.

| Setting | Default | Options |
| --- | --- | --- |
| 识别服务 | Raycast AI | Choose 本地词库 for offline use, 本机 Ollama for a local model or 自定义 AI for a custom endpoint |
| 自动更新 | On | Pause the schedule without disabling manual updates |
| 更新间隔 | 10 minutes | Enter 1–1440 whole minutes. Invalid or empty values fall back to 10 |
| 后台识别 | Off | All eligible unknown app names first seen after activation. Disable for manual review |

**Model settings** are on the same page. Enter a model for Ollama, or a full Chat Completions URL, model and optional key for a custom service. Clear or replace the key when changing endpoints.

- For [DeepSeek](https://api-docs.deepseek.com/), try `https://api.deepseek.com/chat/completions` with `deepseek-flash`. Enter credentials only in the password field.
- The commands are **Search Apps in Chinese** (`zhapp`) and **Update App Index** (`zhup`). Choose **Activate Background Refresh** if prompted. Raycast checks the timer every minute. Sleep or power settings can delay scans. [Background refresh](https://developers.raycast.com/information/lifecycle/background-refresh)

Ordinary `zhup` reports only provider, status and counts to the assistant. The two explicit assistant AI phrases share all eligible names in the selected scope, row numbers, a random batch token and the taxonomy with the current assistant. The host may retain tool output. Reopen `zhapp` after updates.

<details>
<summary>Setup and refresh troubleshooting</summary>

- Use a local assistant with command access. Setup installs missing Raycast and Node.js. Complete any first-run prompts and choose **Run Command** to activate scheduled updates.
- If GitHub is unavailable, substitute the [Gitee setup link](https://gitee.com/jiangmanman/zh-app-finder/raw/v1.6.1/INSTALL.gitee.md) in the prompt. The instructions include the archive checksum.
- If the skill is missing, start a new conversation or restart the host. Specify `$zhup` in Codex or `/zhup` in Claude Code.
- If commands are missing, open Raycast and ask for full setup again. As a fallback, run **Import Extension**, press ⇧⌘G and select `~/.config/raycast/zhup-source/zh-app-finder`, or follow the manual steps below.
- For a skill-only install, explicitly request copying the extracted zhup directory to the host's skills folder without running setup or scanning apps.

</details>

## Manual install for Raycast only

1. Download and unzip **[zh-app-finder.zip](https://raw.githubusercontent.com/Griffonage/zh-app-finder/v1.6.1/release/zh-app-finder.zip)** ([Gitee mirror](https://gitee.com/jiangmanman/zh-app-finder/raw/v1.6.1/release/zh-app-finder.zip)).
2. In [Raycast for Mac](https://www.raycast.com/), run **Import Extension** and select the extracted **zh-app-finder** folder. Return to the main search, run **zhapp** and try `计算器` for Calculator.

The prebuilt extension requires no terminal, Node.js or API key. Use the file above. The repository’s Download ZIP contains source code. After manual import run `zhup` once to activate background checks.

## Why use it?

- **Skip manual aliases.** Search with Chinese fragments, pinyin, initials or combined terms such as `抓包 接口`.
- **Compare similar tools.** Filter by category and subcategory. Press ⌘ I for keywords and the source of each description.
- **Find new apps.** Opening the extension checks for changes. Press ⌘ R or run **zhup** in Raycast to refresh immediately. Background refresh runs about every ten minutes by default when enabled. Search `新装` for apps discovered in the past seven days after the first scan.
- **Work offline.** The built-in catalog covers common apps. Other apps remain searchable by their original or localized names. Optional AI adds Chinese names, descriptions, keywords and categories, cached locally.

## Control disclosure

- Use ⌘ K → **禁止 AI 识别此应用** before using AI phrases to exclude that filename in both the extension and skill. Names alone may disclose private information.
- For review before each model request, turn off background recognition and use `zhup` or individual recognition via ⌘ K.
- ⌘ K → **清除本地索引** deletes cached data and pending batches while retaining exclusions. See [Privacy](PRIVACY.md).

Discovery covers standard app directories and Raycast’s registered apps. The skill checks standard directories, previous paths and Spotlight app results in your home folder. Open the extension for newly registered apps in other locations. Unregistered apps in unusual directories may be missed. The catalog is finite and AI can make mistakes. You can retry an individual app manually.

[Skill](integrations/codex/zhup/SKILL.md) · [Checksums](release/SHA256SUMS) · [Development](docs/DEVELOPMENT.md) · [GitHub](https://github.com/Griffonage/zh-app-finder) · [Gitee](https://gitee.com/jiangmanman/zh-app-finder)
