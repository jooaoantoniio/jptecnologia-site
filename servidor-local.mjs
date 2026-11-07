// Servidor local do site (sem dependências): serve a pasta site/ em http://localhost:8080.
// Uso, na pasta do projeto:   node servidor-local.mjs            (ou: node servidor-local.mjs site 3000)
// Aplica os mesmos cabeçalhos do site/vercel.json (CSP, cache etc.) e a compressão gzip, como na hospedagem.
// O cache longo (1 ano) do vercel.json NÃO é aplicado aqui, para as edições aparecerem ao recarregar a página.
// Para testar sem os cabeçalhos: defina HEADERS=0.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";

// Compressão gzip dos textos, como a Vercel faz em produção.
const gzip = (req, type, body) => (/text|xml|json|javascript|svg/.test(type) && /gzip/.test(req.headers["accept-encoding"] ?? "") ? [gzipSync(body), { "Content-Encoding": "gzip" }] : [body, {}]);

const root = resolve(process.argv[2] ?? fileURLToPath(new URL("./site", import.meta.url)));
const port = Number(process.argv[3] ?? 8080);
const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".png": "image/png", ".webp": "image/webp", ".ico": "image/x-icon", ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8", ".xml": "application/xml; charset=utf-8", ".json": "application/json",
};

let headerRules = [];
if (process.env.HEADERS !== "0") {
  try {
    const cfg = JSON.parse(await readFile(join(root, "vercel.json"), "utf8"));
    headerRules = cfg.headers ?? [];
  } catch {}
}
const toRegex = (src) => new RegExp("^" + src.replace(/\(\.\*\)/g, ".*").replace(/:path\*/g, ".*") + "$");

createServer(async (req, res) => {
  const url = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let file = normalize(join(root, url));
  if (!file.startsWith(root)) return res.writeHead(403).end();
  try {
    if ((await stat(file)).isDirectory()) file = join(file, "index.html");
  } catch {}
  const extra = {};
  for (const rule of headerRules) if (toRegex(rule.source).test(url)) for (const h of rule.headers) if (h.key.toLowerCase() !== "cache-control") extra[h.key] = h.value;
  extra["Cache-Control"] = "no-store";
  try {
    const type = TYPES[extname(file)] ?? "application/octet-stream";
    const [body, enc] = gzip(req, type, await readFile(file));
    res.writeHead(200, { "Content-Type": type, ...enc, ...extra }).end(body);
  } catch {
    const body = await readFile(join(root, "404.html")).catch(() => "404");
    res.writeHead(404, { "Content-Type": TYPES[".html"], ...extra }).end(body);
  }
}).listen(port, () => console.log(`Site no ar em http://localhost:${port}  (pasta ${root}). Ctrl+C para parar.`));
