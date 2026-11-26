# 任务书 001：评论旁的 Remix 按钮（Chrome 插件 MVP）

分支：`feat/remix-button` · 负责人：Codex · 审核：Claude
**前置**：仓库里只有 `README.md` 和本任务书，是从零开始的新仓库。`git pull` 后确认本文件存在即可开工。

## 背景与目标

这是 11-29 澳门 WaytoAGI 分享《评论区就是剧本：刷到爆款，一键改成你的版本》的现场演示和开源项目。观众会 clone 下来自己装、自己改，所以**简单、能直接加载、好读好改**比功能多更重要。

做完之后：在 TikTok 网页版刷视频、打开评论区，每条评论旁边多一个小的 **Remix** 按钮。点一下，新标签页打开生成工具，并把「视频链接 + 这条评论的需求」预填好。默认工具是 `https://kopi.video/studio`，设置页可以改成任何别的地址。

## 要做

0. **先找现成的（硬规则）**：动手前在 GitHub / npm 搜一下有没有「给 TikTok / YouTube 评论区注入按钮」的开源 MV3 插件或选择器参考（例如关键词 `tiktok comment extension`、`tiktok data-e2e comment`）。把找了哪些、借鉴了什么、为什么不直接用，写进 `docs/research.md`。能复用的选择器思路直接参考（注意许可证）。
1. **Chrome MV3 插件，无构建步骤**：纯 JS + HTML + CSS，`chrome://extensions` →「加载已解压的扩展程序」选 `extension/` 目录即可用。不引入打包器和运行时依赖。
   - `extension/manifest.json`：MV3，`permissions` 只要 `storage`；content script 匹配 `https://www.tiktok.com/*`，以及本地演示页 `http://localhost/*`、`http://127.0.0.1/*`。
2. **平台适配层**：`extension/platforms/` 下每个平台一个文件，接口统一：
   - `matches(location)`：判断当前页面是不是这个平台；
   - `findComments(root)`：返回评论节点和评论文字；
   - `getVideoUrl(commentNode)`：拿到评论对应视频的规范链接（单视频页取当前 URL；信息流 / 弹层要找到当前视频的链接，取不到就退回 `location.href`）；
   - `mountButton(commentNode, button)`：把按钮挂到评论旁边（点赞 / 回复那一行最好）。
   - 先实现 `tiktok.js`（优先用 `data-e2e` 一类相对稳定的属性，再加兜底选择器）。其他平台只在 README 里写「如何新增一个适配文件」，不实现。
3. **注入逻辑**：`MutationObserver` 监听评论区动态加载和翻页，已加过按钮的评论不重复加；不影响页面原有点击（`stopPropagation`，不触发 TikTok 自己的跳转）。
4. **跳转地址**：生成 `<目标地址>?prompt=<编码后的提示词>`。提示词模板（英文，总长 ≤ 1000 字符，超出就截断评论文字并加 `…`）：
   ```
   Remix this video: <视频链接>
   Viewer request from the comments: "<评论文字>"
   Keep the original structure (hook, pacing, beats) and change only what the request asks for.
   ```
   目标地址默认 `https://kopi.video/studio`。拼 URL 用 `URL` / `URLSearchParams`，目标地址自带的查询参数要保留。**不要**加 `from` 参数（Kopi 的 `from` 只接受语言值）。
5. **设置页** `extension/options.html`：两项，存在 `chrome.storage.sync`：
   - Target URL（默认 Kopi，可恢复默认）；
   - Prompt template（可编辑，占位符 `{videoUrl}`、`{comment}`）。
   界面文案用英文，样式干净即可。
6. **按钮样式**：小号、圆角、和 TikTok 深浅色主题都看得清；文案 `Remix`，`title` 提示 `Remix this video based on this comment`。
7. **离线演示页** `demo/index.html`：一个仿「短视频 + 评论区」的本地静态页（自己写的占位内容和占位视频 / 图片，**不要**下载或内嵌任何真实 TikTok 视频、头像、用户名），DOM 结构让 tiktok 适配器也能识别（或给 demo 单独一个 `demo.js` 适配器）。用途：现场网络或 TikTok 改版时的兜底演示。用 `npx http-server demo` 或 `python3 -m http.server` 起服务，README 写清命令。
8. **纯函数测试**：提示词拼装、截断、URL 拼接（含目标地址自带参数）、模板占位符替换，放在 `extension/lib/` 里，用 Node 自带 `node --test` 测，不加测试框架依赖。
9. **README（英文）**：一句话介绍、GIF/截图位置、安装（加载已解压）、使用、改目标地址、新增平台适配、演示页、隐私说明（只读当前页面可见的评论文字，不收集、不上传、无后端、无密钥）、免责（仅用于学习结构与原创再创作，不用于下载或搬运他人视频）、License。另附 `README.zh-CN.md` 中文版。
10. **LICENSE**：MIT，版权人 `Yeadon8888`。

## 允许 / 禁止

允许：本仓库内所有文件。
禁止：引入运行时依赖或打包器；任何网络请求（插件只打开新标签页，不调用任何 API）；采集、存储、上传评论或用户数据；内嵌任何真实 TikTok 内容；写入任何密钥。

## 验收

- [ ] `chrome://extensions` 加载 `extension/` 无报错
- [ ] 离线演示页上每条评论旁出现 Remix 按钮，点击后新标签打开 `https://kopi.video/studio?prompt=...`，`prompt` 解码后符合模板
- [ ] 评论动态追加（演示页里留一个「Load more」按钮）后，新评论也有按钮，旧评论不重复
- [ ] 设置页改目标地址后生效；恢复默认可用
- [ ] `node --test` 全绿
- [ ] 真实 TikTok 网页版：能打开公开视频页时，尽量验证选择器能命中评论区；沙箱里打不开或需要登录就如实写明，并在 `docs/research.md` 记下所用选择器和依据，**不要**绕过登录或验证码
- [ ] README 中英文齐全，LICENSE 存在

## 自测

- `node --test extension/lib/`
- 用 Playwright（`npx playwright`，以 `--load-extension` 启动 Chromium，持久化上下文）打开本地演示页，点击 Remix，断言新标签 URL；截图存 `docs/screenshots/`（375px 宽和 1440px 宽各一张）并提交进 PR
- 无付费调用

## 交付

- 自己 `git add -A && git commit`，`git push -u origin feat/remix-button`，`gh pr create --base main`
- PR 正文（中文）：做了什么、找过哪些现成项目、自测命令和结果、截图、真实 TikTok 验证情况、已知问题（尤其选择器脆弱点）
- 截图、研究文档等产出物都必须提交进 PR
- **不要合并，不要 push main**
