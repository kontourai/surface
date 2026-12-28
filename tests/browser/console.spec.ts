import { expect, test, type Page } from "@playwright/test";
import { spawn, type ChildProcess } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { TRUST_STATES, uiTrustStateMarkup } from "./support/ui-trust-state.js";

test("renders standalone Surface Console with embedded Kontour UI tokens", async ({ page }) => {
  const consoleErrors = collectConsoleErrors(page);
  const consoleServer = await startSurfaceConsole();

  try {
    await page.goto(consoleServer.url);

    await expect(page).toHaveTitle("Surface Console");
    await expect(page.locator("body.console-page.theme-surface")).toBeVisible();
    await expect(page.locator("#projectName")).toHaveText("Kontour Surface");
    await expect(page.locator("#runLabel")).toHaveText("browser-fixture");
    await expect(page.locator("#consoleMetrics [data-metric-filter='all']")).toContainText("Claims");
    await expect(page.locator("#claimFeed .claim-card")).toHaveCount(2);
    await expect(page.locator("#claimFeed")).toContainText("npm test");
    await expect(page.locator("#attentionChip")).toBeVisible();

    // Theme toggle is present in the header
    await expect(page.locator("#themeToggle")).toBeVisible();

    const tokenState = await page.evaluate(() => {
      const styles = getComputedStyle(document.body);
      return {
        brand: styles.getPropertyValue("--k-brand").trim(),
        kBg: styles.getPropertyValue("--k-bg").trim(),
        bgAlias: styles.getPropertyValue("--bg").trim(),
        uiFont: styles.getPropertyValue("--k-font-ui").trim(),
        bodyBackground: styles.backgroundColor,
        bodyFont: styles.fontFamily,
        fitsViewport: document.documentElement.scrollWidth <= window.innerWidth + 1,
      };
    });

    expect(tokenState.brand).toMatch(/^#(?:14a37a|0f6b52)$/);
    expect(tokenState.bgAlias).toBe(tokenState.kBg);
    expect(tokenState.uiFont).toContain("Inter");
    expect(tokenState.bodyFont).toContain("Inter");
    expect(tokenState.bodyBackground).not.toBe("");
    expect(tokenState.fitsViewport).toBe(true);
    expect(consoleErrors).toEqual([]);
  } finally {
    await consoleServer.stop();
  }
});

test("theme toggle flips data-theme attribute and persists across reload", async ({ page }) => {
  const consoleServer = await startSurfaceConsole();

  try {
    await page.goto(consoleServer.url);

    // Read initial theme
    const initialTheme = await page.evaluate(() =>
      document.documentElement.getAttribute("data-theme")
    );
    expect(["light", "dark"]).toContain(initialTheme);

    // Click toggle
    await page.locator("#themeToggle").click();

    // Theme should have flipped
    const flippedTheme = await page.evaluate(() =>
      document.documentElement.getAttribute("data-theme")
    );
    expect(flippedTheme).not.toBe(initialTheme);
    expect(["light", "dark"]).toContain(flippedTheme);

    // Persisted in localStorage
    const stored = await page.evaluate(() =>
      localStorage.getItem("surface-theme")
    );
    expect(stored).toBe(flippedTheme);

    // Reload — should restore the flipped theme
    await page.reload();
    const themeAfterReload = await page.evaluate(() =>
      document.documentElement.getAttribute("data-theme")
    );
    expect(themeAfterReload).toBe(flippedTheme);
  } finally {
    await consoleServer.stop();
  }
});

test("empty state renders with producer command against zero-claim fixture", async ({ page }) => {
  const consoleServer = await startSurfaceConsole({ emptyClaims: true });

  try {
    await page.goto(consoleServer.url);

    // The designed empty state should be visible
    await expect(page.locator("#emptyStateSetup")).toBeVisible();
    // It should contain the producer command
    await expect(page.locator("#emptyStateCmd")).toBeVisible();
    await expect(page.locator("#emptyStateCmd")).toContainText("npx surface console");
    // Copy button should be present
    await expect(page.locator(".empty-setup-copy-btn")).toBeVisible();
    // Descriptive body text
    await expect(page.locator(".empty-setup-body")).toBeVisible();
  } finally {
    await consoleServer.stop();
  }
});

test("read-only demo compares the actual build digests and opens evidence without authoring", async ({ page }) => {
  const errors = collectConsoleErrors(page);
  const server = await startMergedSurfaceConsole(true);
  try {
    await page.goto(server.url);
    await expect(page.locator("#runLabel")).toHaveText("Read-only demo");
    await expect(page.locator("#projectName")).toContainText("Did we scan");
    await expect(page.locator(".digest-comparison")).toContainText("sha256:aaaa1111");
    await expect(page.locator(".digest-comparison")).toContainText("sha256:9999ffff");
    await expect(page.locator("#addClaimBtn, #liveIndicator")).toHaveCount(0);
    await expect(page.locator("#claimFeed .claim-card")).toHaveCount(5);
    await page.locator("#claimFeed .claim-card").first().click();
    await expect(page.locator("body")).toHaveClass(/sheet-open/);
    await expect(page.locator("#detailSheetActions")).toHaveCount(0);
    expect(errors).toEqual([]);
  } finally {
    await server.stop();
  }
});

test("merged multi-producer console: attribution bar, per-claim producers, and collision section", async ({ page }) => {
  const consoleErrors = collectConsoleErrors(page);
  const consoleServer = await startMergedSurfaceConsole();

  try {
    await page.goto(consoleServer.url);

    await expect(page).toHaveTitle("Surface Console");

    // Multi-producer attribution bar names all three producers
    const producerBar = page.locator("#producerBar");
    await expect(producerBar).toBeVisible();
    await expect(producerBar).toContainText("3 producers");
    for (const producer of ["ci-producer", "review-producer", "security-producer"]) {
      await expect(producerBar.locator(".producer-chip", { hasText: producer })).toBeVisible();
    }

    // The deduped shared claim is attributed to all three producers on its card
    const sharedCard = page.locator("#claimFeed .claim-card").filter({ hasText: "canonical repository" });
    await expect(sharedCard).toHaveCount(1);
    await expect(sharedCard.locator(".card-producer")).toHaveCount(3);

    // The merge collision is surfaced (not silently dropped) with named producers
    const collisionSection = page.locator("#collisionSection");
    await expect(collisionSection).toBeVisible();
    await expect(collisionSection).toContainText("Merge collisions");
    await expect(collisionSection.locator(".collision-item")).toHaveCount(1);
    await expect(collisionSection.locator(".collision-item")).toContainText("claim.build.artifact-digest");
    await expect(collisionSection.locator(".collision-item")).toContainText("security-producer");
    await expect(collisionSection.locator(".collision-item")).toContainText("ci-producer");

    // Visual evidence: capture the merged view for the golden demo record
    await page.screenshot({ path: MERGED_SCREENSHOT_PATH, fullPage: true });

    expect(consoleErrors).toEqual([]);
  } finally {
    await consoleServer.stop();
  }
});

test("evidence detail shows could not run, collector kind, and a backed source of record", async ({ page }) => {
  const consoleErrors = collectConsoleErrors(page);
  // The shipped example as is: its claims carry no `facet` (it is optional),
  // and the feed must still render them.
  const example = JSON.parse(await readFile(resolve("examples/basis-annotations-bundle.json"), "utf8")) as { claims: Array<Record<string, unknown>> };
  expect(example.claims.every((claim) => claim.facet === undefined)).toBe(true);
  const consoleServer = await startBundleSurfaceConsole(example);
  try {
    await page.goto(consoleServer.url);
    await expect(page.locator("#claimFeed .claim-card")).toHaveCount(2);
    // A card with no facet renders no empty facet label.
    await expect(page.locator("#claimFeed .card-surface")).toHaveCount(0);
    // The chip for claims without a facet is named for that, and selects them.
    const noFacetChip = page.locator("#surfaceChips [data-surface='unknown']");
    await expect(noFacetChip).toContainText("No facet");
    await expect(noFacetChip).not.toContainText("Unknown");
    await noFacetChip.click();
    await expect(page.locator("#claimFeed .claim-card")).toHaveCount(2);
    await expect(page.locator("#claimFeed")).not.toContainText("No claims match");
    await page.locator("#claimFeed .claim-card", { hasText: "co2Tonnes2025" }).click();
    const checked = page.locator("#detailWhatWasChecked");
    await expect(checked).toContainText("Could not run: Source unreachable — HTTP 503 after 3 retries");
    await expect(checked).toContainText("Collected by a model");
    await expect(checked).not.toContainText("failed");
    // Each evidence summary appears once, inside the block of its own item,
    // and the collector label is not doubled.
    expect((await checked.innerText()).split("Fuel spend for 2025 extracted from 412 invoices.").length - 1).toBe(1);
    const blocks = checked.locator(".observed-result");
    await expect(blocks).toHaveCount(2);
    await expect(blocks.nth(0)).toContainText("Fuel spend for 2025 extracted from 412 invoices.");
    await expect(blocks.nth(0)).toContainText("Collected by a model");
    await expect(blocks.nth(0)).not.toContainText("Telematics");
    await expect(blocks.nth(1)).toContainText("Telematics endpoint returned 503.");
    await expect(blocks.nth(1)).toContainText("Collected by a program");
    await expect(blocks.nth(1)).toContainText("Could not run: Source unreachable");
    await expect(checked).not.toContainText(/Collected by\s+Collected by/i);
    // An attempt that could not run is not a failed verification.
    await expect(page.locator("#detailSheet")).not.toContainText("Verification failed");
    await page.keyboard.press("Escape");

    await page.locator("#claimFeed .claim-card", { hasText: "totalDue" }).click();
    await expect(checked.locator('[data-source-of-record="backed"]')).toContainText("From the system of record · billing.example/ledger");
    expect(consoleErrors).toEqual([]);
  } finally {
    await consoleServer.stop();
  }
});

test("the no-facet chip selects only the claims without a facet in a mixed bundle", async ({ page }) => {
  const consoleErrors = collectConsoleErrors(page);
  const bundle = JSON.parse(await readFile(resolve("examples/basis-annotations-bundle.json"), "utf8")) as { claims: Array<Record<string, unknown>> };
  bundle.claims[0]!.facet = "billing.totals";
  const consoleServer = await startBundleSurfaceConsole(bundle);
  try {
    await page.goto(consoleServer.url);
    await expect(page.locator("#claimFeed .claim-card")).toHaveCount(2);
    await page.locator("#surfaceChips [data-surface='unknown']").click();
    await expect(page.locator("#claimFeed .claim-card")).toHaveCount(1);
    await expect(page.locator("#claimFeed .claim-card")).toContainText("co2Tonnes2025");
    await page.locator("#surfaceChips [data-surface='billing.totals']").click();
    await expect(page.locator("#claimFeed .claim-card")).toHaveCount(1);
    await expect(page.locator("#claimFeed .claim-card")).toContainText("totalDue");
    expect(consoleErrors).toEqual([]);
  } finally {
    await consoleServer.stop();
  }
});

async function startBundleSurfaceConsole(bundle: unknown): Promise<{ url: string; stop: () => Promise<void> }> {
  const port = 0;
  const dir = await mkdtemp(join(tmpdir(), "surface-console-bundle-"));
  const bundlePath = join(dir, "bundle.json");
  await writeFile(bundlePath, `${JSON.stringify(bundle, null, 2)}\n`);
  const child = spawn(
    process.execPath,
    ["bin/surface.mjs", "console", "--input", bundlePath, "--store", join(dir, "veritas.claims.json"), "--port", String(port)],
    { cwd: resolve("."), stdio: ["ignore", "pipe", "pipe"] },
  );
  let output = "";
  child.stdout.on("data", (chunk) => { output += String(chunk); });
  child.stderr.on("data", (chunk) => { output += String(chunk); });
  let url: string;
  try {
    url = await waitForConsole(child, () => output);
  } catch (error) {
    child.kill("SIGTERM");
    await rm(dir, { recursive: true, force: true });
    throw error;
  }
  return {
    url,
    stop: async () => {
      child.kill("SIGTERM");
      await Promise.race([
        once(child, "exit"),
        new Promise((resolveTimeout) => setTimeout(resolveTimeout, 1500)).then(() => child.kill("SIGKILL")),
      ]);
      await rm(dir, { recursive: true, force: true });
    },
  };
}

const MERGED_SCREENSHOT_PATH = resolve(
  ".kontourai/flow-agents/surface-console-multi-bundle/console-multi-producer.png",
);

async function startMergedSurfaceConsole(demo = false): Promise<{ url: string; stop: () => Promise<void> }> {
  const port = 0;
  const dir = await mkdtemp(join(tmpdir(), "surface-console-merged-"));
  const storePath = join(dir, "veritas.claims.json");
  const exampleDir = resolve("examples/console-multi-producer");

  const child = spawn(
    process.execPath,
    demo ? ["bin/surface.mjs", "console", "--demo"] : [
      "bin/surface.mjs", "console",
      "--input", join(exampleDir, "ci-producer.bundle.json"),
      "--input", join(exampleDir, "review-producer.bundle.json"),
      "--input", join(exampleDir, "security-producer.bundle.json"),
      "--store", storePath,
      "--port", String(port),
    ],
    { cwd: resolve("."), stdio: ["ignore", "pipe", "pipe"] },
  );
  let output = "";
  child.stdout.on("data", (chunk) => { output += String(chunk); });
  child.stderr.on("data", (chunk) => { output += String(chunk); });

  let url: string;
  try {
    url = await waitForConsole(child, () => output);
  } catch (error) {
    child.kill("SIGTERM");
    await rm(dir, { recursive: true, force: true });
    throw error;
  }

  return {
    url,
    stop: async () => {
      child.kill("SIGTERM");
      await Promise.race([
        once(child, "exit"),
        new Promise((resolveTimeout) => setTimeout(resolveTimeout, 1500)).then(() => child.kill("SIGKILL")),
      ]);
      await rm(dir, { recursive: true, force: true });
    },
  };
}

function collectConsoleErrors(page: Page): string[] {
  const consoleErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("pageerror", (error) => {
    consoleErrors.push(error.message);
  });
  return consoleErrors;
}

async function startSurfaceConsole(opts: { emptyClaims?: boolean; readModel?: unknown } = {}): Promise<{ url: string; stop: () => Promise<void> }> {
  const port = 0;
  const dir = await mkdtemp(join(tmpdir(), "surface-console-browser-"));
  const readModelPath = join(dir, "latest.console.json");
  const storePath = join(dir, "veritas.claims.json");
  const readModel = opts.readModel ?? (opts.emptyClaims ? consoleReadModelEmpty() : consoleReadModel());
  await writeFile(readModelPath, `${JSON.stringify(readModel, null, 2)}\n`);

  const child = spawn(
    process.execPath,
    ["bin/surface.mjs", "console", "--read-model", readModelPath, "--store", storePath, "--port", String(port)],
    { cwd: resolve("."), stdio: ["ignore", "pipe", "pipe"] },
  );
  let output = "";
  child.stdout.on("data", (chunk) => { output += String(chunk); });
  child.stderr.on("data", (chunk) => { output += String(chunk); });

  let url: string;
  try {
    url = await waitForConsole(child, () => output);
  } catch (error) {
    child.kill("SIGTERM");
    await rm(dir, { recursive: true, force: true });
    throw error;
  }

  return {
    url,
    stop: async () => {
      child.kill("SIGTERM");
      await Promise.race([
        once(child, "exit"),
        new Promise((resolveTimeout) => setTimeout(resolveTimeout, 1500)).then(() => child.kill("SIGKILL")),
      ]);
      await rm(dir, { recursive: true, force: true });
    },
  };
}

async function waitForConsole(child: ChildProcess, output: () => string): Promise<string> {
  const startedAt = Date.now();
  while (Date.now() - startedAt < 15_000) {
    if (child.exitCode !== null) {
      throw new Error(`Surface Console exited early with code ${child.exitCode}:\n${output()}`);
    }
    try {
      const announced = /^Surface (?:console|demo) running at (http:\/\/(?:localhost|127\.0\.0\.1):\d+)/m.exec(output());
      if (announced) {
        const url = announced[1].replace("localhost", "127.0.0.1");
        const response = await fetch(`${url}/api/console-model`);
        if (response.ok) return url;
      }
    } catch {
      // Server is still starting.
    }
    await new Promise((resolveDelay) => setTimeout(resolveDelay, 150));
  }
  throw new Error(`Surface Console did not announce a reachable URL within 15s:\n${output()}`);
}



function consoleReadModel() {
  return {
    producer: {
      runId: "browser-fixture",
      timestamp: "2026-06-09T12:00:00.000Z",
      sourceKind: "working-tree",
      sourceScope: ["staged", "unstaged", "untracked"],
    },
    summary: {
      claimCount: 2,
      statusCounts: { verified: 1, stale: 1 },
      transparencyGapCount: 1,
      attentionClaimIds: ["claim.surface.npm-test"],
      surfaceCounts: { "surface.console": 2 },
    },
    claims: [
      {
        id: "claim.surface.types",
        status: "verified",
        surface: "surface.console",
        claimType: "build",
        fieldOrBehavior: "TypeScript declarations",
        subjectType: "repository",
        subjectId: "kontour-surface",
        evidence: [{ excerptOrSummary: "Declarations emitted successfully." }],
        verificationPolicyId: "policy.build",
      },
      {
        id: "claim.surface.npm-test",
        status: "stale",
        surface: "surface.console",
        claimType: "test",
        fieldOrBehavior: "npm test",
        subjectType: "repository",
        subjectId: "kontour-surface",
        transparencyGapIds: ["gap.npm-test.stale"],
        evidence: [{ excerptOrSummary: "Last test evidence is stale." }],
        verificationPolicyId: "policy.test",
        staleReason: "commit",
      },
    ],
  };
}

/** One claim per trust status, in Surface's TRUST_STATUSES order. */
function consoleReadModelAllStatuses() {
  return {
    producer: { runId: "browser-fixture-statuses", timestamp: "2026-06-09T12:00:00.000Z", sourceKind: "working-tree", sourceScope: ["staged"] },
    summary: {
      claimCount: TRUST_STATES.length,
      statusCounts: Object.fromEntries(TRUST_STATES.map((state) => [state, 1])),
      transparencyGapCount: 0,
      attentionClaimIds: [],
      surfaceCounts: { "surface.console": TRUST_STATES.length },
    },
    claims: TRUST_STATES.map((state) => ({
      id: `claim.status.${state}`,
      status: state,
      surface: "surface.console",
      claimType: "test",
      fieldOrBehavior: `status ${state}`,
      subjectType: "repository",
      subjectId: "kontour-surface",
      evidence: [],
    })),
  };
}

function consoleReadModelEmpty() {
  return {
    producer: {
      runId: "browser-fixture-empty",
      timestamp: "2026-06-09T12:00:00.000Z",
      sourceKind: "working-tree",
      sourceScope: ["staged"],
    },
    summary: {
      claimCount: 0,
      statusCounts: {},
      transparencyGapCount: 0,
      attentionClaimIds: [],
      surfaceCounts: {},
    },
    claims: [],
  };
}

test("live indicator dot is present in the header on boot", async ({ page }) => {
  const consoleServer = await startSurfaceConsole();

  try {
    await page.goto(consoleServer.url);

    // The live indicator element should exist in the DOM
    const dot = page.locator("#liveIndicator");
    await expect(dot).toBeAttached();

    // It should have a data-live-state attribute set to "live" or "connecting"
    const state = await dot.getAttribute("data-live-state");
    expect(["live", "connecting", "disconnected"]).toContain(state);

    // The indicator should become "live" once the EventSource connects
    await expect(dot).toHaveAttribute("data-live-state", "live", { timeout: 8000 });
  } finally {
    await consoleServer.stop();
  }
});

test("live refresh: metrics and feed update after read-model file mutation without reload", async ({ page }) => {
  const port = 0;
  const { mkdtemp: mkTmp, writeFile: wf, rm: rmDir } = await import("node:fs/promises");
  const { join: j, resolve: r } = await import("node:path");
  const dir = await mkTmp(j(tmpdir(), "surface-live-test-"));
  const readModelPath = j(dir, "latest.console.json");
  const storePath = j(dir, "veritas.claims.json");
  await wf(readModelPath, `${JSON.stringify(consoleReadModel(), null, 2)}\n`);

  const child = spawn(
    process.execPath,
    ["bin/surface.mjs", "console", "--read-model", readModelPath, "--store", storePath, "--port", String(port)],
    { cwd: r("."), stdio: ["ignore", "pipe", "pipe"] },
  );
  let output = "";
  child.stdout.on("data", (c: Buffer) => { output += String(c); });
  child.stderr.on("data", (c: Buffer) => { output += String(c); });

  let url: string;
  try {
    url = await waitForConsole(child, () => output);

    await page.goto(url);

    // Wait for initial render: 2 claim cards
    await expect(page.locator("#claimFeed .claim-card")).toHaveCount(2);

    // Open detail sheet for the stale claim so we can verify it stays open after refresh
    const staleCard = page.locator("#claimFeed .claim-card").filter({ hasText: "npm test" });
    await staleCard.click();
    await expect(page.locator("#detailSheet")).not.toHaveAttribute("hidden");
    const detailTitle = await page.locator("#detailTitle").textContent();
    expect(detailTitle).toContain("npm test");

    // Guidance renders from the server-side claim detail projection (issue #4):
    // the stale claim's guidance text must reach the DOM without the browser
    // deriving it inline. The claim is stale for a commit mismatch.
    await expect(page.locator("#detailGuidance")).toBeVisible();
    await expect(page.locator("#detailGuidance")).toContainText("Evidence is outdated");

    // Wait for the live indicator to show "live" before mutating the file
    await expect(page.locator("#liveIndicator")).toHaveAttribute("data-live-state", "live", { timeout: 8000 });

    // Capture pre-mutation feed scroll position
    await page.evaluate(() => {
      const feed = document.getElementById("claimFeed");
      if (feed) feed.scrollTop = 0;
    });

    // Mutate: add a third claim and change one to verified
    const updatedModel = consoleReadModelWithThreeClaims();
    await wf(readModelPath, `${JSON.stringify(updatedModel, null, 2)}\n`);

    // The feed should update to show 3 claims without a page reload
    await expect(page.locator("#claimFeed .claim-card")).toHaveCount(3, { timeout: 8000 });

    // The detail sheet for the stale claim should still be open (claim persisted)
    await expect(page.locator("#detailSheet")).not.toHaveAttribute("hidden");
    await expect(page.locator("#detailTitle")).toContainText("npm test");

    // Metrics should reflect the new counts
    await expect(page.locator("#consoleMetrics")).toContainText("3");

  } finally {
    child.kill("SIGTERM");
    await Promise.race([
      once(child, "exit"),
      new Promise((res) => setTimeout(res, 1500)).then(() => child.kill("SIGKILL")),
    ]);
    await rmDir(dir, { recursive: true, force: true });
  }
});

function consoleReadModelWithThreeClaims() {
  return {
    producer: {
      runId: "browser-fixture-updated",
      timestamp: "2026-06-12T10:00:00.000Z",
      sourceKind: "working-tree",
      sourceScope: ["staged", "unstaged", "untracked"],
    },
    summary: {
      claimCount: 3,
      statusCounts: { verified: 2, stale: 1 },
      transparencyGapCount: 1,
      attentionClaimIds: ["claim.surface.npm-test"],
      surfaceCounts: { "surface.console": 3 },
    },
    claims: [
      {
        id: "claim.surface.types",
        status: "verified",
        surface: "surface.console",
        claimType: "build",
        fieldOrBehavior: "TypeScript declarations",
        subjectType: "repository",
        subjectId: "kontour-surface",
        evidence: [{ excerptOrSummary: "Declarations emitted successfully." }],
        verificationPolicyId: "policy.build",
      },
      {
        id: "claim.surface.npm-test",
        status: "stale",
        surface: "surface.console",
        claimType: "test",
        fieldOrBehavior: "npm test",
        subjectType: "repository",
        subjectId: "kontour-surface",
        transparencyGapIds: ["gap.npm-test.stale"],
        evidence: [{ excerptOrSummary: "Last test evidence is stale." }],
        verificationPolicyId: "policy.test",
      },
      {
        id: "claim.surface.lint",
        status: "verified",
        surface: "surface.console",
        claimType: "lint",
        fieldOrBehavior: "ESLint clean",
        subjectType: "repository",
        subjectId: "kontour-surface",
        evidence: [{ excerptOrSummary: "No lint errors." }],
        verificationPolicyId: "policy.lint",
      },
    ],
  };
}

// ── Claim status chips: @kontourai/ui's shared trust-state chip ─────────────

test("claim cards and the detail header render ui's trust-state chip for every status", async ({ page, context }) => {
  const consoleErrors = collectConsoleErrors(page);
  const consoleServer = await startSurfaceConsole({ readModel: consoleReadModelAllStatuses() });
  try {
    await page.goto(consoleServer.url);
    await expect(page.locator("#claimFeed .claim-card")).toHaveCount(TRUST_STATES.length);

    const cards = await page.evaluate(() => {
      // Lines a text node wraps onto: a card whose grid collapses its body
      // column wraps the title and the chip label letter by letter.
      const lines = (element: Element | null): number => {
        if (!element) return 0;
        const range = document.createRange();
        range.selectNodeContents(element);
        return new Set([...range.getClientRects()].map((rect) => Math.round(rect.top))).size;
      };
      return [...document.querySelectorAll<HTMLElement>("#claimFeed .claim-card")].map((card) => ({
        title: card.querySelector(".card-title")?.textContent?.trim() ?? "",
        titleLines: lines(card.querySelector(".card-title")),
        labelLines: lines(card.querySelector(".card-meta > .trust-state .trust-state__label")),
        cardState: card.getAttribute("data-trust-state") ?? "",
        chip: card.querySelector(".card-meta > .trust-state")?.outerHTML ?? "",
      }));
    });
    const cardOracle = await uiTrustStateMarkup(context, TRUST_STATES.map((state) => ({ state, className: "card-status-text" })));
    for (const [index, state] of TRUST_STATES.entries()) {
      const card = cards.find((entry) => entry.title === `status ${state}`);
      expect(card, `no card for ${state}`).toBeDefined();
      expect(card!.chip, `card chip for ${state}`).toBe(cardOracle[index]);
      expect(card!.cardState).toBe(state);
      expect(card!.titleLines, `title of the ${state} card wraps`).toBe(1);
      expect(card!.labelLines, `chip label of the ${state} card wraps`).toBe(1);
    }

    const detailOracle = await uiTrustStateMarkup(context, TRUST_STATES.map((state) => ({ state })));
    for (const [index, state] of TRUST_STATES.entries()) {
      await page.locator("#claimFeed .claim-card", { hasText: `status ${state}` }).click();
      await expect(page.locator("#detailBadge .trust-state")).toHaveAttribute("data-trust-state", state);
      expect(await page.locator("#detailBadge").innerHTML(), `detail chip for ${state}`).toBe(detailOracle[index]);
      // On narrow viewports the detail is a modal sheet over the feed.
      await page.keyboard.press("Escape");
    }
    expect(consoleErrors).toEqual([]);
  } finally {
    await consoleServer.stop();
  }
});

test("console chips resolve ui's trust-state colours in dark and in light", async ({ page }) => {
  const consoleServer = await startSurfaceConsole({ readModel: consoleReadModelAllStatuses() });
  try {
    const expected = {
      dark: { verified: "rgb(80, 212, 146)", stale: "rgb(246, 184, 77)", assumed: "rgb(196, 164, 254)" },
      light: { verified: "rgb(0, 109, 66)", stale: "rgb(133, 90, 0)", assumed: "rgb(105, 56, 167)" },
    } as const;
    for (const theme of ["dark", "light"] as const) {
      await page.goto(consoleServer.url);
      await page.evaluate((value) => { localStorage.setItem("surface-theme", value); }, theme);
      await page.reload();
      await expect(page.locator("#claimFeed .claim-card")).toHaveCount(TRUST_STATES.length);
      const inks = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>("#claimFeed .card-meta > .trust-state")].map((chip) => ({
          state: chip.getAttribute("data-trust-state") ?? "",
          color: getComputedStyle(chip.querySelector(".trust-state__chip")!).color,
          background: getComputedStyle(chip.querySelector(".trust-state__chip")!).backgroundColor,
          line: getComputedStyle(chip.querySelector(".trust-state__chip")!).borderTopStyle,
          accent: getComputedStyle(chip.closest(".claim-card")!, "::before").backgroundColor,
        })),
      );
      expect(new Set(inks.map((entry) => entry.color)).size, `${theme}: distinct inks`).toBe(TRUST_STATES.length);
      expect(new Set(inks.map((entry) => entry.background)).size, `${theme}: distinct fills`).toBe(TRUST_STATES.length);
      for (const [state, color] of Object.entries(expected[theme])) {
        const chip = inks.find((entry) => entry.state === state)!;
        expect(chip.color, `${theme} ${state} ink`).toBe(color);
        expect(chip.accent, `${theme} ${state} card edge`).toBe(color);
      }
      expect(inks.find((entry) => entry.state === "disputed")!.line).toBe("double");
    }
  } finally {
    await consoleServer.stop();
  }
});

test("console trust chip keeps a product label override and never coerces an unknown status", async ({ page, context }) => {
  const consoleServer = await startSurfaceConsole({ readModel: consoleReadModelAllStatuses() });
  try {
    await page.goto(consoleServer.url);
    await expect(page.locator("#claimFeed .claim-card")).toHaveCount(TRUST_STATES.length);
    const rendered = await page.evaluate(() => {
      const w = window as unknown as { __SURFACE_CONFIG__: { vocab: { statusLabels: Record<string, string> } }; trustChip: (status: string, className?: string) => string };
      w.__SURFACE_CONFIG__.vocab.statusLabels.proposed = "Awaiting owner review";
      return [w.trustChip("proposed"), w.trustChip("not-a-status"), w.trustChip(""), w.trustChip(" Verified ")];
    });
    const expected = await uiTrustStateMarkup(context, [
      { state: "proposed", label: "Awaiting owner review" },
      { state: "not-a-status" },
      { state: "" },
      { state: " Verified " },
    ]);
    expect(rendered).toEqual(expected);
    expect(rendered[0]).toContain("trust-state__hidden");
  } finally {
    await consoleServer.stop();
  }
});
