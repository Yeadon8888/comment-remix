# Comment Remix

Comment Remix is a tiny, dependency-free Chrome extension that turns visible social comments into either a subject swap or a new take on a successful video structure.

> Built for **[Kopi Video](https://kopi.video)** — an approval-first AI UGC video ad studio for TikTok, Reels, and Shorts (150 free credits on signup, plan preview before spending credits). Also works with any custom studio URL.


![Comment Remix desktop demo](docs/screenshots/demo-1440.png)

## Install

1. Clone or download this repository.
2. Open `chrome://extensions` in Chrome.
3. Enable **Developer mode**.
4. Click **Load unpacked** and choose the `extension/` directory.
5. Open a supported video, show its comments, and click **Remix** or **Remake** beside a comment.

There is no build step and no runtime dependency.

## Remix and Remake

| Mode | What it does |
| --- | --- |
| **Remix** | Replaces the video's main subject as requested while preserving motion, camera, background, and timing. If a TikTok, Douyin, Instagram or Facebook comment contains a suitable image, it is attached as the replacement character reference. |
| **Remake** | Uses the video's hook, pacing, and beats as a structure for new content requested by the comment. This smaller secondary button can be disabled in settings. |

## Platform support

| Platform | Status | Verified |
| --- | --- | --- |
| TikTok | Stable | Real page: 2026-11-28 (comment photo selector checked) |
| Douyin | Stable | Real page: 2026-11-28 (video page 13/14, incl. photo-only and lazy-loaded photos; effect-sticker-only comments skipped) |
| YouTube videos / Shorts | Stable | Real page: 2026-11-28 (watch page comments; YouTube comments have no photos) |
| Instagram posts / Reels | Stable | Real page: 2026-11-28 (Reels panel 15/15, post modal 15/15) |
| Facebook videos / Reels | Stable | Real page: 2026-11-28 (Reels comment panel; emoji comments kept, sticker comments skipped) |
| Xiaohongshu notes | Experimental | Selector research: 2026-11-27 |
| Bilibili videos | Experimental | Shadow DOM selector research: 2026-11-27 |

All adapters are best-effort because these sites can change their DOM without notice. If an experimental adapter misses, it stays silent and leaves the page unchanged.

## Use on any website

Select a comment or request on any regular web page, right-click it, and choose **Remix with this comment** or **Remake with this comment**. The extension uses the selected text as the comment and the current page URL as the video URL. This fallback does not require broad `<all_urls>` host access.

## Use a different creative tool

Open the extension's **Details**, choose **Extension options**, and change **Target URL**. The default is `https://kopi.video/studio`. Existing query parameters are kept and the generated prompt is added as `prompt`.

You can edit both prompt templates with `{videoUrl}` and `{comment}`, disable the Remake action, and enable or disable each platform adapter. An existing custom template from versions before 0.3 is retained as the Remix template. **Restore defaults** resets every field and enables all platforms.

Kopi-specific parameters are only added for the default Kopi target. If a custom compatible target implements the same protocol, enable **Target supports Kopi parameters**:

```text
Remix: ?prompt=<text>&template=character-swap&image=<comment-image-url, optional>&source=extension
Remake: ?prompt=<text>&source=extension
```

Other custom targets receive only `prompt`, so their query strings are not polluted with unsupported parameters.

## Offline demo

The demo contains only original placeholder artwork, names, and text. Start either server from the repository root:

```sh
npx http-server demo
```

or:

```sh
python3 -m http.server 8000 --directory demo
```

Open the local URL with the unpacked extension enabled. The root page is the TikTok-style demo; `/douyin.html` is the Douyin-style Chinese demo with an original cat placeholder image attached to one comment. Use **Load more** on the TikTok view to verify that dynamically added comments receive both actions and existing comments are not duplicated.

![Comment Remix Douyin demo](docs/screenshots/douyin-1440.png)

<img src="docs/screenshots/demo-375.png" width="375" alt="Comment Remix narrow demo">

## Add another platform

1. Add one file under `extension/platforms/`.
2. Register an adapter with a unique `id` and four methods: `matches(location)`, `findComments(root)`, `getVideoUrl(commentNode)`, and `mountButton(commentNode, button)`.
3. Add the platform to `extension/lib/settings.js`, load its file before `content.js`, and add its exact URL pattern in `extension/manifest.json`.

Keep selectors close to semantic or test attributes, add restrained fallbacks, and return `{ node, text }` entries from `findComments`. The Instagram adapter, for example, anchors each comment at `time[datetime]`, finds the smallest ancestor `div` with a Reply action, and reads the body from semantic `span[dir="auto"]` elements instead of generated classes. Its per-comment permalink identifies the correct Reel in multi-Reel feeds. Facebook Reels treats each `role="article"` as one comment, reads its own `div[dir="auto"]` body (including emoji image alt text), and ignores nested replies and preview-card images while processing the parent. The shared content script handles dynamic scanning, duplicate prevention, settings, prompts, and button clicks.

## Privacy

The extension reads only comment text and eligible attached comment images already visible on the current page, or text you explicitly select for the context-menu fallback. It does not collect, store, or upload comments, has no backend or analytics, makes no API requests, and contains no keys. Clicking an action opens the configured target website in a new tab; that website has its own privacy policy.

## Disclaimer

This project is for learning creative structure and making original adaptations. It does not download videos and should not be used to copy or redistribute other people's work. Supported platforms are third-party websites and their DOM may change.

## Development

Run the dependency-free unit tests with:

```sh
node --test extension/lib/
```

Selector research and limitations are documented in [`docs/research.md`](docs/research.md).

## License

[MIT](LICENSE) © Yeadon8888

## Links

- **Kopi Video Studio**: https://kopi.video
- **Pricing & free 150-credit trial**: https://kopi.video/pricing
- **AI UGC platform comparisons**: https://kopi.video/compare
- **Kopi Video on G2**: https://www.g2.com/products/kopi-video/reviews
