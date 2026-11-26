# Comment Remix

Comment Remix 是一个短小、零依赖的 Chrome 扩展。它会在可见的 TikTok 评论旁添加 **Remix** 按钮，并把视频链接和观众需求预填到创作工具中。

![Comment Remix 桌面演示](docs/screenshots/demo-1440.png)

## 安装

1. Clone 或下载本仓库。
2. 在 Chrome 打开 `chrome://extensions`。
3. 开启「开发者模式」。
4. 点击「加载已解压的扩展程序」，选择 `extension/` 目录。
5. 打开 TikTok 视频和评论区，点击评论旁的 **Remix**。

项目不需要构建，也没有运行时依赖。

## 更换创作工具

打开扩展的「详细信息」→「扩展程序选项」，修改 **Target URL**。默认地址是 `https://kopi.video/studio`。目标地址原有查询参数会保留，生成的提示词写入 `prompt` 参数。

提示词模板也可以编辑，占位符为 `{videoUrl}` 和 `{comment}`。点击 **Restore defaults** 可恢复两项默认值。

## 离线演示

演示页只使用原创的占位图形、名字和文案。在仓库根目录运行任一命令：

```sh
npx http-server demo
```

或：

```sh
python3 -m http.server 8000 --directory demo
```

启用扩展后打开本地地址。点击 **Load more**，可验证动态新增的评论会出现一个 Remix 按钮，旧评论不会重复注入。

<img src="docs/screenshots/demo-375.png" width="375" alt="Comment Remix 窄屏演示">

## 新增平台适配

1. 在 `extension/platforms/` 新增一个文件。
2. 向 `globalThis.RemixPlatforms` 注册适配器，实现 `matches(location)`、`findComments(root)`、`getVideoUrl(commentNode)`、`mountButton(commentNode, button)` 四个方法。
3. 在 `extension/manifest.json` 中把适配文件放在 `content.js` 前，并加入平台 URL 匹配规则。

选择器优先使用语义属性或测试属性，并只添加必要的兜底。`findComments` 返回 `{ node, text }`。共享注入脚本负责动态扫描、防重复、设置读取、提示词和点击行为。

## 隐私

扩展只在生成提示词时读取当前页面已经可见的评论文字。它不采集、存储或上传评论，没有后端、统计和 API 请求，也不包含密钥。点击 Remix 会打开你配置的目标网站；该网站适用其自身隐私政策。

## 免责声明

本项目仅用于学习内容结构与原创再创作，不下载视频，也不应用于复制或搬运他人作品。TikTok 是第三方网站，其 DOM 结构可能变化。

## 开发

运行零依赖单元测试：

```sh
node --test extension/lib/
```

选择器调研和局限见 [`docs/research.md`](docs/research.md)。

## 许可证

[MIT](LICENSE) © Yeadon8888
