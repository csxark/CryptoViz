import { expect, test } from "@playwright/test";

test("main navigation does not expose broken internal destinations", async ({ page, request }) => {
  await page.goto("/");
  const links = await page.locator('nav[aria-label="Main navigation"] a[href]').evaluateAll((anchors) =>
      Array.from(
      new Set(
        anchors
            .filter((anchor) => anchor.getClientRects().length > 0)
          .map((anchor) => (anchor as HTMLAnchorElement).href)
          .filter((href) => href.startsWith(new URL("/", location.origin).origin)),
      ),
    ),
  );

  for (let index = 0; index < links.length; index += 5) {
    const batch = links.slice(index, index + 5);
    const responses = await Promise.all(
      batch.map(async (href) => ({ href, response: await request.get(href, { timeout: 30_000 }) })),
    );
    for (const { href, response } of responses) {
      expect(response.status(), `${href} returned ${response.status()}`).toBeLessThan(400);
    }
  }
});
