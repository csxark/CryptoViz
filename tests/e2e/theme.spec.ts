import { expect, test } from "@playwright/test";

test("dark mode toggle changes the document theme when available", async ({ page }) => {
  await page.goto("/");

  const toggle = page.locator(
    'button[aria-label*="dark" i], button[aria-label*="theme" i], [data-theme-toggle]',
  ).first();

  test.skip(!(await toggle.count()), "CryptoViz theme toggle is not exposed with a detectable accessible hook.");

  const before = await page.locator("html").getAttribute("class");
  await toggle.click();
  await expect.poll(() => page.locator("html").getAttribute("class")).not.toBe(before);
});
