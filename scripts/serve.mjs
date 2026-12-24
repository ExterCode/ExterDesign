import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const port = Number(process.env.PORT || 4323);
const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".txt": "text/plain; charset=utf-8",
};

const server = http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url || "/", `http://localhost:${port}`);
    let pathname = decodeURIComponent(url.pathname);
    if (pathname === "/") pathname = "/code/examples/";
    const file = path.resolve(root, `.${pathname}`);
    if (!file.startsWith(root)) {
      response.writeHead(403).end("Forbidden");
      return;
    }

    let target = file;
    try {
      const info = await stat(target);
      if (info.isDirectory()) target = path.join(target, "index.html");
    } catch {
      response.writeHead(404).end("Not found");
      return;
    }

    try {
      const info = await stat(target);
      if (!info.isFile()) throw new Error("not a file");
    } catch {
      response.writeHead(404).end("Not found");
      return;
    }

    const ext = path.extname(target).toLowerCase();
    response.writeHead(200, {
      "Content-Type": mime[ext] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    createReadStream(target).pipe(response);
  } catch (error) {
    response.writeHead(500).end("Internal error");
  }
});

server.listen(port, () => {
  console.log(`design examples: http://localhost:${port}/code/examples/`);
  console.log(`design root:     http://localhost:${port}/`);
});
