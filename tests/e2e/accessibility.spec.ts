import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const pages = ["/", "/visualizer/", "/visualizer/caesar/"];

for (const path of pages) {
  test(`accessibility audit: ${path}`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).analyze();

    const violations = results.violations.map((violation) => ({
      rule: violation.id,
      nodes: violation.nodes.map((node) => ({
        target: node.target,
        html: node.html.slice(0, 180),
        contrast: node.any.map((check) => check.data).filter(Boolean),
      })),
    }));
    expect(violations).toEqual([]);
  });
}
