import { expect, test } from "@playwright/test";

test.setTimeout(120_000);

async function waitForVisualReady(page: import("@playwright/test").Page) {
  await expect(page.locator("main")).toBeVisible();
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  await page.evaluate(() => window.scrollTo(0, 0));
}

async function waitForDefaultCaesarResult(page: import("@playwright/test").Page) {
  const result = page.getByRole("region", { name: "Cipher result" });
  await expect(result).toContainText("Khoor, Zruog!");
  await expect(result).not.toContainText("Computing...");
  await expect(page.getByRole("region", { name: "Step-by-step trace" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Run Computation" })).toBeEnabled();
}

test.describe("visual regression baselines", () => {
  test("home page visual baseline", async ({ page }) => {
    await page.goto("/");
    await waitForVisualReady(page);
    await expect(page).toHaveScreenshot("home.png", {
      fullPage: true,
      timeout: 60_000,
      maxDiffPixelRatio: 0.005,
    });
  });

  test("visualizer index visual baseline", async ({ page }) => {
    await page.goto("/visualizer/");
    await waitForVisualReady(page);
    await expect(page).toHaveScreenshot("visualizer-index.png", {
      fullPage: true,
      timeout: 30_000,
      maxDiffPixelRatio: 0.001,
    });
  });

  test("Caesar visualizer visual baseline", async ({ page }) => {
    await page.goto("/visualizer/caesar/");
    await waitForVisualReady(page);
    await waitForDefaultCaesarResult(page);
    await expect(page).toHaveScreenshot("caesar-visualizer.png", { fullPage: true, timeout: 30_000 });
  });
});
