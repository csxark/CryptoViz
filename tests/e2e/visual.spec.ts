import { expect, test } from "@playwright/test";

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
  await expect(page.getByRole("button", { name: "Run Computation" })).toBeEnabled();
}

test.describe("visual regression baselines", () => {
  test("home page visual baseline", async ({ page }) => {
    await page.goto("/");
    await waitForVisualReady(page);
    await expect(page).toHaveScreenshot("home.png", { fullPage: true });
  });

  test("visualizer index visual baseline", async ({ page }) => {
    await page.goto("/visualizer/");
    await waitForVisualReady(page);
    await expect(page).toHaveScreenshot("visualizer-index.png", { fullPage: true });
  });

  test("Caesar visualizer visual baseline", async ({ page }) => {
    await page.goto("/visualizer/caesar/");
    await waitForVisualReady(page);
    await waitForDefaultCaesarResult(page);
    await expect(page).toHaveScreenshot("caesar-visualizer.png", { fullPage: true });
  });
});
