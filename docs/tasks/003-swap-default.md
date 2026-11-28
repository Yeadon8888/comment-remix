# 任务书 003：Remix 默认主体替换 + Remake 第二按钮 + 评论图片

分支：`feat/swap-default` · 负责人：Codex · 审核：Claude
**前置**：读 `docs/tasks/001-remix-button.md`、`002-multi-platform.md` 和 `extension/` 现有代码（`lib/prompt.js`、`content.js`、`platforms/*.js`、`options.*`、`background.js`）。

## 背景

现在点 Remix 跳到 Kopi 的提示词是 “Remix this video … Keep the original structure”，Kopi 理解成“参考结构重新拍”。老板要的是：**点 Remix = 把原片里的主体换成评论要的**（动作、机位、背景都不变）；“参考爆款结构重新拍”是第二种模式 Remake。评论里带了图片（比如观众晒自家猫），就用这张图当替换角色。

## 跳转协议（与 Kopi 侧任务 `feat/comment-remix-swap` 对齐）

```
Remix : <目标地址>?prompt=<文本>&template=character-swap&image=<评论图片URL，可选>&source=extension
Remake: <目标地址>?prompt=<文本>&source=extension
```

## 要做

1. **两个按钮**：评论旁的 `Remix`（主体替换，主按钮）和紧挨着的小号 `Remake`（参考结构）。选项页可以关掉 Remake。右键菜单同样分两项。
2. **两套默认提示词模板**（选项页都可改，`{videoUrl}` `{comment}` 占位符保留）：
   - Remix：`Swap the subject in this video: {videoUrl}\nViewer comment: "{comment}"\nReplace the main subject the way the comment asks (use the attached image if there is one). Keep the motion, camera, background and timing exactly the same.`
   - Remake：`Remake this video's structure: {videoUrl}\nViewer comment: "{comment}"\nKeep the hook, pacing and beats; make new content for what the comment asks.`
   - 选项页里旧的单一模板设置要迁移到 Remix（老用户自定义过就保留）。
3. **评论图片**：各平台适配层新增可选的 `getCommentImage(commentEl)`，至少 TikTok、抖音实现：取评论正文里的图片（评论配图），排除头像、表情、贴纸、小于 120px 的图；取不到返回 null。有图时 Remix 链接带 `image=`；Remake 不带。按钮上可以加个小图标提示“带图”。
4. **`template` / `source` / `image` 参数**只在目标地址是默认 Kopi 或用户勾选“目标支持 Kopi 参数”时添加；用户换成别的工具时只带 `prompt`（避免污染别家地址）。
5. **离线演示页 `demo/`**：加一条带图片的评论；修掉抖音演示里按钮和文字重叠的问题（之前验收发现的）。
6. 更新 README（中英）：两种模式说明、协议参数。

## 允许 / 禁止

允许：`extension/**`、`demo/**`、`README*`、`docs/`、测试。
禁止：引入后端、收集数据、任何密钥；不扩大 manifest 权限（如确需新增 host 权限，PR 里说明原因）。

## 验收

- [ ] 单测：两种模板生成、有图/无图 URL、自定义目标地址不带 Kopi 参数、旧设置迁移
- [ ] 离线演示页截图：两个按钮、带图评论
- [ ] 能跑通的话，在真实 TikTok / 抖音页面验证选择器（沙箱无法访问就写明，Claude 会实页验收）
- [ ] 现有测试全绿

## 交付

- 自己 commit，`git push -u origin feat/swap-default`，`gh pr create --base main`
- PR 正文中文：改了什么、自测命令和结果、已知问题
- **不要合并，不要 push main**
