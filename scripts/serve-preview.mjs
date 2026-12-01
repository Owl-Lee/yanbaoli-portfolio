import { createReadStream } from "node:fs";
import { realpath, stat } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { output } from "./content-build.mjs";

const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".rsc": "text/x-component; charset=utf-8",
  ".txt": "text/plain; charset=utf-8", ".xml": "application/xml; charset=utf-8",
  ".pdf": "application/pdf", ".svg": "image/svg+xml", ".png": "image/png",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif",
  ".webp": "image/webp", ".avif": "image/avif", ".ico": "image/x-icon",
  ".woff": "font/woff", ".woff2": "font/woff2", ".ttf": "font/ttf",
  ".mp4": "video/mp4", ".webm": "video/webm", ".wasm": "application/wasm",
};

function isInside(base, target) {
  const relative = path.relative(base, target);
  return relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}

// Exported to exercise the real HTTP handler on an ephemeral loopback port.
// The command-line preview always uses 127.0.0.1:4176.
export async function createPreviewServer(directory = output) {
  const base = await realpath(directory instanceof URL ? fileURLToPath(directory) : directory);

  async function resolveFile(filename) {
    if (!isInside(base, filename)) return null;
    try {
      let resolved = await realpath(filename);
      if (!isInside(base, resolved)) return null;
      let info = await stat(resolved);
      if (info.isDirectory()) {
        resolved = await realpath(path.join(resolved, "index.html"));
        if (!isInside(base, resolved)) return null;
        info = await stat(resolved);
      }
      return info.isFile() ? { filename: resolved, size: info.size } : null;
    } catch (error) {
      if (["ENOENT", "ENOTDIR", "EINVAL"].includes(error.code)) return null;
      throw error;
    }
  }

  return createServer((request, response) => {
    response.setHeader("Cache-Control", "no-store");
    response.setHeader("X-Content-Type-Options", "nosniff");
    const sendText = (status, message) => {
      response.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
      response.end(request.method === "HEAD" ? undefined : message);
    };
    async function handle() {
      if (!["GET", "HEAD"].includes(request.method)) {
        response.setHeader("Allow", "GET, HEAD");
        sendText(405, "Method not allowed.");
        return;
      }
      let pathname;
      try { pathname = decodeURIComponent((request.url ?? "/").split(/[?#]/, 1)[0]); }
      catch { sendText(400, "Invalid URL encoding."); return; }
      if (!pathname.startsWith("/") || pathname.includes("\0") || pathname.includes("\\")) {
        sendText(400, "Invalid path.");
        return;
      }
      if (pathname.split("/").some((part) => part === ".." || part === ".")) {
        sendText(403, "Path is outside the preview.");
        return;
      }
      let file = await resolveFile(path.resolve(base, `.${pathname}`));
      let status = 200;
      if (!file) {
        status = 404;
        file = await resolveFile(path.join(base, "404.html"));
      }
      if (!file) { sendText(404, "Page not found."); return; }
      response.writeHead(status, {
        "Content-Type": types[path.extname(file.filename).toLowerCase()] ?? "application/octet-stream",
        "Content-Length": file.size,
      });
      if (request.method === "HEAD") { response.end(); return; }
      const stream = createReadStream(file.filename);
      stream.on("error", (error) => response.destroy(error));
      response.on("close", () => stream.destroy());
      stream.pipe(response);
    }
    handle().catch((error) => {
      console.error(`Preview request failed: ${error.message}`);
      if (!response.headersSent) sendText(500, "Preview server error.");
      else response.destroy(error);
    });
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.length > 2) throw new Error("Preview uses the fixed local address 127.0.0.1:4176; no arguments are supported.");
  try {
    const server = await createPreviewServer();
    server.once("error", (error) => {
      console.error(error.code === "EADDRINUSE"
        ? "Port 4176 is already in use. Stop the existing preview before running pnpm preview; no process was replaced."
        : `Cannot start preview: ${error.message}`);
      process.exitCode = 1;
    });
    server.listen(4176, "127.0.0.1", () => {
      console.log("Static preview: http://127.0.0.1:4176/ (dist/client, no cache). Run pnpm build or pnpm build:preview first; this command does not build or publish.");
    });
    for (const signal of ["SIGINT", "SIGTERM"]) process.once(signal, () => server.close());
  } catch (error) {
    console.error(`Cannot serve dist/client: ${error.message}. Run pnpm build or pnpm build:preview first.`);
    process.exitCode = 1;
  }
}
