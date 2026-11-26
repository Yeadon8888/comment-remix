# Comment Remix

Comment Remix is a tiny, dependency-free Chrome extension that adds a **Remix** button beside visible social comments and opens your creative tool with the page URL and viewer request already filled in.

![Comment Remix desktop demo](docs/screenshots/demo-1440.png)

## Install

1. Clone or download this repository.
2. Open `chrome://extensions` in Chrome.
3. Enable **Developer mode**.
4. Click **Load unpacked** and choose the `extension/` directory.
5. Open a supported video, show its comments, and click **Remix** beside a comment.

There is no build step and no runtime dependency.

## Platform support

| Platform | Status | Verified |
| --- | --- | --- |
| TikTok | Stable | Offline demo: 2026-11-27; live page blocked before DOM inspection |
| Douyin | Stable | Offline Chinese demo: 2026-11-27; live page returned an empty DOM |
| YouTube videos / Shorts | Experimental | Selector research: 2026-11-27 |
| Instagram posts / Reels | Experimental | Selector research: 2026-11-27 |
| Facebook videos / Reels | Experimental | Selector research: 2026-11-27 |
| Xiaohongshu notes | Experimental | Selector research: 2026-11-27 |
| Bilibili videos | Experimental | Shadow DOM selector research: 2026-11-27 |

All adapters are best-effort because these sites can change their DOM without notice. If an experimental adapter misses, it stays silent and leaves the page unchanged.

## Use on any website

Select a comment or request on any regular web page, right-click it, and choose **Remix with this comment**. The extension uses the selected text as the comment and the current page URL as the video URL. This fallback does not require broad `<all_urls>` host access.

## Use a different creative tool

Open the extension's **Details**, choose **Extension options**, and change **Target URL**. The default is `https://kopi.video/studio`. Existing query parameters are kept and the generated prompt is added as `prompt`.

You can also edit the prompt template with `{videoUrl}` and `{comment}`, and enable or disable each platform adapter. **Restore defaults** resets every field and enables all platforms.

## Offline demo

The demo contains only original placeholder artwork, names, and text. Start either server from the repository root:

```sh
npx http-server demo
```

or:

```sh
python3 -m http.server 8000 --directory demo
```

Open the local URL with the unpacked extension enabled. The root page is the TikTok-style demo; `/douyin.html` is the Douyin-style Chinese demo. Use **Load more** on the TikTok view to verify that dynamically added comments receive one Remix button and existing comments are not duplicated.

![Comment Remix Douyin demo](docs/screenshots/douyin-1440.png)

<img src="docs/screenshots/demo-375.png" width="375" alt="Comment Remix narrow demo">

## Add another platform

1. Add one file under `extension/platforms/`.
2. Register an adapter with a unique `id` and four methods: `matches(location)`, `findComments(root)`, `getVideoUrl(commentNode)`, and `mountButton(commentNode, button)`.
3. Add the platform to `extension/lib/settings.js`, load its file before `content.js`, and add its exact URL pattern in `extension/manifest.json`.

Keep selectors close to semantic or test attributes, add restrained fallbacks, and return `{ node, text }` entries from `findComments`. The shared content script handles dynamic scanning, duplicate prevention, settings, prompts, and button clicks.

## Privacy

The extension reads only comment text already visible on the current page, or text you explicitly select for the context-menu fallback. It does not collect, store, or upload comments, has no backend or analytics, makes no API requests, and contains no keys. Clicking Remix opens the configured target website in a new tab; that website has its own privacy policy.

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
