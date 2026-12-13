# 中文找应用 · ZH App Finder

[English](README.en.md) · [下载插件](https://raw.githubusercontent.com/Griffonage/zh-app-finder/v1.1.1/release/zh-app-finder.zip) · [Gitee 镜像](https://gitee.com/jiangmanman/zh-app-finder) · [一行安装技能](#zhup) · [隐私说明](PRIVACY.md) · [MIT](LICENSE)

**忘了软件名，记得要做什么就够了。** 打开 Raycast，输入 `zhapp`，搜 `抓包`、`zhuabao` 或 `zb`。看一眼功能描述，按回车打开需要的应用。

![用中文搜索抓包，比较 Reqable、Charles 和 Proxyman 的用途](docs/search.png)

*界面示例。结果只显示本机已安装且能被发现的应用。*

## 两步安装

1. 下载 **[zh-app-finder.zip](https://raw.githubusercontent.com/Griffonage/zh-app-finder/v1.1.1/release/zh-app-finder.zip)**（[Gitee 备用](https://gitee.com/jiangmanman/zh-app-finder/raw/v1.1.1/release/zh-app-finder.zip)）并解压。
2. 在 Mac 的 [Raycast](https://www.raycast.com/) 里搜 **Import Extension**，选择解压后的 **zh-app-finder** 文件夹。返回主搜索，运行 **zhapp**，试试搜「计算器」。

插件已编译，无需终端、Node.js 或 API Key。请用上面的发行包。仓库的 Download ZIP 只提供源码。旧版用户请停用旧版并导入 v1.1.1，确认设置中出现「手动识别服务」。旧版自动识别设置不会沿用。

## 为什么好用

- **少记一堆英文名。** 支持中文模糊匹配、拼音、首字母和多词组合。搜「解压」可以找压缩工具，搜「抓包 接口」可以缩小范围。
- **看得出区别。** 右上角可按「开发工具 › 网络调试」等两级分类筛选。按 ⌘ I 看功能、关键词和资料来源。
- **新装就能找。** 每次打开自动检查变化，按 ⌘ R 或在 Raycast 运行 **zhup** 立即刷新。启用后台刷新后约每小时检查一次。搜「新装」可看首次建库后近七天发现的应用。
- **平时离线。** 常用软件直接用通用中文词库。未收录的软件先按原名或系统本地化名称搜索，需要时再用 AI 生成中文名、描述、关键词和分类。结果缓存在本机。

<a id="zhup"></a>

## 可选 · 复制一行给 Codex 或 DeepSeek

可以先安装技能。安装后，助手会提示你如何把插件导入 Raycast。技能需要 [Node.js 22+](https://nodejs.org/) 和能在这台 Mac 读写文件、运行命令的 Codex 或 Claude Code。使用 DeepSeek 时，可将模型接入 [Codex](https://api-docs.deepseek.com/quick_start/agent_integrations/codex/) 或 [Claude Code](https://api-docs.deepseek.com/quick_start/agent_integrations/claude_code/)。普通网页聊天无法代装本机技能。

**复制下面一整行到助手对话框，让它自动安装。** 安装过程无需扫描软件，也无需把密钥交给技能。

```text
请安装 zhup 技能。下载 https://raw.githubusercontent.com/Griffonage/zh-app-finder/v1.1.1/release/zhup.zip 并验证 SHA256 为 87274f3f426ccaa993ddd38bc5f0b8e7e0284e7d787b93fb6c9ae0838714ffaf，匹配后将包内 zhup 文件夹安装到当前客户端的技能目录（Codex 用 ~/.agents/skills/，Claude Code 用 ~/.claude/skills/），保留已有版本备份，核验 SKILL.md 和 scripts/zhup.cjs，不扫描应用。成功后请按 SKILL.md 的「安装完成」一节，向我展示 Raycast 插件下载直链、Import Extension 导入步骤和 zhapp 验证方法。
```

**安装技能后**，若尚未导入插件，请按助手提示下载并解压 `zh-app-finder.zip`，在 Raycast 运行 **Import Extension**，选择 `zh-app-finder` 文件夹，再运行 **zhapp** 搜「计算器」。已装 v1.1 或更高版本可直接验证。

新开对话后即可使用技能。若未识别技能，重启客户端后在 Codex 指定 `$zhup` 或在 Claude Code 指定 `/zhup`。GitHub 下载不通时，可将指令中的网址换成 [Gitee 技能包](https://gitee.com/jiangmanman/zh-app-finder/raw/v1.1.1/release/zhup.zip) 的链接，保留校验值。

| 以后对助手说 | 助手会做什么 |
| --- | --- |
| **zhup** 或 **更新应用索引** | 本机刷新，仅返回统计数字 |
| **AI 更新索引** | 识别首次建库后近七天新发现、仍未分类的应用，自动写回中文资料 |
| **AI 补全未分类** | 识别未分类应用，包含首次建库时已有的软件 |

**后两句会授权当前助手每次读取最多 8 个符合条件的应用名**，并接收序号、随机批次和通用分类表。技能不传路径和包标识。助手服务可能保留对话及工具输出。识别后重新打开 `zhapp` 即可搜索。超过八款时可再次发送关键词。名称含义不清时可能跳过。

## 自己控制哪些名称可以交给 AI

- 在应用上按 ⌘ K → **禁止 AI 识别此应用**，插件和技能都会跳过同名应用。应用名本身可能涉及隐私，请在使用 AI 关键词前设置。
- 想先看名单，可在 ⌘ K → **配置 AI 服务** 里选择本机 Ollama、Raycast AI 或自定义 Chat Completions 接口。回到列表选择单项或批量识别，核对接收方和名称后再确认。普通搜索、刷新和后台检查始终不会调用模型。
- ⌘ K → **清除本地索引** 删除缓存和待写回批次，保留禁用标记。详见[隐私说明](PRIVACY.md)。

**能覆盖所有软件吗？** 插件扫描常见应用目录和 Raycast 注册列表。特殊目录中的未注册软件可能漏检。技能单独扫描常见目录并复查缓存中的路径，找不到时先打开一次插件。通用词库无法覆盖所有应用，AI 也可能判断错误，可手动重新识别。

[技能源码](integrations/codex/zhup/SKILL.md) · [校验值](release/SHA256SUMS) · [开发与发布](docs/DEVELOPMENT.md) · [GitHub](https://github.com/Griffonage/zh-app-finder) · [Gitee](https://gitee.com/jiangmanman/zh-app-finder)
