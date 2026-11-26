const { test, expect, chromium } = require("@playwright/test");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const extensionPath = path.join(root, "extension");

test("loads the extension and remixes static and dynamic comments", async () => {
  const context = await chromium.launchPersistentContext("", {
    channel: "chromium",
    headless: false,
    args: [
      `--disable-extensions-except=${extensionPath}`,
      `--load-extension=${extensionPath}`
    ]
  });

  try {
    const page = await context.newPage();
    await page.setViewportSize({ width: 1440, height: 960 });
    await page.goto("http://127.0.0.1:8000", { waitUntil: "networkidle" });

    await expect(page.locator(".comment-remix-button")).toHaveCount(3);
    await page.locator("#load-more").click();
    await expect(page.locator(".comment-remix-button")).toHaveCount(4);
    await page.waitForTimeout(100);
    await expect(page.locator(".comment-remix-button")).toHaveCount(4);

    const openedPromise = context.waitForEvent("page");
    await page.locator(".comment-remix-button").first().click();
    const opened = await openedPromise;
    const destination = new URL(opened.url());
    expect(destination.origin + destination.pathname).toBe("https://kopi.video/studio");
    expect(destination.searchParams.has("from")).toBe(false);
    expect(destination.searchParams.get("prompt")).toContain(
      "Viewer request from the comments: \"Turn this into a quiet morning routine.\""
    );
    expect(destination.searchParams.get("prompt")).toContain(
      "https://www.tiktok.com/@demo_creator/video/7412345678901234567"
    );
    await opened.close();

    await page.screenshot({ path: path.join(root, "docs/screenshots/demo-1440.png"), fullPage: true });
    await page.setViewportSize({ width: 375, height: 812 });
    await page.screenshot({ path: path.join(root, "docs/screenshots/demo-375.png"), fullPage: true });

    const douyin = await context.newPage();
    await douyin.setViewportSize({ width: 1440, height: 960 });
    await douyin.goto("http://127.0.0.1:8000/douyin.html", { waitUntil: "networkidle" });
    await expect(douyin.locator(".comment-remix-button")).toHaveCount(3);

    const douyinOpenedPromise = context.waitForEvent("page");
    await douyin.locator(".comment-remix-button").first().click();
    const douyinOpened = await douyinOpenedPromise;
    const douyinDestination = new URL(douyinOpened.url());
    expect(douyinDestination.origin + douyinDestination.pathname).toBe("https://kopi.video/studio");
    expect(douyinDestination.searchParams.get("prompt")).toContain("把这个改成适合新手的三步教程。");
    expect(douyinDestination.searchParams.get("prompt")).toContain(
      "https://www.douyin.com/video/7351234567890123456"
    );
    await douyinOpened.close();
    await douyin.screenshot({ path: path.join(root, "docs/screenshots/douyin-1440.png"), fullPage: true });

    const extensionsPage = await context.newPage();
    await extensionsPage.goto("chrome://extensions");
    const extensionState = await extensionsPage.evaluate(() => {
      const manager = document.querySelector("extensions-manager");
      const list = manager.shadowRoot.querySelector("extensions-item-list");
      const item = list.shadowRoot.querySelector("extensions-item");
      return {
        id: item.id,
        manifestErrors: item.data?.manifestErrors || [],
        runtimeErrors: item.data?.runtimeErrors || []
      };
    });
    expect(extensionState.manifestErrors).toEqual([]);
    expect(extensionState.runtimeErrors).toEqual([]);
    const extensionId = extensionState.id;

    const options = await context.newPage();
    await options.setViewportSize({ width: 900, height: 900 });
    await options.goto(`chrome-extension://${extensionId}/options.html`);
    await expect(options.locator("#platform-douyin")).toBeChecked();
    await options.screenshot({ path: path.join(root, "docs/screenshots/options-platforms.png"), fullPage: true });
    await options.locator("#target-url").fill("https://example.com/create?lang=en");
    await options.locator("#prompt-template").fill("Custom {comment} for {videoUrl}");
    await options.locator('button[type="submit"]').click();
    await expect(options.locator("#status")).toHaveText("Saved");

    const customOpenedPromise = context.waitForEvent("page");
    await page.locator(".comment-remix-button").nth(1).click();
    const customOpened = await customOpenedPromise;
    const customDestination = new URL(customOpened.url());
    expect(customDestination.origin + customDestination.pathname).toBe("https://example.com/create");
    expect(customDestination.searchParams.get("lang")).toBe("en");
    expect(customDestination.searchParams.get("prompt")).toContain("Custom Keep the hook");
    await customOpened.close();

    await options.locator("#platform-douyin").uncheck();
    await options.locator('button[type="submit"]').click();
    await expect(options.locator("#status")).toHaveText("Saved");
    await expect(douyin.locator(".comment-remix-button")).toHaveCount(0);

    await options.locator("#platform-douyin").check();
    await options.locator('button[type="submit"]').click();
    await expect(douyin.locator(".comment-remix-button")).toHaveCount(3);

    await options.locator("#restore").click();
    await expect(options.locator("#target-url")).toHaveValue("https://kopi.video/studio");
    await expect(options.locator("#status")).toHaveText("Defaults restored");
  } finally {
    await context.close();
  }
});
