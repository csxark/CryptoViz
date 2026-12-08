import { expect, test, type Locator } from "@playwright/test";

test.setTimeout(60_000);

async function waitForDiagramReady(page: import("@playwright/test").Page) {
  await expect(page.locator("main")).toBeVisible();
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  await page.evaluate(() => window.scrollTo(0, 0));
}

async function positionTargetBelowStickyHeaders(target: Locator) {
  await target.evaluate((element) => {
    element.scrollIntoView({ block: "start", inline: "nearest" });

    const nav = document.querySelector('nav[aria-label="Main navigation"]');
    const stickyHeaders = Array.from(document.querySelectorAll("header")).filter(
      (header) => getComputedStyle(header).position === "sticky",
    );
    const navHeight = nav?.getBoundingClientRect().height ?? 0;
    const workspaceHeight = stickyHeaders.reduce((height, header) => {
      return Math.max(height, header.getBoundingClientRect().height);
    }, 0);
    const desiredTop = navHeight + workspaceHeight + 16;
    const currentTop = element.getBoundingClientRect().top;

    if (currentTop < desiredTop) {
      window.scrollBy(0, currentTop - desiredTop);
    }
  });
  await expect(target).toBeVisible();
}

test.describe("Canvas and SVG Cipher Diagram Visual Regression Baselines (#1476)", () => {

  test("Playfair grid diagram visual baseline (Canvas/SVG)", async ({ page }) => {
    await page.goto("/visualizer/playfair/");
    await waitForDiagramReady(page);

    const diagramElement = page.getByRole("grid", { name: "Playfair 5x5 key square" });
    await expect(diagramElement).toBeVisible();
    await expect(diagramElement).toHaveScreenshot("playfair-diagram.png", {
      animations: "disabled",
    });
  });

  test("Rail Fence transposition diagram visual baseline", async ({ page }) => {
    await page.goto("/visualizer/railfence/");
    await waitForDiagramReady(page);
    await page.getByLabel("Plaintext or input message").fill("HELLOWORLD");
    await page.getByRole("button", { name: "Jump to phase: Rail layout visualization" }).click();

    const diagramElement = page.getByTestId("rail-fence-diagram");
    await expect(diagramElement).toBeVisible();
    await expect(diagramElement).toContainText("H");
    await expect(diagramElement).toContainText("D");
    await expect(diagramElement).toContainText("Rail 1");
    await expect(diagramElement).toContainText("Rail 2");
    await expect(diagramElement).toContainText("Rail 3");
    await expect(diagramElement).toHaveScreenshot("railfence-diagram.png", {
      animations: "disabled",
    });
  });

  test("Diffie-Hellman key exchange visual baseline", async ({ page }) => {
    await page.goto("/visualizer/dh/");
    await waitForDiagramReady(page);
    await page.getByRole("button", { name: "Go to last step" }).click();

    const diagramElement = page.getByTestId("diffie-hellman-paint-mixing");
    await expect(diagramElement).toBeVisible();
    await positionTargetBelowStickyHeaders(diagramElement);
    await expect(diagramElement).toContainText("Common Paint");
    await expect(diagramElement).toContainText("Shared Secret (K)");
    await expect(diagramElement).toHaveScreenshot("dh-diagram.png", {
      animations: "disabled",
    });
  });

  test("HMAC construction diagram visual baseline", async ({ page }) => {
    await page.goto("/visualizer/hmac/");
    await waitForDiagramReady(page);

    const diagramElement = page.getByTestId("hmac-execution-pipeline");
    await expect(diagramElement).toBeVisible();
    await positionTargetBelowStickyHeaders(diagramElement);
    await expect(diagramElement).toHaveScreenshot("hmac-diagram.png", {
      animations: "disabled",
    });
  });

  test("SM3 compression function diagram visual baseline", async ({ page }) => {
    await page.goto("/visualizer/sm3/");
    await waitForDiagramReady(page);

    const diagramElement = page.getByTestId("sm3-compression-pipeline");
    await expect(diagramElement).toBeVisible();
    await expect(diagramElement).toHaveScreenshot("sm3-diagram.png", {
      animations: "disabled",
    });
  });

  test("AES-128 key expansion visual baseline", async ({ page }) => {
    await page.goto("/visualizer/aes/");
    await waitForDiagramReady(page);

    const diagramElement = page.getByTestId("aes-round-keys");
    await expect(diagramElement).toBeVisible();
    await positionTargetBelowStickyHeaders(diagramElement);
    await expect(diagramElement).toHaveScreenshot("aes-state-matrix.png", {
      animations: "disabled",
    });
  });

  test("S-Box Explorer visual baseline", async ({ page }) => {
    await page.goto("/sbox/");
    await waitForDiagramReady(page);
    await page.getByLabel(/Input byte/).fill("0x53");

    const diagramElement = page.getByRole("grid", { name: /AES S-box lookup table/i });
    await expect(diagramElement).toBeVisible();
    await expect(diagramElement).toHaveScreenshot("sbox-explorer-diagram.png", {
      animations: "disabled",
    });
  });

  test("Dark mode visualizer diagram visual baseline", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/visualizer/caesar/");
    await waitForDiagramReady(page);
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
    const result = page.getByRole("region", { name: "Cipher result" });
    await expect(result).toContainText("Khoor, Zruog!");
    await expect(result).not.toContainText("Computing...");
    await expect(page.getByRole("region", { name: "Step-by-step trace" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Run Computation" })).toBeEnabled();

    await expect(page).toHaveScreenshot("caesar-dark-mode-baseline.png", {
      fullPage: true,
      timeout: 30_000,
    });
  });
});
