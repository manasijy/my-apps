#!/usr/bin/env node
/**
 * Dependency-free static file server for the compiled `dist/` folder.
 *
 * Usage:
 *   node serve-dist.mjs            # serves ./dist on http://127.0.0.1:4173
 *   node serve-dist.mjs 8080       # custom port
 *   PORT=8080 node serve-dist.mjs  # custom port via env var
 *
 * Uses only Node's built-in modules so recipients of a built `dist/` folder do
 * not need to install anything beyond Node.js itself.
 */

import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = resolve(fileURLToPath(new URL(".", import.meta.url)), "dist");
const port = Number(process.argv[2] || process.env.PORT || 4173);
const host = process.env.HOST || "127.0.0.1";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".map": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".csv": "text/csv; charset=utf-8"
};

function safePath(urlPath) {
  const decoded = decodeURIComponent(urlPath.split("?")[0].split("#")[0]);
  const rel = decoded === "/" ? "index.html" : decoded.replace(/^\/+/, "");
  const full = resolve(join(rootDir, rel));
  if (full !== rootDir && !full.startsWith(rootDir + sep)) return null;
  return full;
}

async function serveFile(res, filePath) {
  const info = await stat(filePath);
  if (!info.isFile()) return false;
  const type = MIME[extname(filePath).toLowerCase()] || "application/octet-stream";
  res.writeHead(200, { "Content-Type": type, "Cache-Control": "no-cache" });
  createReadStream(filePath).pipe(res);
  return true;
}

const server = createServer(async (req, res) => {
  try {
    const target = safePath(req.url || "/");
    if (target) {
      try {
        if (await serveFile(res, target)) return;
      } catch {
        /* not a file — fall through to SPA fallback */
      }
    }
    // SPA fallback to index.html.
    const indexPath = join(rootDir, "index.html");
    try {
      if (await serveFile(res, indexPath)) return;
    } catch {
      /* ignore */
    }
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("404 Not Found — run `npm run build` to create dist/index.html");
  } catch (err) {
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end(`500 Internal Server Error\n${err instanceof Error ? err.message : String(err)}`);
  }
});

server.listen(port, host, () => {
  console.log("");
  console.log("  Extended Voce Fit");
  console.log(`  Serving:  ${rootDir}`);
  console.log(`  Open:     http://${host}:${port}/`);
  console.log("  (Press Ctrl+C to stop)");
  console.log("");
});
