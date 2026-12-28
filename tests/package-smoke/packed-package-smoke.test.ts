import assert from "node:assert/strict";
import { execFile, spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { createInterface } from "node:readline";
import test from "node:test";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const root = process.cwd();
const npmCache = path.join(root, ".npm-pack-cache");

test("packed npm artifact installs, imports, and serves modern plus legacy MCP from a fresh consumer", async () => {
  const workspace = await mkdtemp(path.join(tmpdir(), "surface-package-smoke-"));
  const packDestination = path.join(workspace, "pack");
  const consumer = path.join(workspace, "consumer");

  try {
    await mkdir(packDestination);
    await mkdir(consumer);

    const pack = await execFileAsync(
      "npm",
      [
        "pack",
        "--json",
        "--ignore-scripts",
        "--pack-destination",
        packDestination,
        "--cache",
        npmCache,
      ],
      { cwd: root, maxBuffer: 1024 * 1024 * 10 },
    );
    const [packEntry] = parsePackJson(pack.stdout);
    assert.ok(packEntry?.filename, "npm pack should report a tarball filename");

    await writeFile(
      path.join(consumer, "package.json"),
      JSON.stringify({ type: "module", private: true }, null, 2),
    );

    const tarball = path.join(packDestination, packEntry.filename);
    await execFileAsync(
      "npm",
      [
        "install",
        "--ignore-scripts",
        "--no-audit",
        "--no-fund",
        "--cache",
        npmCache,
        tarball,
      ],
      { cwd: consumer, maxBuffer: 1024 * 1024 * 10 },
    );

    const importCheck = await execFileAsync(
      process.execPath,
      [
        "--input-type=module",
        "--eval",
        [
          "import { readFile } from 'node:fs/promises';",
          "import { TrustBundleBuilder, buildAnswerCardProjection, buildTrustReport, validateTrustBundle, explainClaim, projectReviewedExtractionEvidence, buildReviewedExtractionSourceState, evaluateReviewedGroundingPolicy } from '@kontourai/surface';",
          "if (typeof TrustBundleBuilder !== 'function') throw new Error('TrustBundleBuilder missing');",
          "if (typeof buildAnswerCardProjection !== 'function') throw new Error('buildAnswerCardProjection missing');",
          "if (typeof buildTrustReport !== 'function') throw new Error('buildTrustReport missing');",
          "if (typeof validateTrustBundle !== 'function') throw new Error('validateTrustBundle missing');",
          "if (typeof explainClaim !== 'function') throw new Error('explainClaim missing');",
          "if (typeof projectReviewedExtractionEvidence !== 'function') throw new Error('reviewed evidence projection missing');",
          "if (typeof buildReviewedExtractionSourceState !== 'function') throw new Error('reviewed source-state builder missing');",
          "if (typeof evaluateReviewedGroundingPolicy !== 'function') throw new Error('reviewed grounding policy missing');",
          `const reviewedFixture = JSON.parse(await readFile(${JSON.stringify(path.join(root, "tests", "fixtures", "reviewed-extraction-evidence.v1.json"))}, 'utf8'));`,
          "const projected = projectReviewedExtractionEvidence(reviewedFixture);",
          "const sha = (value) => ({ algorithm: 'sha256', value: value.repeat(64).slice(0, 64) });",
          "const observation = { version: 'surface.reviewed-source-observation/v1', owner: { authority: '@kontourai/fieldwork', observationRef: 'fieldwork:packed-consumer' }, expected: { snapshotRef: 'snapshot:fixture-v1', sourceId: 'forage:source-1', resourceRef: 'https://example.test/directory', capturedAt: '2026-07-20T00:00:00.000Z', envelopeDigest: sha('a'), contentDigest: sha('b') }, observed: { snapshotRef: 'forage:capture-304', sourceId: 'forage:source-1', resourceRef: 'https://example.test/directory', capturedAt: '2026-07-20T00:00:00.000Z', envelopeDigest: sha('c'), contentDigest: sha('b') } };",
          "const sourceState = buildReviewedExtractionSourceState(projected.evidence, observation, '2026-07-21T00:00:00.000Z');",
          "if (sourceState.observation.expected.snapshotRef !== 'snapshot:fixture-v1' || sourceState.observation.observed.snapshotRef !== 'forage:capture-304') throw new Error('capture identities were not preserved');",
          "if (sourceState.observation.expected.envelopeDigest.value !== sha('a').value || sourceState.observation.observed.envelopeDigest.value !== sha('c').value) throw new Error('capture digests were not preserved');",
          "const reviewedPolicy = evaluateReviewedGroundingPolicy({ policy: { id: 'packed-policy', action: 'publish', requiredClaimIds: [projected.evidence.claimId], requireCurrentSource: true }, evidence: [projected.evidence], sourceStates: [sourceState], claims: [{ id: projected.evidence.claimId, value: reviewedFixture.importRecord.spec.envelope.result.proposals[reviewedFixture.proposalIndex].candidateValue }] });",
          "if (reviewedPolicy.outcome !== 'allowed') throw new Error('reviewed policy rejected a current packed consumer observation');",
          "const root = await import('@kontourai/surface');",
          "if ('composeBasisProjection' in root) throw new Error('basis leaked through root barrel');",
          "if (root.REVIEWED_EXTRACTION_ACCEPTS_UNREPORTED_CONFIDENCE !== true || root.REVIEWED_EXTRACTION_CAPABILITIES?.excludedProposals !== true || root.REVIEWED_EXTRACTION_CAPABILITIES?.chosenConflicts !== true || root.reviewedExtractionEvidenceChoiceProfile !== 'surface.reviewed-extraction-evidence/v3') throw new Error('reviewed extraction capability flags missing from the packed root');",
          "const basis = await import('@kontourai/surface/basis');",
          "if (typeof basis.composeBasisProjection !== 'function') throw new Error('basis subpath missing');",
          "const basisView = await import('@kontourai/surface/basis/view');",
          "if (typeof basisView.buildBasisPanelViewModel !== 'function') throw new Error('basis view subpath missing');",
          "const basisMcp = await import('@kontourai/surface/basis/mcp');",
          "if (typeof basisMcp.buildBasisPanelUiResource !== 'function') throw new Error('basis mcp subpath missing');",
          "const displayEntry = await import('@kontourai/surface/display');",
          "const lineView = displayEntry.claimBasisView({ id: 'c', subjectType: 's', subjectId: 's', claimType: 't', fieldOrBehavior: 'f', value: 1, createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z' }, []);",
          "if (lineView.label !== 'Basis not recorded') throw new Error('display subpath claimBasisView missing');",
          "if (displayEntry.DERIVATION_METHOD_LABELS.model !== root.DERIVATION_METHOD_LABELS.model) throw new Error('display labels diverge from root');",
          "if ('claimBasisView' in root) throw new Error('claim basis view leaked through root barrel');",
          "try {",
          "  await import('@kontourai/surface/dist/src/console/projection.js');",
          "  throw new Error('deep import unexpectedly resolved');",
          "} catch (error) {",
          "  if (!String(error.message).includes('Package subpath')) throw error;",
          "}",
          "console.log('surface import ok');",
        ].join("\n"),
      ],
      { cwd: consumer },
    );
    assert.match(importCheck.stdout, /surface import ok/);

    const installedPackageRoot = path.join(
      consumer,
      "node_modules",
      "@kontourai",
      "surface",
    );
    const indexDeclaration = await readFile(
      path.join(installedPackageRoot, "dist", "src", "index.d.ts"),
      "utf8",
    );
    assert.match(indexDeclaration, /export \* from "\.\/consumer-sdk\.js"/);
    assert.match(indexDeclaration, /export \* from "\.\/answer-card-projection\.js"/);
    assert.match(indexDeclaration, /export \* from "\.\/report\.js"/);
    assert.match(indexDeclaration, /export \* from "\.\/validate\.js"/);
    assert.doesNotMatch(indexDeclaration, /basis/);

    const [
      consumerSdkDeclaration,
      answerCardDeclaration,
      reportDeclaration,
      validateDeclaration,
    ] =
      await Promise.all([
        readFile(
          path.join(installedPackageRoot, "dist", "src", "consumer-sdk.d.ts"),
          "utf8",
        ),
        readFile(
          path.join(
            installedPackageRoot,
            "dist",
            "src",
            "answer-card-projection.d.ts",
          ),
          "utf8",
        ),
        readFile(
          path.join(installedPackageRoot, "dist", "src", "report.d.ts"),
          "utf8",
        ),
        readFile(
          path.join(installedPackageRoot, "dist", "src", "validate.d.ts"),
          "utf8",
        ),
      ]);
    assert.match(consumerSdkDeclaration, /TrustBundleBuilder/);
    assert.match(answerCardDeclaration, /buildAnswerCardProjection/);
    assert.match(reportDeclaration, /buildTrustReport/);
    assert.match(validateDeclaration, /validateTrustBundle/);

    const installedManifest = JSON.parse(
      await readFile(path.join(installedPackageRoot, "package.json"), "utf8"),
    ) as { dependencies?: Record<string, string> };
    assert.deepEqual(
      installedManifest.dependencies ?? {},
      {},
      "packed Surface must not add required runtime dependencies",
    );

    const bundledNotices = await readFile(
      path.join(
        installedPackageRoot,
        "dist",
        "src",
        "commands",
        "mcp.js.LEGAL.txt",
      ),
      "utf8",
    );
    assert.match(bundledNotices, /@modelcontextprotocol\/server@2\.4\.0 \(Apache-2\.0\)/);
    assert.match(bundledNotices, /@modelcontextprotocol\/ext-apps@2\.0\.4 \(MIT\)/);
    assert.match(bundledNotices, /zod@4\.6\.7 \(MIT\)/);
    assert.match(
      bundledNotices,
      /Permission is hereby granted, free of charge/,
    );

    const cliPath = path.join(consumer, "node_modules", ".bin", "surface");
    const cli = await execFileAsync(cliPath, ["--help"], {
      cwd: consumer,
      maxBuffer: 1024 * 1024 * 10,
    });
    assert.match(cli.stdout, /Usage:/);
    assert.match(cli.stdout, /surface report/);
    assert.match(cli.stdout, /surface console --demo/);
    await exerciseInstalledDemo(cliPath, consumer);

    const installedFixture = path.join(
      installedPackageRoot,
      "examples",
      "surface-example-bundle.json",
    );
    const report = await execFileAsync(cliPath, ["report", "--input", path.relative(consumer, installedFixture), "--format", "summary"], { cwd: consumer });
    assert.match(report.stdout, /Claims: 4 \(unknown: 1, verified: 2, stale: 1\)/);
    await exerciseInstalledMcp(cliPath, installedFixture, consumer, "modern");
    await exerciseInstalledMcp(cliPath, installedFixture, consumer, "legacy");
  } finally {
    await rm(workspace, { recursive: true, force: true });
  }
});

async function exerciseInstalledDemo(cliPath: string, cwd: string): Promise<void> {
  await assert.rejects(
    execFileAsync(cliPath, ["console", "--config", "missing.json", "--demo"], { cwd, timeout: 5000 }),
    /--demo runs alone/,
  );
  const store = path.join(cwd, "veritas.claims.json");
  await writeFile(store, "leave this alone");
  await mkdir(path.join(cwd, ".surface", "runs"), { recursive: true });
  await writeFile(path.join(cwd, ".surface", "runs", "latest.json"), '{"private":"ambient-data"}');
  const before = await readdir(cwd);
  const child = spawn(cliPath, ["console", "--demo"], { cwd, stdio: ["ignore", "pipe", "inherit"] });
  const lines = createInterface({ input: child.stdout });
  try {
    const [line] = await once(lines, "line", { signal: AbortSignal.timeout(10000) });
    const url = /^Surface demo running at (http:\/\/127\.0\.0\.1:\d+)$/.exec(line)?.[1];
    assert.ok(url, line);
    const html = await (await fetch(url)).text();
    assert.doesNotMatch(html, /leave this alone|ambient-data|node_modules|storePath/);
    const model = await (await fetch(url + "/api/console-model?run=latest")).json();
    assert.equal(model.claims.length, 5);
    assert.equal(model.producers.length, 3);
    assert.equal(model.collisions[0].id, "claim.build.artifact-digest");
    assert.deepEqual(await (await fetch(url + "/api/runs")).json(), []);
    for (const method of ["POST", "PUT", "DELETE"]) {
      const route = method === "POST" ? "/api/claims" : "/api/claims/test";
      assert.equal((await fetch(url + route, { method })).status, 405);
    }
    assert.equal((await fetch(url + "/api/stream")).status, 404);
    assert.equal(await readFile(store, "utf8"), "leave this alone");
    assert.deepEqual(await readdir(cwd), before);
  } finally {
    lines.close();
    if (child.exitCode === null && child.signalCode === null) {
      const stopped = once(child, "exit");
      child.kill("SIGTERM");
      await stopped;
    }
  }
}

async function exerciseInstalledMcp(
  cliPath: string,
  fixturePath: string,
  cwd: string,
  era: "modern" | "legacy",
): Promise<void> {
  const server = spawn(cliPath, ["mcp", "--input", fixturePath], {
    cwd,
    stdio: ["pipe", "pipe", "pipe"],
  });
  const responses = collectResponses(server.stdout);

  try {
    if (era === "modern") {
      send(server, {
        jsonrpc: "2.0",
        id: 1,
        method: "server/discover",
        params: { _meta: modernMeta() },
      });
      const discover = await responses.next(1);
      assert.deepEqual(discover.result.supportedVersions, ["2026-07-28"]);
      assert.equal(discover.result.resultType, "complete");
    } else {
      send(server, {
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
          protocolVersion: "2025-06-18",
          capabilities: {},
          clientInfo: { name: "surface-packed-smoke", version: "0.0.0" },
        },
      });
      const initialize = await responses.next(1);
      assert.equal(initialize.result.protocolVersion, "2025-06-18");
      send(server, { jsonrpc: "2.0", method: "notifications/initialized" });
    }

    send(server, {
      jsonrpc: "2.0",
      id: 2,
      method: "tools/list",
      params: era === "modern" ? { _meta: modernMeta() } : {},
    });
    const tools = await responses.next(2);
    assert.ok(
      tools.result.tools.some(
        (tool: { name: string }) => tool.name === "surface_summary",
      ),
    );

    send(server, {
      jsonrpc: "2.0",
      id: 3,
      method: "tools/call",
      params: {
        ...(era === "modern" ? { _meta: modernMeta() } : {}),
        name: "surface_summary",
        arguments: {},
      },
    });
    const summary = await responses.next(3);
    assert.equal(summary.result.isError, false);
    assert.match(summary.result.content[0].text, /Kontour Surface report/);

    send(server, {
      jsonrpc: "2.0",
      id: 4,
      method: "resources/read",
      params: {
        ...(era === "modern" ? { _meta: modernMeta() } : {}),
        uri: "ui://surface/trust-panel/summary",
      },
    });
    const resource = await responses.next(4);
    assert.equal(
      resource.result.contents[0].mimeType,
      "text/html;profile=mcp-app",
    );
  } finally {
    server.stdin.end();
    await once(server, "exit");
  }
}

function modernMeta() {
  return {
    "io.modelcontextprotocol/protocolVersion": "2026-07-28",
    "io.modelcontextprotocol/clientCapabilities": {
      extensions: {
        "io.modelcontextprotocol/ui": {
          mimeTypes: ["text/html;profile=mcp-app"],
        },
      },
    },
    "io.modelcontextprotocol/clientInfo": {
      name: "surface-packed-smoke",
      version: "0.0.0",
    },
  };
}

function send(server: ReturnType<typeof spawn>, message: unknown): void {
  server.stdin!.write(`${JSON.stringify(message)}\n`);
}

function collectResponses(stdout: NodeJS.ReadableStream) {
  const byId = new Map<number, any>();
  const waiters = new Map<number, (response: any) => void>();
  const rl = createInterface({ input: stdout });
  rl.on("line", (line) => {
    if (line.trim() === "") return;
    const parsed = JSON.parse(line) as { id?: number };
    if (typeof parsed.id !== "number") return;
    const waiter = waiters.get(parsed.id);
    if (waiter) {
      waiters.delete(parsed.id);
      waiter(parsed);
    } else {
      byId.set(parsed.id, parsed);
    }
  });

  return {
    next(id: number): Promise<any> {
      const existing = byId.get(id);
      if (existing) {
        byId.delete(id);
        return Promise.resolve(existing);
      }
      return new Promise((resolveResponse, reject) => {
        const timer = setTimeout(
          () => reject(new Error(`Timed out waiting for packed MCP response ${id}`)),
          15_000,
        );
        waiters.set(id, (response) => {
          clearTimeout(timer);
          resolveResponse(response);
        });
      });
    },
  };
}

function parsePackJson(output: string): Array<{ filename: string }> {
  const start = output.indexOf("[");
  const end = output.lastIndexOf("]");
  if (start === -1 || end === -1 || end < start) {
    throw new Error(`Could not find npm pack JSON in output:\n${output}`);
  }
  return JSON.parse(output.slice(start, end + 1)) as Array<{ filename: string }>;
}
