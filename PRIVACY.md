# 隐私说明 · Privacy

[简体中文首页](README.md) · [English guide](README.en.md)

## 自定义映射 · Custom mappings

插件将用户手动保存的关键词、应用名、路径和可用的应用标识独立存放在本机扩展数据目录的 `user-mappings.json`。映射不参与 AI 请求，也不会改变应用原有的识别权限。仅在用户手动保存或确认删除时写入。清除索引不会删除映射。

The extension stores keywords, app names, paths and available bundle IDs in a separate local file. Only manual saves and confirmed deletions change mappings. Index resets preserve them. Mapping data is excluded from AI requests. Existing app recognition permissions still apply.

## 一键安装与本机扫描

复制一键安装指令表示同意在这台 Mac 补齐缺少的依赖、安装技能和插件并离线建立索引。助手先从 GitHub 或 Gitee 下载发行包，下载服务可获取常规网络请求信息。校验通过后，安装程序从包内读取插件，在本机完成安装并请求 Raycast 注册命令。安装程序不会上传应用名单。若仅复制技能文件且不运行 setup，则不扫描。

仅在完整安装时，技能检查依赖，必要时从 nodejs.org 和 Raycast 官方发行站下载固定版本并校验 SHA256。下载站点及其 CDN 可获知 IP 和所请求的软件版本。独立 Node.js 存放在 `~/Library/Application Support/zh-app-finder/runtime`，不修改全局 PATH。缺少 Raycast 时校验 Apple 签名、应用标识和开发团队后安装到 `~/Applications`。助手有界面操作权限时，可为插件设置空闲的 zhapp 和 zhset 别名。不会更改全局快捷键。

技能使用常见应用目录、缓存的应用路径和 Spotlight 在个人目录内的应用包结果。它读取应用包中的标识、系统类别、中文显示名称等元数据，以便在软件移动后保留资料。仅输出安装状态和计数。插件文件位于 `~/.config/raycast/extensions/zh-app-finder`，导入副本在 `~/.config/raycast/zhup-source/zh-app-finder`。替换的插件备份在 `~/.config/raycast/zhup-backups`，技能备份在对应宿主的 `~/.agents/skill-backups` 或 `~/.claude/skill-backups`。

打开列表和搜索始终在本机完成。普通 `zhup` 和 ⌘ R 先更新本机索引，再按 `zhset` 中的服务设置决定是否预览待识别名称。后台更新默认每 10 分钟一次，首次激活需在 Raycast 确认。后台识别默认开启，可在插件设置中关闭。扫描读取应用目录与 Raycast 注册信息，检查应用包是否存在。插件不读取用户文档、剪贴板、浏览记录，不记录搜索词，也不含分析 SDK。Raycast 本身和启动的应用有各自的隐私设置。

本地索引位于 Raycast 的扩展支持目录。它是仅当前用户可读写的明文文件，不是加密保险箱。请勿将目录加入仓库、公共网盘或故障报告。

| 文件 | 内容 |
| --- | --- |
| `apps-v1.json` | 名称、路径、包标识、系统类别、中文资料、来源、新发现时间与重试信息 |
| `private-apps.json` | 禁止识别的应用文件名摘要。相同文件名共用标记，改名后请重新标记。摘要不保证匿名 |
| `zhup-pending.json` | 技能临时批次、应用指纹和过期时间。15 分钟后拒绝写回，下次导出或清理时替换或删除 |
| `zhup-result.json` | 最近一次助手发起的普通刷新回执，含随机请求标识、服务类型、状态和计数，不含应用名 |
| `sync.lock` | 避免并发写入的随机标识 |

⌘ K → **清除本地索引** 删除索引、AI 资料及待处理批次，保留禁用标记。下次扫描会重新建立本地索引。若要停止定时扫描，请在 Raycast 设置中停用更新命令。清除本地资料无法撤销旧的模型请求。

服务选择、时间间隔和两个开关由 Raycast 插件偏好管理。后台启用时间、当前服务状态和自定义密钥保存在 [Raycast 加密的 LocalStorage](https://developers.raycast.com/api-reference/storage)，不写入索引。更换地址不能沿用旧密钥，插件读取到服务切换时会移除原有自定义密钥。升级后请检查服务、时间间隔和两个默认开启的开关。若旧密钥可能已经外泄，请在服务提供商处撤销。

## 应用名何时交给 AI

1. **在插件内**，默认选中 Raycast AI。手动识别会先预览接收服务、数量与名称，确认后发送。自动更新和后台识别默认都开启。定时任务启用后新发现的未分类应用将按设置发送，不会逐批弹窗。选「本地词库」可关闭插件内 AI。单项可重新识别，批量限本地未收录且没有 AI 资料的应用，一次确认覆盖全部符合条件的应用，数量多时会自动拆分请求，可能消耗更多模型额度。软件相关字段只有序号和应用文件名，不发送包标识、路径、搜索记录或本地文档。请求还包括指令与通用分类表。自定义服务会收到配置的模型名和鉴权密钥，请核对地址。Ollama 指向本机回环地址，使用前请自行确认模型在本机推理。
2. **在技能中**，普通 `zhup` 在 Raycast 里执行，助手只收到服务类型、状态和计数。说「仅本地刷新」可跳过模型。说 **AI 更新索引** 或 **AI 补全未分类** 表示允许当前助手读取所选范围内全部符合条件的应用名。助手会收到名称、序号、随机批次和分类表，使用当前模型生成资料。它独立于插件的服务选择，无需传递任何 API Key。助手服务可能保存对话和工具输出。不要向不信任的助手授权。技能中的 Node.js 索引程序不直接联网，外部助手自己的文件和网络权限由其宿主控制。

软件名可能含机构、客户或项目名。两种识别途径都会跳过禁用标记及部分疑似敏感名称，但无法可靠识别全部敏感信息。请先用 ⌘ K → **禁止 AI 识别此应用**。需要逐条核对时，请关闭后台识别，使用插件内预览，避免使用批量 AI 关键词。

## Local data and optional AI

The full setup prompt authorizes installing missing dependencies, local installation and indexing. Only full setup can download missing Node.js and Raycast from the vendors. The vendor or CDN sees normal request metadata. The bootstrap verifies pinned checksums and Raycast’s code signature. A private Node binary goes under `~/Library/Application Support/zh-app-finder/runtime`, and a missing Raycast goes under `~/Applications`. A UI-capable assistant may set unused zhapp and zhset aliases. Global hotkeys stay unchanged. GitHub or Gitee receives the normal download request. The archive includes the extension. The installer registers it locally with Raycast and reports only status and counts. A skill-only file copy does not start a scan. The helper checks common locations, previously indexed paths and Spotlight app bundle results in your home folder. It reads bundle IDs, system categories and localized app names from app metadata. Replaced versions are backed up outside the active extension and skill folders.

Opening the extension, manual refresh and background scans update a local, owner-only plaintext index. It includes app names, paths, bundle IDs, metadata, discovery times and retry state. No clipboard, document contents, browsing history, search history or analytics are collected by the extension. The host and launched apps have separate policies.

Use ⌘ K → 清除本地索引 to delete cached entries and pending assistant batches. Blocks persist as hashes of filenames, which can be guessed. Reapply them after renaming an app. Subsequent scans rebuild the index. Disable background refresh in Raycast to stop scheduled scans.

- **Raycast UI.** Raycast AI is the default provider. Background checks default to ten minutes after activation. Both switches default to on. All eligible new unknown app names can be shared automatically per batch. Disable 后台识别 in zhset for manual review or select 本地词库 to disable plugin AI. Service, interval and switches use Raycast preferences. Activation time and custom credentials use [Raycast encrypted storage](https://developers.raycast.com/api-reference/storage). Changing the endpoint requires a fresh key. The extension clears the saved key when it reads a change away from Custom. A manual update previews the destination and all eligible names once. A large update can trigger multiple model requests and consume more credits. Only the names and row numbers accompany the generic instructions and category list. Custom endpoints also receive the configured model and credentials. Check your endpoint and any local model’s actual execution location.
- **Assistant skill.** Plain zhup uses the Raycast provider and reports status, service and counts via a request-specific receipt in zhup-result.json. Say 仅本地刷新 for offline sync. Explicit AI phrases allow all eligible names in the selected scope, temporary IDs, a batch token and the taxonomy into the current assistant’s context. The helper does not contact a model itself. The host’s permissions and retention settings apply, independently of the Raycast provider. Responses expire after 15 minutes.
- **Limits.** Both routes skip blocked names and some sensitive-looking patterns. Names alone can disclose private information. Use individual preview if unsure. Clearing local data cannot recall prior disclosures or third-party copies.

[Raycast AI privacy policy](https://manual.raycast.com/ai/raycast-ai-privacy-security) · [Source](src/privacy.ts)
