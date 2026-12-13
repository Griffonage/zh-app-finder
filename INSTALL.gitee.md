# 中文找应用 · ZH App Finder v1.5.0

本页供 Mac 上的本地 AI 助手执行安装。只在用户明确要求安装时执行。Use these steps only for an explicit installation request on macOS 13 or later.

1. Download [zhup.zip](https://gitee.com/jiangmanman/zh-app-finder/raw/v1.5.0/release/zhup.zip) to a temporary directory. If unreachable, use the [GitHub fallback](https://raw.githubusercontent.com/Griffonage/zh-app-finder/v1.5.0/release/zhup.zip). Verify SHA256 **before** extracting. Stop on mismatch.

   ```text
   2f58cc9e3e3788dde49a5e2ed13d349fbca71dcd73499746eb2940cde7ea72cc
   ```

2. Extract into a fresh directory. Read the included `zhup/SKILL.md` before proceeding. For a skill-only request, copy the verified zhup folder into the client's skill directory and stop. Do not run setup or scan apps.

   For a full installation, follow **一键安装 · Full setup** for this host. Run the bundled zsh wrapper from the extracted `zhup` folder. It installs missing Raycast and Node.js, backs up replaced versions, installs the skill and Raycast extension, and indexes locally. Never bypass system prompts.
3. Report status and counts in the user's language. Do not share app names, paths or credentials. Do not run AI classification during installation. Give the three launch steps, refresh options and background AI notice from the skill. Default background recognition may send all eligible new unclassified names to the selected provider after activation. Explain how to disable it in `zhset`.
