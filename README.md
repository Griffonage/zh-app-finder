# 中文找应用 · ZH App Finder

[English](README.en.md) · [下载插件](https://raw.githubusercontent.com/Griffonage/zh-app-finder/v1.2.0/release/zh-app-finder.zip) · [Gitee 镜像](https://gitee.com/jiangmanman/zh-app-finder) · [一行安装全部](#zhup) · [隐私说明](PRIVACY.md) · [MIT](LICENSE)

**忘了软件名，记得要做什么就够了。** 打开 Raycast，输入 `zhapp`，搜 `抓包`、`zhuabao` 或 `zb`。看一眼功能描述，按回车打开需要的应用。

![用中文搜索抓包，比较 Reqable、Charles 和 Proxyman 的用途](docs/search.png)

*界面示例。结果只显示本机已安装且能被发现的应用。*

<a id="zhup"></a>

## 推荐 · 复制一行，装好技能和插件并建立索引

Mac 上需要 [Raycast](https://www.raycast.com/)、[Node.js 22+](https://nodejs.org/) 和能在本机运行命令的 Codex 或 Claude Code。DeepSeek 可以接入 [Codex](https://api-docs.deepseek.com/quick_start/agent_integrations/codex/) 或 [Claude Code](https://api-docs.deepseek.com/quick_start/agent_integrations/claude_code/)。单独使用网页聊天无法操作本机。

**把下面整行发给助手。** 一个压缩包已包含插件和技能。助手校验下载包，备份旧版，安装技能和 Raycast 插件，再离线建立中文索引。无需配置 API Key。

```text
请下载 https://raw.githubusercontent.com/Griffonage/zh-app-finder/v1.2.0/release/zhup.zip ，校验 SHA256 为 4f1116ad6c48c39514d33f70ea01525d15b3c403dd1dafe9fbee14e567498ac0，匹配后解压，读取包内 zhup/SKILL.md 并执行「一键安装」，为当前助手安装技能和 Raycast 插件，离线建立本机应用中文索引。只汇报数量，不发送应用名，最后告诉我新增或移动软件后怎么更新。
```

**装好后**，在 Raycast 搜 `zhapp`，输入「计算器」，按回车启动。首次扫描使用通用词库、软件自带的中文名称和系统类别。助手只收到状态及计数。部分软件只能按原名搜索，可自愿用 AI 补全。

## 新装、移动或卸载软件后

**最简单的方式是对助手说 `zhup`。** 也可以用自己的话描述，无需记住固定命令。

| 对助手说 | 会做什么 |
| --- | --- |
| `zhup`、刷新软件列表、帮我收录新应用 | 离线扫描，更新本机索引，移除已失效的路径 |
| 软件搬家了，修复路径、重新找一下移动过的应用 | 同一次本地刷新，按可用的应用标识匹配新位置，尽量保留原有中文资料 |
| `AI 更新索引` | 让当前助手识别首次建库后近七天新发现的未分类应用 |
| `AI 补全未分类` | 让当前助手补全未分类资料，包含首次建库时已有的软件 |

**不用助手也能更新。** 在 Raycast 运行 `zhup`，重新打开 `zhapp`，或在插件内按 ⌘ R。首次如出现 **Activate Background Refresh**，可选择启用约每小时一次的本地刷新。

只有后两句 AI 指令会授权助手每次读取最多 8 个符合条件的名称，以及序号、随机批次和通用分类表。技能不传路径、包标识或文件内容。助手可能保留工具输出。重新打开 `zhapp` 即可查看写回的结果。

<details>
<summary>下载、安装或刷新遇到问题</summary>

- GitHub 不通时，将指令中的网址换成 [Gitee 技能包](https://gitee.com/jiangmanman/zh-app-finder/raw/v1.2.0/release/zhup.zip) 的链接，保留校验值。校验失败请停止。
- 助手没找到技能时，新开对话或重启客户端，在 Codex 输入 `$zhup`，在 Claude Code 输入 `/zhup`。
- 若 Raycast 没显示命令，打开 Raycast 后让助手「重新安装中文找应用并离线建索引」。仍未出现时，运行 **Import Extension**，按 ⇧⌘G 输入 `~/.config/raycast/zhup-source/zh-app-finder` 选择该文件夹，或使用下面的手动安装方式。
- 仅想安装技能、不扫描时，请明确要求助手只将解压后的 `zhup` 目录放进当前客户端的技能目录，不运行 setup。

</details>

## 只用 Raycast · 手动安装插件

1. 下载 **[zh-app-finder.zip](https://raw.githubusercontent.com/Griffonage/zh-app-finder/v1.2.0/release/zh-app-finder.zip)**（[Gitee 备用](https://gitee.com/jiangmanman/zh-app-finder/raw/v1.2.0/release/zh-app-finder.zip)）并解压。
2. 在 Mac 的 [Raycast](https://www.raycast.com/) 里搜 **Import Extension**，选择解压后的 **zh-app-finder** 文件夹。返回主搜索，运行 **zhapp**，试试搜「计算器」。

插件已编译，无需终端、Node.js 或 API Key。请用上面的发行包。仓库的 Download ZIP 只提供源码。旧版用户请停用旧版并导入 v1.2.0，确认设置中出现「手动识别服务」。旧版自动识别设置不会沿用。

## 为什么好用

- **少记一堆英文名。** 支持中文模糊匹配、拼音、首字母和多词组合。搜「解压」可以找压缩工具，搜「抓包 接口」可以缩小范围。
- **看得出区别。** 右上角可按「开发工具 › 网络调试」等两级分类筛选。按 ⌘ I 看功能、关键词和资料来源。
- **新装就能找。** 每次打开自动检查变化，按 ⌘ R 或在 Raycast 运行 **zhup** 立即刷新。启用后台刷新后约每小时检查一次。搜「新装」可看首次建库后近七天发现的应用。
- **平时离线。** 常用软件直接用通用中文词库。未收录的软件先按原名或系统本地化名称搜索，需要时再用 AI 生成中文名、描述、关键词和分类。结果缓存在本机。

## 自己控制哪些名称可以交给 AI

- 在应用上按 ⌘ K → **禁止 AI 识别此应用**，插件和技能都会跳过同名应用。应用名本身可能涉及隐私，请在使用 AI 关键词前设置。
- 想先看名单，可在 ⌘ K → **配置 AI 服务** 里选择本机 Ollama、Raycast AI 或自定义 Chat Completions 接口。回到列表选择单项或批量识别，核对接收方和名称后再确认。普通搜索、刷新和后台检查始终不会调用模型。
- ⌘ K → **清除本地索引** 删除缓存和待写回批次，保留禁用标记。详见[隐私说明](PRIVACY.md)。

**能覆盖所有软件吗？** 插件扫描常见应用目录和 Raycast 注册列表。特殊目录中的未注册软件可能漏检。技能检查常见目录、历史路径和 Spotlight 在个人目录内发现的应用包。若移动到未被收录的位置，请在 Finder 中打开该应用一次，再用 Raycast 刷新。通用词库无法覆盖所有应用，AI 也可能判断错误，可手动重新识别。

[技能源码](integrations/codex/zhup/SKILL.md) · [校验值](release/SHA256SUMS) · [开发与发布](docs/DEVELOPMENT.md) · [GitHub](https://github.com/Griffonage/zh-app-finder) · [Gitee](https://gitee.com/jiangmanman/zh-app-finder)
