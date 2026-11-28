# Comment Remix

Comment Remix 是一个短小、零依赖的 Chrome 扩展。它能把可见的社媒评论变成「替换视频主体」或「沿用爆款结构重新创作」两种任务。

![Comment Remix 桌面演示](docs/screenshots/demo-1440.png)

## 安装

1. Clone 或下载本仓库。
2. 在 Chrome 打开 `chrome://extensions`。
3. 开启「开发者模式」。
4. 点击「加载已解压的扩展程序」，选择 `extension/` 目录。
5. 打开支持平台的视频和评论区，点击评论旁的 **Remix** 或 **Remake**。

项目不需要构建，也没有运行时依赖。

## Remix 与 Remake

| 模式 | 作用 |
| --- | --- |
| **Remix** | 按评论要求替换视频主角，同时保持动作、机位、背景和时序不变。TikTok、抖音、Instagram、Facebook 评论有合适配图时，会把图片作为替换角色参考。 |
| **Remake** | 保留原视频的钩子、节奏和关键节点，按评论要求制作新内容。这个较小的第二按钮可在设置页关闭。 |

## 平台支持

| 平台 | 状态 | 验证情况 |
| --- | --- | --- |
| TikTok | 稳定 | 真实页面：2026-11-28（评论配图选择器实页核对） |
| 抖音 | 稳定 | 真实页面：2026-11-28（视频详情页 13/14 条，含纯图片评论与懒加载配图；仅特效贴纸评论不识别） |
| YouTube 视频 / Shorts | 稳定 | 真实页面：2026-11-28（视频页评论，YouTube 评论不支持配图） |
| Instagram 帖子 / Reels | 稳定 | 真实页面：2026-11-28（Reels 评论面板 15/15、帖子弹窗 15/15） |
| Facebook 视频 / Reels | 稳定 | 真实页面：2026-11-28（Reels 评论侧栏，表情评论正确，贴纸评论跳过） |
| 小红书笔记 | 实验性 | 选择器调研：2026-11-27 |
| B 站视频 | 实验性 | Shadow DOM 选择器调研：2026-11-27 |

平台 DOM 随时可能变化，所有适配均为尽力而为。实验性适配器未命中时会静默跳过，不影响原页面。

## 在任意网页使用

在任意普通网页选中一段评论或需求，右键选择 **Remix with this comment** 或 **Remake with this comment**。扩展会把选中文字作为评论、当前页面地址作为视频链接。这个兜底能力不需要宽泛的 `<all_urls>` 主机权限。

## 更换创作工具

打开扩展的「详细信息」→「扩展程序选项」，修改 **Target URL**。默认地址是 `https://kopi.video/studio`。目标地址原有查询参数会保留，生成的提示词写入 `prompt` 参数。

两套提示词模板都可以编辑，占位符为 `{videoUrl}` 和 `{comment}`；设置页还能关闭 Remake，并单独启用或停用各平台。0.3 以前保存的自定义单模板会自动保留为 Remix 模板。点击 **Restore defaults** 会恢复全部默认值并启用所有平台。

Kopi 专用参数只会在默认 Kopi 目标地址下添加。若自定义目标也实现了相同协议，可勾选 **Target supports Kopi parameters**：

```text
Remix: ?prompt=<文本>&template=character-swap&image=<评论图片URL，可选>&source=extension
Remake: ?prompt=<文本>&source=extension
```

其他自定义目标只会收到 `prompt`，不会混入不支持的参数。

## 离线演示

演示页只使用原创的占位图形、名字和文案。在仓库根目录运行任一命令：

```sh
npx http-server demo
```

或：

```sh
python3 -m http.server 8000 --directory demo
```

启用扩展后打开本地地址。根路径是 TikTok 风格演示，`/douyin.html` 是带中文评论和原创小猫占位配图的抖音风格演示。在 TikTok 视图点击 **Load more**，可验证动态新增的评论会出现两种操作，旧评论不会重复注入。

![Comment Remix 抖音演示](docs/screenshots/douyin-1440.png)

<img src="docs/screenshots/demo-375.png" width="375" alt="Comment Remix 窄屏演示">

## 新增平台适配

1. 在 `extension/platforms/` 新增一个文件。
2. 注册带唯一 `id` 的适配器，实现 `matches(location)`、`findComments(root)`、`getVideoUrl(commentNode)`、`mountButton(commentNode, button)` 四个方法。
3. 在 `extension/lib/settings.js` 加入平台，在 `content.js` 前加载适配文件，并在 `extension/manifest.json` 加入精确 URL 匹配规则。

选择器优先使用语义属性或测试属性，并只添加必要的兜底。`findComments` 返回 `{ node, text }`。例如 Instagram 适配器以 `time[datetime]` 为锚点，向上寻找同时包含 Reply 操作的最小 `div`，再从语义化的 `span[dir="auto"]` 读取正文，不依赖混淆 class；每条评论自身的永久链接用于在多 Reel 信息流里定位正确视频。Facebook Reels 将每个 `role="article"` 视为一条评论，只读取其自身的 `div[dir="auto"]` 正文（包括 emoji 图片的 alt 文本），处理父评论时会忽略嵌套回复和预览卡片图片。共享注入脚本负责动态扫描、防重复、设置读取、提示词和点击行为。

## 隐私

扩展只在生成提示词时读取当前页面已经可见的评论文字和符合条件的评论配图，或你明确为右键兜底选中的文字。它不采集、存储或上传评论，没有后端、统计和 API 请求，也不包含密钥。点击操作按钮会打开你配置的目标网站；该网站适用其自身隐私政策。

## 免责声明

本项目仅用于学习内容结构与原创再创作，不下载视频，也不应用于复制或搬运他人作品。所有支持平台均为第三方网站，其 DOM 结构可能变化。

## 开发

运行零依赖单元测试：

```sh
node --test extension/lib/
```

选择器调研和局限见 [`docs/research.md`](docs/research.md)。

## 许可证

[MIT](LICENSE) © Yeadon8888
