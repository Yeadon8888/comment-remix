# 任务书 004：Instagram 适配器按真实页面重写 + 评论配图

分支：`fix/instagram-real-dom` · 负责人：Codex · 审核：Claude
**前置**：读 `docs/tasks/002-multi-platform.md`、`003-swap-default.md`、`extension/platforms/{shared,instagram,tiktok}.js`、`tests/remix.spec.js`。

## 背景

2026-11-28 Claude 在已登录的真实 Instagram（`/reels/<code>/` 打开评论面板，中文界面）上跑了现有 `instagram.js`：页面有 15 条带时间的评论、45 个“回复”按钮，`findComments` 返回 **0**。原因：评论已经不是 `<li>`，现有实现靠 `time.closest("li")`。真实结构存在 `tests/fixtures/instagram-reels-2026-11-28.html`（已去掉混淆 class）。

真实结构要点：
- 一条评论 = 同时包含 `time[datetime]` 和一个文字为“回复 / Reply”的 `[role=button]` 的**最小**祖先 `div`（从 time 往上约 7 层）。不要依赖 class。
- 用户名在第一个 `a[href="/<user>/"]` 里；评论正文是用户名/时间那一行**之后**的 `span[dir=auto]`（不在 `a`、不在 `[role=button]` 里）。不要把“3次赞”“查看翻译”当正文。
- 时间链接 `a[href^="/p/<code>/c/<commentId>/"]`：视频地址取 `https://www.instagram.com/reel/<code>/`（从这条评论自己的链接取 code，不要取页面上第一个 Reel；`/reels/` 是信息流，同一页有多条 Reel）。没有该链接时再退回 `location.href` 里的 `/reel(s)?/<code>/` 或 `/p/<code>/`。
- 按钮挂在“回复”按钮所在那一行。
- 头像 img 的 alt 形如 `xxx的头像` / `xxx's profile picture`：`shared.js` 的 `commentImage` 排除规则里加上这两种。

## 要做

1. 重写 `extension/platforms/instagram.js` 的 `findComments` / `getVideoUrl` / `mountButton`，中英文界面都能用（回复 / Reply，赞 / like(s)）。
2. 新增 `getCommentImage`：评论里的配图（Instagram 允许 GIF / 照片评论），排除头像、表情、<120px；取不到返回 null。
3. 子评论（展开的回复）也能识别，但不要把同一条识别两次。
4. 单测：用 fixture 断言识别出 3 条、正文分别是 `So cute🥹`、`Awww, so cute 😍🥹`、`So cute😍`，视频地址都是 `https://www.instagram.com/reel/Df3SDcHIGiA/`，按钮挂在回复行；头像不会被当成评论图。
5. README（中英）平台表：Instagram 改为“真实页面已验证 2026-11-28（Reels 评论面板）”的**待 Claude 实页验收**表述由 Claude 合并后改，你只更新选择器说明。
6. 版本号 0.3.0 → 0.3.1。

## 允许 / 禁止

允许：`extension/platforms/instagram.js`、`extension/platforms/shared.js`（只加头像排除规则）、`tests/**`、`README*`、`extension/manifest.json`（只改版本号）。
禁止：改其他平台适配器、引入后端/依赖、扩大权限、任何密钥。

## 验收

- [ ] `node --test extension/lib/` 全绿；新增一个零依赖 fixture 测试（可用 node 内置模块 + 轻量 DOM 解析，或放进现有 Playwright 测试加载 fixture 页面），在 PR 写明怎么跑
- [ ] 不需要访问真实 Instagram（需要登录，沙箱做不了）；Claude 合并前会在真实页面验收

## 交付

- 自己 commit，`git push -u origin fix/instagram-real-dom`，`gh pr create --base main`
- PR 正文中文：改了什么、自测命令和结果、已知问题
- **不要合并，不要 push main**
