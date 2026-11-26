# Selector and prior-art research

Researched on 2026-11-27 before implementation. Search terms included `tiktok comment extension`, `tiktok data-e2e comment`, `YouTube comment inject button extension manifest v3`, and the same concepts on npm.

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

## npm search

`npm search "tiktok comment extension"` returned players, embed components, live-chat SDKs, and unrelated packages. None inject a per-comment action into TikTok's web UI, and adding a package would violate the no-runtime-dependency goal.

## Selectors used here

Comment text, in priority order:

1. `[data-e2e="comment-level-1"]`
2. `[data-e2e="comment-level-2"]`
3. `[data-e2e="comment-text"]`
4. A narrow `DivCommentContentWrapper` / `TUXText` class-fragment fallback

Comment wrappers prefer `data-e2e="comment-item"`, followed by TikTok comment-item wrapper/container class fragments. The mount point prefers `data-e2e="comment-action"` or `data-e2e="comment-sub-action"`, then comment-subcontent/action-container class fragments. Feed video lookup starts from `article[data-e2e="recommend-list-item-container"]`; video detail views recognize `browse-video` and `video-detail-container`.

The class-fragment fallbacks are intentionally last because generated class names are fragile. TikTok can change any unofficial DOM selector, so the offline demo uses the same `data-e2e` shape as a stable presentation fallback.

## Live-site verification

Playwright opened TikTok's public developer-documentation sample URL (`@scout2015/video/6718335390845095173`) in Chromium with the unpacked extension. The page caused the browser context to close before the comment DOM could be inspected, so selector hits and button injection could not be confirmed on the live site. No login, CAPTCHA, or other access control was bypassed, and the request was not repeatedly retried. The offline demo remains the deterministic acceptance path.
