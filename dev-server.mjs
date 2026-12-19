// Local stand-in for Vercel: serves static files and routes /api/<name> to api/<name>.js
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = resolve(".");
const port = Number(process.env.PORT) || 3000;
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
};

async function handleApi(req, res, name) {
  const file = join(root, "api", `${name}.js`);
  try {
    await stat(file);
  } catch {
    res.writeHead(404).end("Not found");
    return;
  }
  const mod = await import(`${pathToFileURL(file).href}?t=${Date.now()}`);
  const handler = mod[req.method];
  if (!handler) {
    res.writeHead(405).end("Method not allowed");
    return;
  }
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const request = new Request(`http://localhost:${port}${req.url}`, {
    method: req.method,
    headers: req.headers,
    body: ["GET", "HEAD"].includes(req.method) ? undefined : Buffer.concat(chunks),
  });
  const response = await handler(request);
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
}

createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, "http://localhost");
    const api = pathname.match(/^\/api\/([\w-]+)$/);
    if (api) return await handleApi(req, res, api[1]);

    const target = normalize(join(root, pathname === "/" ? "index.html" : decodeURIComponent(pathname)));
    if (!target.startsWith(root) || target.includes("node_modules") || target.includes(".env")) {
      res.writeHead(403).end("Forbidden");
      return;
    }
    const data = await readFile(target);
    res.writeHead(200, { "Content-Type": types[extname(target)] || "application/octet-stream" });
    res.end(data);
  } catch (error) {
    if (!res.headersSent) res.writeHead(error.code === "ENOENT" ? 404 : 500);
    res.end(error.code === "ENOENT" ? "Not found" : "Server error");
    if (error.code !== "ENOENT") console.error(error);
  }
}).listen(port, () => console.log(`Ready on http://localhost:${port}`));
