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

    const extensionsPage = await context.newPage();
    await extensionsPage.goto("chrome://extensions");
    const extensionId = await extensionsPage.evaluate(() => {
      const manager = document.querySelector("extensions-manager");
      const list = manager.shadowRoot.querySelector("extensions-item-list");
      const item = list.shadowRoot.querySelector("extensions-item");
      return item.id;
    });

    const options = await context.newPage();
    await options.goto(`chrome-extension://${extensionId}/options.html`);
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

    await options.locator("#restore").click();
    await expect(options.locator("#target-url")).toHaveValue("https://kopi.video/studio");
    await expect(options.locator("#status")).toHaveText("Defaults restored");
  } finally {
    await context.close();
  }
});
