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
- `src/agent.ts`、`scripts/agent-entry.ts` 和 `integrations/codex/zhup` 可选技能与本地助手程序 · Optional skill and local helper. Rebuild the bundled helper via `npm run package`. Test with synthetic data in a temporary HOME. Only the explicit AI phrases may expose app names.
- 发布前先更新 SKILL.md 的插件下载链接，打包后更新两个 README 的版本链接和技能包 SHA256。请用独立编写的通用词条，禁止从本机扫描结果生成词库。Update the plugin links in SKILL.md before packaging, then update both README version links and the skill SHA256 before tagging. Write generic catalog entries independently of local app scans.

可在 macOS 快捷指令中用「打开 URL」调用同一个刷新入口。Raycast 可能要求确认。

In Shortcuts, use Open URLs with this link. Raycast may ask for confirmation.

```text
raycast://extensions/griffonage/zh-app-finder/sync-apps
```

## 维护镜像 · Mirroring

发布新版本前，按需更新 package.json 和锁文件中的版本号，重新运行打包命令，检查差异并提交源码、文档、ZIP 与校验值。两个远端均以 main 为主分支。以下推送命令供已配置 origin 和 gitee 且有写权限的维护者使用。

Update the package and lockfile versions when releasing. Rebuild, review and commit source, documentation, ZIP and checksum together. Maintainers with write access to both remotes can publish the same commit with the following commands.

```sh
version="v$(node -p "require('./package.json').version")"
git tag -a "$version" -m "$version"
git push origin main "refs/tags/$version"
git push gitee main "refs/tags/$version"
```

请勿提交应用清单、本地日志、模型密钥或 Raycast 数据目录。Keep local app inventories, logs, keys and Raycast support files out of Git.
