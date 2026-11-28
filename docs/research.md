# Selector and prior-art research

Researched on 2026-11-27 before implementation. Search terms included `tiktok comment extension`, `tiktok data-e2e comment`, `YouTube comment inject button extension manifest v3`, and the same concepts on npm.

The multi-platform follow-up used additional searches for Douyin modal comments, YouTube and Meta comment injection, Xiaohongshu comment items, and Bilibili Shadow DOM renderers. Source repositories were inspected for both selectors and licenses. General ideas and public DOM names were used; no third-party code was copied.

## Projects reviewed

### [Expunged](https://github.com/eranbes/expunged)

- Manifest V3 extension with a `platforms/` registry and a TikTok implementation.
- Useful idea: isolate platform-specific DOM/navigation knowledge behind a small interface and prefer TikTok `data-e2e` attributes.
- Not used directly: it removes a user's activity rather than adding per-comment actions, uses a background orchestration flow, and the repository did not declare a detectable license at research time. No code was copied.

### [auto-interaction-tiktok](https://github.com/thoaitran2565/auto-interaction-tiktok)

- Its current content script searches audience comments with `span[data-e2e="comment-level-1"]`, then falls back to `[data-e2e="comment-text"]` and `comment-level-2`. It also uses feed containers such as `article[data-e2e="recommend-list-item-container"]` when locating the active video.
- Useful idea: start with `data-e2e` selectors, then keep a small class-name fallback for TikTok variants.
- Not used directly: it automates likes/comments and includes AI/API behavior outside this project's read-only, no-network scope. The repository did not declare a detectable license at research time. No code was copied.

### [YouTube GIF Comments](https://github.com/GermanAizek/youtube-gif-comments)

- Manifest V3 extension that injects a button near YouTube comment controls.
- Useful idea: scan existing nodes once, coalesce `MutationObserver` callbacks with `requestAnimationFrame`, mark/inspect already-mounted nodes, and call `preventDefault()` plus `stopPropagation()` on injected button clicks.
- Not used directly: it targets YouTube comment composition and calls an external GIF service; it is GPL-3.0 while this project is MIT. Only the general browser-DOM pattern was studied; no code was copied.

### [crawl-douyin](https://github.com/hycarbon-b/crawl-douyin)

- Its browser notes distinguish standalone video pages from modal video views, identify `[data-e2e="feed-active-video"]` for an active modal/feed video, and locate each comment through `[data-e2e="comment-item"]`.
- Used as evidence for the Douyin adapter's stable-first selectors and separate URL strategies for `/video/<id>`, `modal_id`, and feed links.
- The repository had no detectable license at research time and performs broader automation, so no source was copied.

### [Perspective Viewership Extension](https://github.com/conversationai/perspective-viewership-extension)

- Apache-2.0 project whose DOM notes document YouTube's `ytd-comment-renderer`, `#content-text`, nested replies, and dynamically loaded threads.
- Used as selector evidence only. Comment Remix mounts beside `#toolbar` / action controls and lets the shared observer handle later comments.

### [Piazza](https://github.com/Mic-Fundraiser/piazza)

- MIT MV3 extension for visible Facebook and Instagram comments. Its extractor treats Facebook `[role="article"]` elements as resilient semantic anchors.
- Its Instagram extractor avoids generated classes by anchoring each visible comment around `time[datetime]` and walking to the nearest list block with profile/comment context.
- Comment Remix adopts those semantic anchor ideas but does not collect, expand, persist, or call platform endpoints.

### [Xiaohongshu Comment Saver](https://github.com/yyst73Serendipity/xhs-comment-saver)

- Its content script searches class fragments such as `comment-item` / `CommentItem` and reads `comment-content` / `CommentContent`, then looks for nearby interaction/action groups.
- These are used as experimental fallbacks because Xiaohongshu exposes generated class names rather than a stable public DOM contract.
- The repository had no detectable license at research time; no code was copied.

### [BiliBili Comment Script](https://github.com/zsychina/BiliBili-Comment-Script) and [Bilibili AI Comment Filter](https://github.com/Mrgaols/bili-ai-comment-filter)

- Both document the open Shadow DOM chain: `bili-comments` → `bili-comment-thread-renderer` → `bili-comment-renderer`, with comment text under `#content` and actions under `bili-comment-action-buttons-renderer`.
- The filter project is MIT; the script repository had no detectable license. Comment Remix implements its own minimal open-shadow traversal and a restrained polling fallback because document-level mutation observers cannot see mutations inside existing shadow roots.

## npm search

`npm search "tiktok comment extension"` returned players, embed components, live-chat SDKs, and unrelated packages. None inject a per-comment action into TikTok's web UI, and adding a package would violate the no-runtime-dependency goal.

## Selectors used here

### TikTok

Comment text, in priority order:

1. `[data-e2e="comment-level-1"]`
2. `[data-e2e="comment-level-2"]`
3. `[data-e2e="comment-text"]`
4. A narrow `DivCommentContentWrapper` / `TUXText` class-fragment fallback

Comment wrappers prefer `data-e2e="comment-item"`, followed by TikTok comment-item wrapper/container class fragments. The mount point prefers `data-e2e="comment-action"` or `data-e2e="comment-sub-action"`, then comment-subcontent/action-container class fragments. Feed video lookup starts from `article[data-e2e="recommend-list-item-container"]`; video detail views recognize `browse-video` and `video-detail-container`.

The class-fragment fallbacks are intentionally last because generated class names are fragile. TikTok can change any unofficial DOM selector, so the offline demo uses the same `data-e2e` shape as a stable presentation fallback.

### Douyin

- Comment containers: `[data-e2e="comment-item"]`, then `CommentItem` / `comment-item` class fragments.
- Text: `[data-e2e="comment-text"]`, then narrow comment-text/content fragments.
- Active feed or modal video: `[data-e2e="feed-active-video"]`; IDs are read from `/video/<id>`, `modal_id`, `aweme_id`, or a nearby video link and normalized to `https://www.douyin.com/video/<id>`.

### Comment images

TikTok and Douyin first look for image elements under semantic or class-fragment comment-image / comment-photo containers, then inspect other images inside the same comment as a restrained fallback. Candidates are rejected when their own or ancestor metadata identifies an avatar, profile image, emoji, emoticon, or sticker, and both intrinsic/rendered dimensions must be at least 120 px. A missing match returns `null`; image parameters are never added to Remake links.

### Experimental platforms

- YouTube: `ytd-comment-renderer` / `ytm-comment-renderer`, `#content-text`, and `#toolbar` / `#action-buttons`.
- Instagram: `time[datetime]` inside comment list items, filtered to blocks with a visible Reply action; `span[dir="auto"]` supplies the body.
- Facebook: `[role="article"]` blocks with an owned Reply action; owned `[dir="auto"]` nodes supply candidate text.
- Xiaohongshu: comment-item and comment-content class fragments with actions/interactions fallbacks.
- Bilibili: recursively traverse open roots below `bili-comments`; read `bili-comment-renderer` / `bili-comment-reply-renderer`, including nested `bili-rich-text`, and mount inside the action component's root.

Every experimental adapter returns an empty list or falls back to the current URL when a selector misses. The shared content script catches adapter failures so a platform redesign cannot break the host page.

## Live-site verification

Playwright opened TikTok's public developer-documentation sample URL (`@scout2015/video/6718335390845095173`) in Chromium with the unpacked extension. The page caused the browser context to close before the comment DOM could be inspected, so selector hits and button injection could not be confirmed on the live site. No login, CAPTCHA, or other access control was bypassed, and the request was not repeatedly retried. The offline demo remains the deterministic acceptance path.

A read-only Playwright probe also opened a public Douyin URL (`/video/7604747187783732518`) once. The browser reached the requested URL but the page title and DOM were empty after eight seconds (`comment-item: 0`, `feed-active-video: 0`), so live selectors could not be confirmed. No login, CAPTCHA, risk-control prompt, or access restriction was bypassed. The Chinese offline demo verifies the adapter, canonical Douyin URL, and UTF-8 prompt encoding deterministically.

## 2026-11-27 真实页面验证（已登录 TikTok 的浏览器，注入插件代码实测）

- **TikTok 视频详情页**：8 条一级评论全部出现 Remix 按钮，挂在「回复」那一行；点击生成的跳转地址正确（视频链接 + 评论正文）。
  - 修复：兜底选择器 `TUXText` 会先命中用户名，改为按优先级逐个选择器查找，`data-e2e="comment-level-1"` 优先。
  - 修复：底部评论输入框也带 comment 相关的 `data-e2e`，现在跳过输入框。
- **抖音精选弹层（modal_id）**：10 条评论全部识别，视频链接规范为 `/video/<id>`。
  - 修复：抖音评论项有 `data-e2e="comment-item"`，但正文没有稳定属性，类名是哈希；改为取 `.comment-item-info-wrap` 的下一个兄弟节点做正文，按钮挂在「回复」所在的操作行。
  - 注意：未登录时抖音只显示少量评论并弹登录框，现场演示要先登录抖音。
- **Kopi**：`?prompt=` 里的 `+` 能正确还原成空格，换行保留。
