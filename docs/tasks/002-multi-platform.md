# 任务书 002：适配多平台（抖音优先）+ 任意网页兜底

分支：继续用 `feat/remix-button`，在 PR #1 上追加提交 · 负责人：Codex · 审核：Claude
**前置**：PR #1（任务书 001）已完成。先 `git fetch origin && git merge origin/main`，把本任务书合进分支。

## 目标

不只 TikTok：在各个短视频 / 社媒平台刷到视频、看评论时，评论旁边都有 Remix 按钮。TikTok 和**抖音**是演示主力，必须做扎实；其他平台尽力适配，标注实验性。再加一个不依赖页面结构的兜底，保证在任何网站都能用。

## 要做

1. **抖音适配器** `extension/platforms/douyin.js`（`https://www.douyin.com/*`）：覆盖单视频页、推荐信息流、精选 / 搜索里打开的视频弹层的评论区。视频链接规范化为 `https://www.douyin.com/video/<id>`，取不到退回 `location.href`。优先用 `data-e2e` 等稳定属性。
2. **其他平台适配器（实验性）**，每个一个文件，接口与 `tiktok.js` 一致：
   - YouTube（`www.youtube.com`，普通视频和 Shorts 的评论）
   - Instagram（`www.instagram.com`，Reels / 帖子评论）
   - Facebook（`www.facebook.com`，视频 / Reels 评论）
   - 小红书（`www.xiaohongshu.com`，笔记评论）
   - B 站（`www.bilibili.com`，视频评论，注意其评论区在 Shadow DOM 里）
   各平台评论区结构不同、经常改版、很多需要登录，做到「能命中时可用，命中不了不报错、不影响页面」即可。
3. **任意网页兜底：右键菜单**。在任何网页选中一段文字（比如一条评论）→ 右键 → `Remix with this comment`，用选中文字当评论、当前页 URL 当视频链接，走同样的跳转逻辑。需要加 `contextMenus` 权限和一个 MV3 service worker。这样未适配或改版的平台也能用。
4. **manifest**：content script 的 `matches` 加上以上域名；权限只新增 `contextMenus`，不要 `<all_urls>` 的主机权限（右键菜单不需要）。
5. **设置页**：增加「启用的平台」开关列表（默认全开），存 `chrome.storage.sync`。
6. **离线演示页**：加一个抖音风格（中文评论）的演示视图或第二个演示页，评论文字用中文，验证中文评论拼进提示词正常编码。仍然不得使用任何真实平台内容。
7. **提示词**：模板不变；评论是中文时原样带入，不翻译。
8. **README / README.zh-CN**：支持平台表（平台、状态：稳定 / 实验性、已验证日期），右键兜底用法，新增平台的步骤。
9. **docs/research.md**：补上各平台参考过的开源项目和所用选择器依据。

## 允许 / 禁止

同任务书 001。另外：不绕过登录、验证码、风控；不在任何平台批量抓取。

## 验收

- [ ] 加载扩展无报错；未启用 / 未命中的平台不报错
- [ ] 离线演示页（TikTok 风格和抖音风格）上按钮可用，中文评论正确编码
- [ ] 任意网页选中文字右键 `Remix with this comment` 能打开正确的跳转地址
- [ ] 设置页平台开关生效
- [ ] `node --test` 全绿，Playwright 覆盖演示页和右键菜单逻辑（右键菜单若 Playwright 难以直接触发，测其处理函数即可，并说明）
- [ ] 真实页面：抖音、TikTok 尽量在不登录的公开页面验证选择器；其他平台能验就验，不能验如实写明
- [ ] PR #1 正文更新：平台支持表和各平台验证情况

## 交付

在 `feat/remix-button` 上追加 commit 并 push，更新 PR #1 正文。截图提交进 PR。**不要合并，不要 push main。**
