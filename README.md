# Comment Remix

Comment Remix is a tiny, dependency-free Chrome extension that adds a **Remix** button beside visible TikTok comments and opens your creative tool with the video URL and viewer request already filled in.

![Comment Remix desktop demo](docs/screenshots/demo-1440.png)

## Install

1. Clone or download this repository.
2. Open `chrome://extensions` in Chrome.
3. Enable **Developer mode**.
4. Click **Load unpacked** and choose the `extension/` directory.
5. Open a TikTok video, show its comments, and click **Remix** beside a comment.

There is no build step and no runtime dependency.

## Use a different creative tool

Open the extension's **Details**, choose **Extension options**, and change **Target URL**. The default is `https://kopi.video/studio`. Existing query parameters are kept and the generated prompt is added as `prompt`.

You can also edit the prompt template with `{videoUrl}` and `{comment}`. **Restore defaults** resets both fields.

## Offline demo

The demo contains only original placeholder artwork, names, and text. Start either server from the repository root:

```sh
npx http-server demo
```

or:

```sh
python3 -m http.server 8000 --directory demo
```

Open the local URL with the unpacked extension enabled. Use **Load more** to verify that dynamically added comments receive one Remix button and existing comments are not duplicated.

<img src="docs/screenshots/demo-375.png" width="375" alt="Comment Remix narrow demo">

## Add another platform

1. Add one file under `extension/platforms/`.
2. Register an adapter in `globalThis.RemixPlatforms` with four methods: `matches(location)`, `findComments(root)`, `getVideoUrl(commentNode)`, and `mountButton(commentNode, button)`.
3. Add that file before `content.js` and add the platform URL pattern in `extension/manifest.json`.

Keep selectors close to semantic or test attributes, add restrained fallbacks, and return `{ node, text }` entries from `findComments`. The shared content script handles dynamic scanning, duplicate prevention, settings, prompts, and button clicks.

## Privacy

The extension reads only comment text already visible on the current page when it builds a prompt. It does not collect, store, or upload comments, has no backend or analytics, makes no API requests, and contains no keys. Clicking Remix opens the configured target website in a new tab; that website has its own privacy policy.

## Disclaimer

This project is for learning creative structure and making original adaptations. It does not download videos and should not be used to copy or redistribute other people's work. TikTok is a third-party website and its DOM may change.

## Development

Run the dependency-free unit tests with:

```sh
node --test extension/lib/
```

Selector research and limitations are documented in [`docs/research.md`](docs/research.md).

## License

[MIT](LICENSE) © Yeadon8888
