#!/usr/bin/env node
/**
 * Minimal static preview server for guide/dist/.
 * Mirrors GitHub Pages directory behavior: trailing-slash redirects and a
 * custom 404.html with status 404. No dependencies.
 *
 * Usage: node scripts/preview.mjs [--port 4321] [--host 127.0.0.1]
 */

import { createReadStream } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const GUIDE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(GUIDE_ROOT, "dist");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ico": "image/x-icon",
};

function parseArgs(argv) {
  const options = {
    port: Number(process.env.PORT || 4321),
    host: process.env.HOST || "127.0.0.1",
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--port" && argv[i + 1]) {
      options.port = Number(argv[i + 1]);
      i += 1;
    } else if (arg === "--host" && argv[i + 1]) {
      options.host = argv[i + 1];
      i += 1;
    } else if (arg === "--help" || arg === "-h") {
      console.log("Usage: node scripts/preview.mjs [--port 4321] [--host 127.0.0.1]");
      process.exit(0);
    }
  }
  if (!Number.isInteger(options.port) || options.port <= 0) {
    console.error(`Invalid port: ${options.port}`);
    process.exit(1);
  }
  return options;
}

async function safeStat(file) {
  try {
    return await stat(file);
  } catch {
    return null;
  }
}

async function sendFile(request, response, file, status = 200, extraHeaders = {}) {
  const info = await safeStat(file);
  if (!info || !info.isFile()) return false;
  const type = MIME[path.extname(file).toLowerCase()] || "application/octet-stream";
  response.writeHead(status, {
    "Content-Type": type,
    "Content-Length": info.size,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    ...extraHeaders,
  });
  if (request.method === "HEAD") {
    response.end();
  } else {
    createReadStream(file).pipe(response);
  }
  return true;
}

async function handle(request, response) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" });
    response.end("Method Not Allowed\n");
    return;
  }

  let pathname;
  try {
    const url = new URL(request.url || "/", "http://localhost");
    pathname = decodeURIComponent(url.pathname);
  } catch {
    response.writeHead(400);
    response.end("Bad Request\n");
    return;
  }

  if (pathname.includes("\0")) {
    response.writeHead(400);
    response.end("Bad Request\n");
    return;
  }

  // Resolve within dist/ only.
  const relative = pathname.replace(/^\/+/, "");
  const target = path.resolve(DIST, relative);
  const distRoot = path.resolve(DIST);
  if (target !== distRoot && !target.startsWith(distRoot + path.sep)) {
    response.writeHead(403);
    response.end("Forbidden\n");
    return;
  }

  const info = await safeStat(target);
  if (info?.isDirectory()) {
    if (!pathname.endsWith("/")) {
      const url = new URL(request.url || "/", "http://localhost");
      response.writeHead(301, {
        Location: `${url.pathname}/${url.search}`,
        "Cache-Control": "no-store",
      });
      response.end();
      return;
    }
    const indexFile = path.join(target, "index.html");
    if (await sendFile(request, response, indexFile)) return;
  } else if (info?.isFile()) {
    if (await sendFile(request, response, target)) return;
  }

  const notFound = path.join(DIST, "404.html");
  if (await sendFile(request, response, notFound, 404)) return;
  response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  response.end("404 Not Found\n");
}

const options = parseArgs(process.argv.slice(2));
const distInfo = await safeStat(DIST);
if (!distInfo?.isDirectory()) {
  console.error("guide/dist is missing. Run `npm run build` first.");
  process.exit(1);
}
const packageInfo = await readFile(path.join(GUIDE_ROOT, "package.json"), "utf8")
  .then((text) => JSON.parse(text))
  .catch(() => ({ version: "0.0.0" }));

const server = http.createServer((request, response) => {
  handle(request, response).catch((cause) => {
    console.error(cause);
    if (!response.headersSent) response.writeHead(500);
    response.end("Internal Server Error\n");
  });
});

server.on("error", (cause) => {
  console.error(`Preview server failed: ${cause.message}`);
  process.exit(1);
});

server.listen(options.port, options.host, () => {
  console.log(
    `externali guide v${packageInfo.version} preview: http://${options.host}:${options.port}/`,
  );
  console.log("Serving guide/dist/ with 404.html fallback. Press Ctrl+C to stop.");
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
  });
}
