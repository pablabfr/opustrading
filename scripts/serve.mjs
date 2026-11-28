// Serves the built site (the "out" folder) so you can see exactly what will be deployed.
//   npm run build && npm start   ->  http://localhost:3000
import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const outDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "out");
const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain", ".webmanifest": "application/manifest+json",
};
const port = Number(process.env.PORT) || 3000;

http
  .createServer(async (req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p.endsWith("/")) p += "index.html";
    const file = path.join(outDir, p);
    if (!file.startsWith(outDir)) return res.writeHead(403).end();
    try {
      const body = await fs.readFile(file);
      res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-cache" });
      res.end(body);
    } catch {
      try {
        const body = await fs.readFile(path.join(outDir, "404.html"));
        res.writeHead(404, { "Content-Type": types[".html"] }).end(body);
      } catch {
        res.writeHead(404).end("Not found");
      }
    }
  })
  .listen(port, () => console.log(`Site running at http://localhost:${port}`));
