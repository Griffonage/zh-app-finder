# Chinese App Finder · 中文找应用 · Mac（macOS 13+）

[English](README.en.md) · [GitHub 主仓库](https://github.com/Griffonage/zh-app-finder) · [隐私说明](PRIVACY.md) · [MIT](LICENSE)

**忘了英文软件名？搜「抓包」「解压」「录屏」就能找到 Mac 上对应的应用。** 这款 Raycast 插件支持中文模糊搜索、拼音和首字母。看一句功能说明，按回车启动。索引和搜索都在本机完成。

**从旧版「中文找应用」升级时**，请先备份 `~/Library/Application Support/com.raycast.macos/extensions/zh-app-finder/`。两个版本共用该目录，卸载旧版可能一并删除映射和索引。先移除旧版，必要时恢复备份，再安装 Chinese App Finder。

<a id="zhup"></a>

## 复制这一行，发给 Mac 上的 Codex 或 Claude Code 或 WorkBuddy

```text
请按 https://gitee.com/jiangmanman/zh-app-finder/raw/v1.6.1/INSTALL.gitee.md 一键安装中文找应用。
```

安装助手会优先从 Gitee 下载 [zhup 技能包](https://gitee.com/jiangmanman/zh-app-finder/raw/v1.6.1/release/zhup.zip)，校验 SHA256 后再解压。只想安装技能时，在指令末尾加上「只安装 zhup 技能，不运行 setup，不扫描应用」。

## 三步打开应用

1. 按 [默认快捷键 **⌥ 空格（Option + Space）**](https://manual.raycast.com/settings) 打开 Raycast。
2. 搜索 **`zhapp`**，选「Search Apps in Chinese」按回车。
3. **输入中文名或用途**，如「计算器」或「抓包」，选中结果按回车启动。

修改快捷键时，打开 **Raycast Settings → General → Raycast Hotkey**，点击快捷键栏，按下新的组合键。

![用中文搜索抓包，比较 Reqable、Charles 和 Proxyman 的用途](docs/search.png)

*界面示例。只显示本机已安装且能被发现的应用。首次建库使用通用词库、应用自带的中文名和系统分类，部分应用需要 AI 补全后才能按中文名找到。*

## 用自己的关键词置顶应用

在 `zhapp` 选中应用，按 **⌘ ⇧ K**（或 ⌘ K →「添加自定义映射」），输入关键词并保存。例如给 Safari 添加「上网」，以后搜「上网」时 Safari 会排在第一位。一个应用可以添加多个关键词。完整匹配时忽略英文大小写和首尾空格，优先于分类筛选、应用名、AI 资料和「新装」等特殊词。

按 **⌘ K →「管理自定义映射」** 修改关键词或删除映射。要更换目标，选中新应用，添加同一关键词并确认。应用移走或卸载后保留原映射，等待手动重新指定。关键词只保存在本机，刷新、AI 识别和清除索引都不会修改映射。

## 新装、移动或卸载软件后

**最简单的方式是对助手说 `zhup`。** 也可以用自己的话描述，无需记住固定命令。

| 对助手说 | 会做什么 |
| --- | --- |
| `zhup`、刷新软件列表、帮我收录新应用 | 更新本地索引，移除失效路径，按插件选择的服务识别未分类应用 |
| 软件搬家了，修复路径、重新找一下移动过的应用 | 同一次本地刷新，按可用的应用标识匹配新位置，尽量保留原有中文资料 |
| `仅本地刷新` | 只更新本机索引，不调用模型 |
| `AI 更新索引` | 让当前助手识别首次建库后近七天新发现的未分类应用 |
| `AI 补全未分类` | 让当前助手补全未分类资料，包含首次建库时已有的软件 |

**不用助手也能更新。** 在 Raycast 运行 `zhup` 或在插件内按 ⌘ R。两者和助手中的普通 `zhup` 共用识别服务。若有符合条件的应用，AI 模式会在 Raycast 显示接收方和名称，确认后才发送。取消仍会保留本地刷新结果。一次确认可处理全部符合条件的应用，数量多时自动拆分请求，已缓存的资料会复用。只想离线查看时，直接打开 `zhapp`。

## 识别与更新设置 · zhset

打开 **Raycast Settings → Extensions → Chinese App Finder**，或在 `zhapp` 内输入 `zhset` 后回车。设置自动保存。旧版用户请在新版核对识别服务、密钥、别名和开关。

| 选项 | 默认值 | 怎么改 |
| --- | --- | --- |
| 识别服务 | Raycast AI | 下拉切换本地词库、本机 Ollama、自定义 AI。选本地词库可停用插件的 AI 请求 |
| 自动更新 | 开启 | 关闭可暂停定时检查，保留手动更新 |
| 更新间隔 | 10 分钟 | 输入 1–1440 的整数，空白或无效时按 10 分钟处理 |
| 后台识别 | 关闭 | 自动识别启用后新发现且符合条件的全部未分类应用。关闭后可手动预览识别 |

**自定义模型**也在此页设置。Ollama 只需模型名，自定义 AI 需要完整接口地址、模型和可选密钥。更换接口时请同时清空或更换密钥。

- [DeepSeek 示例](https://api-docs.deepseek.com/)可填 `https://api.deepseek.com/chat/completions` 和 `deepseek-flash`。密钥只填在密码框。
- 两个命令分别是 **Search Apps in Chinese**（`zhapp`）和 **Update App Index**（`zhup`）。遇到 **Activate Background Refresh** 时按回车启用。Raycast 每分钟检查一次是否到期，休眠或节能调度可能延迟。[后台刷新说明](https://developers.raycast.com/information/lifecycle/background-refresh)

普通 `zhup` 只向助手报告服务、状态和数量。明确说「AI 更新索引」或「AI 补全未分类」则由当前助手直接处理，助手会收到所选范围内全部符合条件的应用名、序号、随机批次和通用分类表。助手服务可能保留工具输出。重新打开 `zhapp` 查看结果。

<details>
<summary>下载、安装或刷新遇到问题</summary>

- 一键安装会自动补齐 Raycast 和 Node.js。请使用能在 Mac 上执行命令的本地助手。首次启动请完成系统引导，看到 **Run Command** 时确认启用定时任务。
- Gitee 不通时，把上面指令中的链接换成 [GitHub 安装说明](https://raw.githubusercontent.com/Griffonage/zh-app-finder/v1.6.1/INSTALL.md)。助手会按说明核对安装包的 SHA256。
- 助手没找到技能时，新开对话或重启客户端，在 Codex 输入 `$zhup`，在 Claude Code 输入 `/zhup`。
- 若 Raycast 没显示命令，打开 Raycast 后让助手「重新安装中文找应用并离线建索引」。仍未出现时，运行 **Import Extension**，按 ⇧⌘G 输入 `~/.config/raycast/zhup-source/zh-app-finder` 选择该文件夹，或使用下面的手动安装方式。
- 仅想安装技能、不扫描时，请明确要求助手只将解压后的 `zhup` 目录放进当前客户端的技能目录，不运行 setup。

</details>

## 只用 Raycast · 手动安装插件

1. 下载 **[zh-app-finder.zip](https://gitee.com/jiangmanman/zh-app-finder/raw/v1.6.1/release/zh-app-finder.zip)**（[GitHub 备用](https://raw.githubusercontent.com/Griffonage/zh-app-finder/v1.6.1/release/zh-app-finder.zip)）并解压。
2. 在 Mac 的 [Raycast](https://www.raycast.com/) 里搜 **Import Extension**，选择解压后的 **zh-app-finder** 文件夹。返回主搜索，运行 **zhapp**，试试搜「计算器」。

插件已编译，无需终端、Node.js 或 API Key。请用上面的发行包。仓库的 Download ZIP 只提供源码。手动导入后运行一次 `zhup`，在 Raycast 中激活背景刷新。

## 为什么好用

- **少记一堆英文名。** 支持中文模糊匹配、拼音、首字母和多词组合。搜「解压」可以找压缩工具，搜「抓包 接口」可以缩小范围。
- **看得出区别。** 右上角可按「开发工具 › 网络调试」等两级分类筛选。按 ⌘ I 看功能、关键词和资料来源。
- **新装就能找。** 每次打开自动检查变化，按 ⌘ R 或在 Raycast 运行 **zhup** 立即刷新。启用后台刷新后默认约每 10 分钟检查一次。搜「新装」可看首次建库后近七天发现的应用。
- **平时离线。** 常用软件直接用通用中文词库。未收录的软件先按原名或系统本地化名称搜索，需要时再用 AI 生成中文名、描述、关键词和分类。结果缓存在本机。

## 自己控制哪些名称可以交给 AI

- 在应用上按 ⌘ K → **禁止 AI 识别此应用**，插件和技能都会跳过同名应用。应用名本身可能涉及隐私，请在使用 AI 关键词前设置。
- 如需逐批审核，关闭「后台识别」，用 `zhup` 或在 ⌘ K 菜单选择单项识别。仅打开列表和输入搜索词不会触发 AI。
- ⌘ K → **清除本地索引** 删除缓存和待写回批次，保留自定义映射和禁用标记。详见[隐私说明](PRIVACY.md)。

**能覆盖所有软件吗？** 插件扫描常见应用目录和 Raycast 注册列表。特殊目录中的未注册软件可能漏检。技能检查常见目录、历史路径和 Spotlight 在个人目录内发现的应用包。若移动到未被收录的位置，请在 Finder 中打开该应用一次，再用 Raycast 刷新。通用词库无法覆盖所有应用，AI 也可能判断错误，可手动重新识别。

[技能源码](integrations/codex/zhup/SKILL.md) · [校验值](release/SHA256SUMS) · [开发与发布](docs/DEVELOPMENT.md) · [GitHub](https://github.com/Griffonage/zh-app-finder) · [Gitee](https://gitee.com/jiangmanman/zh-app-finder)
