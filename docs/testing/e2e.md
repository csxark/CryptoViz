# End-to-end tests

Install the Playwright Chromium browser once after installing the npm dependencies:

```sh
npx playwright install chromium
```

Run the Chromium E2E suite locally with the configured single-worker profile. The local development server compiles routes on demand, so serial browser execution avoids competing route compilations:

```sh
npm run test:e2e -- --project=chromium
```

CI uses the existing two-worker cap and retries failed tests twice. In PowerShell, set the CI flag before running the same suite:

```powershell
$env:CI = "1"
npm run test:e2e -- --project=chromium
```

Visual snapshot PNGs in `tests/**/` are references only after they have been reviewed and intentionally checked in. Playwright output under `test-results/` is diagnostic data.
