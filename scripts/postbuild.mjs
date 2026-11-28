// After `next build`: moves the Content-Security-Policy tag to the very top of every page,
// so the browser applies the security rules before it loads anything else.
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const outDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "out");
const CSP_RE = /<meta http-equiv="Content-Security-Policy"[^>]*>/;
const CHARSET = '<meta charSet="utf-8"/>';

async function* htmlFiles(dir) {
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(p);
    else if (entry.name.endsWith(".html")) yield p;
  }
}

let count = 0;
for await (const file of htmlFiles(outDir)) {
  let html = await fs.readFile(file, "utf8");
  const tag = html.match(CSP_RE)?.[0];
  if (!tag || !html.includes(CHARSET)) {
    throw new Error(`Security policy tag missing in ${path.relative(outDir, file)}`);
  }
  html = html.replace(tag, "").replace(CHARSET, CHARSET + tag);
  await fs.writeFile(file, html);
  count++;
}
console.log(`Security policy placed first on ${count} pages.`);
