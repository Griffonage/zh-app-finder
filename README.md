# 中文找应用 · ZH App Finder

[English](README.en.md) · [下载插件](https://raw.githubusercontent.com/Griffonage/zh-app-finder/v1.3.0/release/zh-app-finder.zip) · [Gitee 镜像](https://gitee.com/jiangmanman/zh-app-finder) · [一行安装全部](#zhup) · [隐私说明](PRIVACY.md) · [MIT](LICENSE)

**忘了软件名，记得要做什么就够了。** 打开 Raycast，输入 `zhapp`，搜 `抓包`、`zhuabao` 或 `zb`。看一眼功能描述，按回车打开需要的应用。

![用中文搜索抓包，比较 Reqable、Charles 和 Proxyman 的用途](docs/search.png)

*界面示例。结果只显示本机已安装且能被发现的应用。*

<a id="zhup"></a>

## 推荐 · 复制一行，装好技能和插件并建立索引

Mac 上需要 [Raycast](https://www.raycast.com/)、[Node.js 22+](https://nodejs.org/) 和能在本机运行命令的 Codex 或 Claude Code。DeepSeek 可以接入 [Codex](https://api-docs.deepseek.com/quick_start/agent_integrations/codex/) 或 [Claude Code](https://api-docs.deepseek.com/quick_start/agent_integrations/claude_code/)。单独使用网页聊天无法操作本机。

**把下面整行发给助手。** 一个压缩包已包含插件和技能。助手校验下载包，备份旧版，安装技能和 Raycast 插件，再离线建立中文索引。无需配置 API Key。

```text
请下载 https://raw.githubusercontent.com/Griffonage/zh-app-finder/v1.3.0/release/zhup.zip ，校验 SHA256 为 985bde761b57c8690d90854c68b742e11d00c24c5cfda8467314e8aa293dd5a9，匹配后解压，读取包内 zhup/SKILL.md 并执行「一键安装」，为当前助手安装技能和 Raycast 插件，离线建立本机应用中文索引。只汇报数量，不发送应用名，最后告诉我新增或移动软件后怎么更新。
```

**首次安装**如弹出 Raycast 授权，请选 **Run Command** 启用后台刷新。这一步只激活定时任务。**装好后**，在 Raycast 搜 `zhapp`，输入「计算器」，按回车启动。首次扫描使用通用词库、软件自带的中文名称和系统类别。助手只收到状态及计数。部分软件只能按原名搜索，可自愿用 AI 补全。

## 新装、移动或卸载软件后

**最简单的方式是对助手说 `zhup`。** 也可以用自己的话描述，无需记住固定命令。

| 对助手说 | 会做什么 |
| --- | --- |
| `zhup`、刷新软件列表、帮我收录新应用 | 更新本地索引，移除失效路径，按插件选择的服务识别未分类应用 |
| 软件搬家了，修复路径、重新找一下移动过的应用 | 同一次本地刷新，按可用的应用标识匹配新位置，尽量保留原有中文资料 |
| `仅本地刷新` | 只更新本机索引，不调用模型 |
| `AI 更新索引` | 让当前助手识别首次建库后近七天新发现的未分类应用 |
| `AI 补全未分类` | 让当前助手补全未分类资料，包含首次建库时已有的软件 |

**不用助手也能更新。** 在 Raycast 运行 `zhup` 或在插件内按 ⌘ R。两者和助手中的普通 `zhup` 共用识别服务。若有符合条件的应用，AI 模式会在 Raycast 显示接收方和名称，确认后才发送。取消仍会保留本地刷新结果。已缓存和已收录的软件不会重复请求。只想离线查看时，直接打开 `zhapp`。

## 识别与更新设置 · zhset

在 Raycast 搜 `zhset`，选择 **识别与更新设置**，或在插件内按 ⌘ K 打开同名设置。按 ⌘ ↵ 保存。升级自旧版时请在此重新选择服务，自定义密钥不会从旧设置自动导入。

- **默认 Raycast AI**，需有账户权限。选「本地词库」可关闭插件内模型。只有「自定义」显示接口地址与 API Key。Ollama 只需本机模型名。
- **自动更新默认开启，每 10 分钟一次**，可改为 1 至 1440 分钟或关闭。若出现 **Activate Background Refresh**，请回车激活。Raycast 每分钟唤醒命令检查时间，未到期不扫描。系统休眠或节能调度可能延迟执行。[Raycast 后台刷新说明](https://developers.raycast.com/information/lifecycle/background-refresh)
- **后台识别需单独授权**。只处理启用后新发现、仍未分类且允许识别的应用。每批最多 8 款。切换服务后需重新授权，避免把存量软件名单发给新服务。
- **DeepSeek 示例**，接口填 `https://api.deepseek.com/chat/completions`，模型填 `deepseek-flash`。密钥只填在密码框，不要贴进聊天、仓库或 URL。[官方接入说明](https://api-docs.deepseek.com/)

普通 `zhup` 只向助手报告服务、状态和数量。明确说「AI 更新索引」或「AI 补全未分类」则由当前助手直接处理，每次最多接收 8 个应用名、序号、随机批次和通用分类表。助手服务可能保留工具输出。重新打开 `zhapp` 查看结果。

<details>
<summary>下载、安装或刷新遇到问题</summary>

- GitHub 不通时，将指令中的网址换成 [Gitee 技能包](https://gitee.com/jiangmanman/zh-app-finder/raw/v1.3.0/release/zhup.zip) 的链接，保留校验值。校验失败请停止。
- 助手没找到技能时，新开对话或重启客户端，在 Codex 输入 `$zhup`，在 Claude Code 输入 `/zhup`。
- 若 Raycast 没显示命令，打开 Raycast 后让助手「重新安装中文找应用并离线建索引」。仍未出现时，运行 **Import Extension**，按 ⇧⌘G 输入 `~/.config/raycast/zhup-source/zh-app-finder` 选择该文件夹，或使用下面的手动安装方式。
- 仅想安装技能、不扫描时，请明确要求助手只将解压后的 `zhup` 目录放进当前客户端的技能目录，不运行 setup。

</details>

## 只用 Raycast · 手动安装插件

1. 下载 **[zh-app-finder.zip](https://raw.githubusercontent.com/Griffonage/zh-app-finder/v1.3.0/release/zh-app-finder.zip)**（[Gitee 备用](https://gitee.com/jiangmanman/zh-app-finder/raw/v1.3.0/release/zh-app-finder.zip)）并解压。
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
- ⌘ K → **清除本地索引** 删除缓存和待写回批次，保留禁用标记。详见[隐私说明](PRIVACY.md)。

**能覆盖所有软件吗？** 插件扫描常见应用目录和 Raycast 注册列表。特殊目录中的未注册软件可能漏检。技能检查常见目录、历史路径和 Spotlight 在个人目录内发现的应用包。若移动到未被收录的位置，请在 Finder 中打开该应用一次，再用 Raycast 刷新。通用词库无法覆盖所有应用，AI 也可能判断错误，可手动重新识别。

[技能源码](integrations/codex/zhup/SKILL.md) · [校验值](release/SHA256SUMS) · [开发与发布](docs/DEVELOPMENT.md) · [GitHub](https://github.com/Griffonage/zh-app-finder) · [Gitee](https://gitee.com/jiangmanman/zh-app-finder)
