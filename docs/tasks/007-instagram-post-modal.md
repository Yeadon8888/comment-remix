# 任务书 007：Instagram 帖子弹窗布局 + 排除“来自 Facebook 的评论”提示

分支：`fix/instagram-post-modal` · 负责人：Codex · 审核：Claude
**前置**：读 `extension/platforms/instagram.js`、`tests/instagram-fixture.test.js`、新 fixture `tests/fixtures/instagram-post-modal-2026-11-28.html`（头注释写了结构）。

## 背景

2026-11-28 Claude 实页发现：从话题页点开的帖子弹窗（`/p/<code>/`）里，16 条评论识别 0 条。原因：这种布局正文 `span[dir=auto]` 在时间行**之前**，现在的实现只取 time 之后的正文。另一个页面把“这条 Reels 有来自 Facebook 的1285条评论。”识别成了评论。

## 要做

1. 正文不再要求在 time 之后：取评论节点里不在 `a`、`button`、`[role=button]`、`h3`（用户名）里的 `span[dir=auto]`，优先 time 之后的，没有再取之前的。现有 Reels 面板 fixture 测试必须继续通过。
2. 排除“来自 Facebook 的…条评论” / “… comments from Facebook” 这类提示。
3. 新 fixture 测试：识别 2 条，正文 `https://gofund.me/8bb89956b`、`This can’t be ai🤖`，视频地址 `https://www.instagram.com/reel/DTTZnrcjaKJ/`，提示那条不识别；按钮挂在“回复”所在行。
4. 版本 0.3.2 → 0.3.3。

## 允许 / 禁止

允许：`extension/platforms/instagram.js`、`tests/**`、`extension/manifest.json`（只改版本号）。禁止：其他文件。

## 验收 / 交付

- `node --test extension/lib/ tests/*.test.js` 全绿
- 自己 commit，`git push -u origin fix/instagram-post-modal`，`gh pr create --base main`，PR 正文中文；**不要合并，不要 push main**
