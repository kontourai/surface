import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { loadMergedConsoleReadModel } from "./merged-read-model.js";
import { buildSurfaceConsoleProjection } from "./projection.js";
import { CONSOLE_SCRIPT } from "./script.js";
import { buildConsoleHtml } from "./shell.js";
import { CONSOLE_CSS } from "./styles.js";

// Take a single snapshot of the installed examples before listening. There is
// no project runtime here, so no store, file watcher, run archive or write API.
export async function startConsoleDemo(): Promise<void> {
  const paths = ["ci", "review", "security"].map((name) =>
    fileURLToPath(new URL(`../../../examples/console-multi-producer/${name}-producer.bundle.json`, import.meta.url)),
  );
  const readModel = await loadMergedConsoleReadModel(paths, { runId: "Read-only demo" });
  const vocab = { projectName: "Did we scan the build we’re shipping?" };
  const consoleModel = buildSurfaceConsoleProjection(readModel, { vocab });
  const html = buildConsoleHtml({ demo: true, vocab, consoleModel });
  const responses = new Map<string, [string, string]>([
    ["/", ["text/html", html]],
    ["/console.js", ["application/javascript", CONSOLE_SCRIPT]],
    ["/console.css", ["text/css", CONSOLE_CSS]],
    ["/api/runs", ["application/json", "[]"]],
    ["/api/read-model", ["application/json", JSON.stringify(readModel)]],
    ["/api/console-model", ["application/json", JSON.stringify(consoleModel)]],
  ]);
  const server = createServer((req, res) => {
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { Allow: "GET, HEAD" }).end();
      return;
    }
    const response = responses.get((req.url ?? "/").split("?")[0]);
    if (!response) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { "Content-Type": response[0] + "; charset=utf-8", "Cache-Control": "no-store" });
    res.end(response[1]);
  });
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Missing demo address");
  console.log(`Surface demo running at http://${address.address}:${address.port}`);
  console.log("Compare the two build digests in Merge collisions. Read-only sample data. Ctrl+C to exit.");
}
