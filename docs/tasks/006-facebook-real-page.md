# 任务书 006：Facebook 适配器按真实页面修正 + 评论配图

分支：`fix/facebook-real-dom` · 负责人：Codex · 审核：Claude
**前置**：读 `extension/platforms/{shared,facebook,instagram}.js`、`tests/instagram-fixture.test.js`、fixture `tests/fixtures/facebook-reel-2026-11-28.html`（文件头注释写了真实结构要点）。

## 背景

2026-11-28 Claude 在真实 Facebook Reels（`/reel/<id>` 评论侧栏，已登录中文界面）跑现有 `facebook.js`：识别 6 条、视频地址正确（`https://www.facebook.com/reel/<id>/`）、按钮能挂到回复行。问题：
1. 正文取“最长的 `[dir=auto]`”，纯 emoji 评论（正文只有 `<img alt="❤️">`）被错认成标签 `作者留下了心情`。
2. 没有 `getCommentImage`。

## 要做

1. 正文取评论里的 `div[dir="auto"]`（不在 `a`、`[role=button]` 内）；拼文本时把 emoji `img[alt]` 的 alt 带上。排除 `作者留下了心情` / `Author reacted`、`作者` / `Author`、`查看原文…` / `See original`、`回复` 等界面标签。
2. 嵌套回复（展开后的子评论也是 `role=article`）各自识别、不重复。
3. 新增 `getCommentImage`：评论配图（照片 / GIF 评论，一般在正文后、链接到 `/photo` 或无链接的 scontent 图），排除头像、emoji（`emoji.php`、宽高 < 120）、徽章、**外链预览卡片**（在指向非 facebook 照片页的 `a` 里、带 `h2` 标题的那种）。
4. fixture 测试：识别 3 条，正文分别为 `Cung爱你，宝贝`、`❤️❤️`、以 `感谢大家一直以来对我的支持` 开头；视频地址都是 `https://www.facebook.com/reel/1899139757741055/`；三条都取不到评论配图（订阅卡片图不算）。再自己补一条带照片评论的 fixture 断言能取到。
5. README（中英）选择器说明一句。不改版本号（另一个并行任务在改版本号，避免冲突）。

## 允许 / 禁止

允许：`extension/platforms/facebook.js`、`tests/**`（不改已有 instagram 测试）、README 中英 Facebook 那一行或附近说明。
禁止：改其他平台、`lib/prompt.js`、`manifest.json`（任务 005 并行在改）、引入依赖、扩大权限。

## 验收

- [ ] `node --test extension/lib/ tests/` 全绿
- [ ] 真实页面由 Claude 合并前验收

## 交付

- 自己 commit，`git push -u origin fix/facebook-real-dom`，`gh pr create --base main`
- PR 正文中文：改了什么、自测命令和结果、已知问题
- **不要合并，不要 push main**
