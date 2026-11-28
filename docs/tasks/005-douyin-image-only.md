# 任务书 005：抖音纯图片评论也要能 Remix

分支：`fix/douyin-image-only` · 负责人：Codex · 审核：Claude
**前置**：读 `extension/platforms/{shared,douyin}.js`、`extension/content.js`、`extension/lib/prompt.js`、`tests/instagram-fixture.test.js`（零依赖 fixture 测试写法）。

## 背景

2026-11-28 Claude 在真实抖音视频详情页（`/video/<id>`，已登录）验收：评论项 `[data-e2e="comment-item"]` 都有 `.comment-item-info-wrap`，正文是它的下一个兄弟节点，识别正常，评论配图也能取到（`biz_tag=aweme_comment` 的 douyinpic 图）。
**问题**：只发图片不写字的评论（14 条里有 3 条），`.comment-item-info-wrap` 的下一个兄弟节点文字为空，`findComments` 直接丢掉了。而“晒自家宠物照片”的评论恰恰最适合 Remix（主体替换）。

## 要做

1. `douyin.js`：评论正文为空但 `getCommentImage` 能取到图时，仍返回这条评论，`text` 用空字符串。
2. 提示词：`{comment}` 为空时，Remix 模板不要出现空引号 `Viewer comment: ""`；改为 `Viewer comment: (photo only)` 一类的英文占位（在 `lib/prompt.js` 统一处理，所有平台共用）。Remake 同理。
3. 其他平台若也出现“只有图”的评论，同一套空文本处理能生效（不要求本任务改其他适配器）。
4. 测试：抖音 fixture（自己按上面结构写一个最小 HTML：一条有字无图、一条有字有图、一条无字有图、一条无字无图），断言识别出前三条，第四条不识别；提示词空评论测试。
5. 版本号 0.3.1 → 0.3.2。

## 允许 / 禁止

允许：`extension/platforms/douyin.js`、`extension/lib/prompt.js`、`tests/**`、`extension/manifest.json`（只改版本号）、README 中英相关一句。
禁止：改其他平台适配器（Facebook 另有任务并行在改）、引入依赖/后端、扩大权限。

## 验收

- [ ] `node --test extension/lib/ tests/` 全绿
- [ ] 真实抖音页面由 Claude 合并前验收

## 交付

- 自己 commit，`git push -u origin fix/douyin-image-only`，`gh pr create --base main`
- PR 正文中文：改了什么、自测命令和结果、已知问题
- **不要合并，不要 push main**
