# 开发与发布 · Development

[中文首页](../README.md) · [English](../README.en.md)

## 从源码构建 · Build from source

使用 macOS、Raycast 和 Node.js 24.12 或更新版本。在项目根目录运行以下命令。

Use macOS, Raycast and Node.js 24.12 or later. Run these commands in the project root.

```sh
npm ci
npm run package
```

`npm run package` 执行类型检查、测试和生产构建，再生成 `release/zh-app-finder.zip`、`release/zhup.zip` 和 `release/SHA256SUMS`。发布前，解压新包并用 Raycast 的 **Import Extension** 选中解压后的目录。用 `zhapp` 搜索「计算器」，用 `zhup` 验证增量刷新。测试使用临时目录和本机模拟服务，不需要模型密钥。

The package command checks types, runs tests, builds the extension and creates both ZIP files and their checksums in `release/`. Unzip the new package and use **Import Extension** to select the extracted directory. Smoke-test Calculator with `zhapp`, then refresh with `zhup`. Tests use temporary directories and a mock local server.

| 命令 / Command | 用途 / Purpose |
| --- | --- |
| `npm run dev` | 监听源码变动 · Watch and rebuild while developing |
| `npm run install:raycast` | 将构建结果写入本机 Raycast · Build into Raycast’s local extension directory |
| `npm run build` | 仅构建到 dist · Build to dist |
| `npm run package` | 测试并打包 · Test and prepare a release |
| `cd release && shasum -a 256 -c SHA256SUMS` | 验证发行包 · Check both archives |

## 索引与集成 · Index and integrations

- `src/catalog.ts` 内置别名与分类 · Offline aliases and taxonomy.
- `src/scan.ts` 和 `src/storage.ts` 合并应用、记录新增时间、分批缓存 · Discovery, first-seen timestamps, locking and atomic cache writes.
- `src/model.ts` 和 `src/runtime.ts` 模型接口与结果校验 · Provider selection and response validation.
- `src/search.ts`、`src/find-apps.tsx` 和 `src/sync-apps.ts` 搜索排序、列表与刷新 · Search, list UI and refresh.
- `src/privacy.ts` 两种识别方式共用的敏感词与禁用标记 · Shared sensitive-name filters and exclusions.
- `src/agent.ts`、`scripts/agent-entry.ts` 和 `integrations/codex/zhup` 可选技能与本地助手程序 · Optional skill and local helper. Rebuild the bundled helper via `npm run package`. Test with synthetic data in a temporary HOME. The refresh bridge reports provider, status and counts. Only explicit assistant AI phrases may expose names to the host assistant. Raycast handles its own model approvals.
- 发布前打包后更新三份 README 的版本链接以及 INSTALL.md 和 INSTALL.gitee.md 中的版本链接和技能包 SHA256。请用独立编写的通用词条，禁止从本机扫描结果生成词库。After packaging, update the version links in all three READMEs and both installation guides, then update the skill SHA256 in both guides before tagging. Write generic catalog entries independently of local app scans.

可在 macOS 快捷指令中用「打开 URL」调用同一个刷新入口。Raycast 可能要求确认。

In Shortcuts, use Open URLs with this link. Raycast may ask for confirmation.

```text
raycast://extensions/a7411580828/zh-app-finder/sync-apps
```

## 一键安装 · Full setup

`src/install.ts` 安装技能及内置插件，使用 Raycast 本地开发构建通知注册命令。`src/mac-apps.ts` 通过本机 Spotlight 与应用包元数据补充位置和中文资料。打包时将插件 ZIP 放入技能的 assets 目录，并将插件摘要编译进辅助程序。请同时提交技能源码目录内的许可证、内置插件和辅助程序。

The setup helper stages the embedded ZIP, checks its SHA256, backs up replaced files, indexes locally and requests registration using Raycast CLI build events. These events depend on the local Raycast version. Verify zhapp, its in-list zhset shortcut, and zhup on a Mac. The command `/bin/zsh -f scripts/zhup.sh setup codex` in an extracted skill performs a real install and scan. For isolated tests use `npm test` instead. Keep the skill's bundled ZIP, LICENSE and helper in sync with the release.

## 服务与定时更新 · Providers and scheduling

`package.json` 定义识别服务、模型参数与更新配置。扩展内输入 zhset 打开原生设置。`src/preferences.ts` 读取原生偏好，仅保存时间和服务摘要。自动更新默认开启，后台识别默认关闭。

The scheduled command checks the clock every minute and only scans when due. Preferences default to Raycast AI and 10 minutes. Automatic indexing is on by default. Background recognition is opt-in. A provider change resets the discovery cutoff. The skill's refresh bridge uses Raycast's confirmation dialog and validates a per-request receipt. Use synthetic data and dummy keys in tests.

## 商店版 · Raycast Store

只在根目录的 `package.json` 和 `src/` 修改插件名称、命令、偏好与运行时代码。商店说明和更新记录位于 `store/`。运行 `npm run store:sync` 生成 `work/store/zh-app-finder/`，检查该目录的 Git 差异后再单独执行商店发布。同步不会提交审核，也不会改动商店截图。GitHub 和 Gitee 的 ZIP 与商店版共用运行时代码。

## 后台增量检查 · Incremental refresh

定时任务到期时，仍检查 Raycast 注册列表、常用目录、Spotlight 应用路径和各应用的 Info.plist 文件状态。第一次检查会建立文件标记，之后只对新增、移动、标记变化或上次解析失败的应用调用 plutil。普通列表扫描不会提前更新标记。应用清单与标记均未变化时跳过索引写入，已启用的后台识别仍会检查到期的重试任务。手动 ⌘ R 或 zhup 会完整读取应用资料，可用于仅本地化资源变化的情况。自定义映射独立保存。

## 维护镜像 · Mirroring

发布新版本前，按需更新 package.json 和锁文件中的版本号，重新运行打包命令，检查差异并提交源码、文档、ZIP 与校验值。两个远端均以 main 为主分支。以下推送命令供已配置 origin 和 gitee 且有写权限的维护者使用。

Update the package and lockfile versions when releasing. Rebuild, review and commit source, documentation, ZIP and checksum together. Both remotes share release tags. The Gitee main branch gets a separate homepage commit.

在 GitHub 主线编辑 [GitHub 首页](README.md) 和 [Gitee 首页](README.gitee.md)。英文版共用。Gitee 首页的 INSTALL.gitee.md 和下载包均固定到发布标签。日常同步先运行 `git push origin main`，再运行 `sh scripts/publish-gitee.sh`。脚本只替换 Gitee 分支上的 README.md，保留历史，不修改工作区。若 Gitee 有独立修改，先核对并合入主线。

```sh
version="v$(node -p "require('./package.json').version")"
git tag -a "$version" -m "$version"
git push origin main "refs/tags/$version"
git push gitee "refs/tags/$version"
sh scripts/publish-gitee.sh
```

请勿提交应用清单、本地日志、模型密钥或 Raycast 数据目录。Keep local app inventories, logs, keys and Raycast support files out of Git.

## 依赖自检 · Bootstrap checks

`integrations/codex/zhup/scripts/zhup.sh` 由 macOS 自带的 zsh 执行。完整安装按需下载依赖，普通刷新不触发下载。更新依赖版本时请重新核对 [Node.js SHA256](https://nodejs.org/dist/v24.24.0/SHASUMS256.txt) 和 [Raycast 发布包校验值](https://github.com/Homebrew/homebrew-cask/blob/HEAD/Casks/r/raycast.rb)，同时验证签名。请用隔离目录测试，避免替换正在使用的应用。

Full setup uses macOS zsh to bootstrap missing prerequisites. Refresh never installs dependencies. Check both CPU architectures when updating pinned versions and test signatures in an isolated directory. Test a fresh setup, an upgrade and repeat runs. Confirm that typing zhset in zhapp opens native preferences and background recognition defaults to off. Keep simulated requests separate from real app metadata.
