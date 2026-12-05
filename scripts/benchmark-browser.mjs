import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { performance } from "node:perf_hooks";

const mode = process.argv[2] ?? "traditional";
const runs = Number(process.argv[3] ?? 10);

if (!["traditional", "bundled"].includes(mode)) {
  throw new Error("Invalid benchmark mode");
}

if (!Number.isSafeInteger(runs) || runs < 1) {
  throw new Error("Invalid number of runs");
}

mkdirSync("benchmarks", { recursive: true });

const output = `benchmarks/browser-${mode}.json`;
const results = [];

const browser = await chromium.launch({
  headless: true,
});

try {
  for (let i = 0; i < runs; i++) {
    const context = await browser.newContext();
    const page = await context.newPage();

    let requests = 0;

    const errors = [];
    const failedRequests = [];

    // Configure instrumentation before navigation.
    await page.addInitScript(() => {
      performance.setResourceTimingBufferSize(50000);
    });

    page.on("request", () => requests++);

    page.on("pageerror", (error) => {
      errors.push(error.message);
    });

    page.on("requestfailed", (request) => {
      failedRequests.push({
        url: request.url(),
        reason: request.failure()?.errorText,
      });
    });

    page.on("console", (message) => {
      if (message.type() === "error") {
        errors.push(message.text());
      }
    });

    const start = performance.now();

    try {
      const response = await page.goto("http://localhost:5173", {
        waitUntil: "load",
        timeout: 120000,
      });

      if (!response?.ok()) {
        throw new Error("Navigation failed");
      }

      await page
        .getByText("Component 19", { exact: true })
        .waitFor({ timeout: 120000 });

      const ready = performance.now() - start;

      const metrics = await page.evaluate(() => {
        const navigation = performance.getEntriesByType("navigation")[0];

        const resources = performance.getEntriesByType("resource");

        return {
          domContentLoaded: navigation.domContentLoadedEventEnd,

          loadTime: navigation.loadEventEnd,

          resourceCount: resources.length,

          transferBytes: resources.reduce(
            (sum, resource) => sum + resource.transferSize,
            0,
          ),
        };
      });

      if (errors.length || failedRequests.length) {
        throw new Error("Browser errors detected");
      }

      const result = {
        run: i + 1,
        status: "passed",
        appReadyMs: Math.round(ready),
        requests,
        ...metrics,
      };

      results.push(result);
      console.log(result);
    } catch (error) {
      const failure = {
        run: i + 1,
        status: "failed",
        elapsedMs: Math.round(performance.now() - start),
        requests,
        reason: error.message,
        errors,
        failedRequests,
      };

      results.push(failure);
      console.error(failure);

      await page
        .screenshot({
          path: `benchmarks/${mode}-failure-${i + 1}.png`,
        })
        .catch(() => {});
    } finally {
      // Preserve partial results even if later runs fail.
      writeFileSync(output, JSON.stringify(results, null, 2));

      await context.close();
    }
  }
} finally {
  await browser.close();
}

const passed = results.filter((result) => result.status === "passed");

const failed = results.filter((result) => result.status === "failed");

const mean = (key) =>
  passed.length
    ? passed.reduce((sum, result) => sum + result[key], 0) / passed.length
    : null;

console.table(results);

console.log("\nBenchmark summary:");

console.table({
  mode,
  totalRuns: runs,
  passed: passed.length,
  failed: failed.length,
  successRate: `${((passed.length / runs) * 100).toFixed(1)}%`,
  meanReadyMs: mean("appReadyMs"),
  meanRequests: mean("requests"),
  meanResources: mean("resourceCount"),
  meanTransferBytes: mean("transferBytes"),
});

if (failed.length) {
  process.exitCode = 1;
}
