/* Bundles src/ into app.js, app.css and sw.js. `--serve` rebuilds on request at http://localhost:4173. */
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { readFile, writeFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
export async function make() {
  const { version } = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
  await build({ absWorkingDir: root, entryPoints: ['src/main.js'], outfile: 'app.js', bundle: true, minify: true, format: 'iife', target: ['es2022'], define: { VERSION: JSON.stringify(version) }, banner: { js: `/* Field Director ${version}. Built from src/. Do not edit. */` }, legalComments: 'none', logLevel: 'warning' });
  await build({ absWorkingDir: root, entryPoints: ['src/styles/app.css'], outfile: 'app.css', bundle: true, minify: true, logLevel: 'warning' });
  // The worker's cache name follows the content, so any change is a new release and nothing else is.
  const shell = ['index.html', 'app.js', 'app.css', 'manifest.json', 'icon.svg'], hash = createHash('sha256');
  for (const f of shell) hash.update(await readFile(join(root, f)));
  const id = `${version}-${hash.digest('hex').slice(0, 8)}`;
  await writeFile(join(root, 'sw.js'), (await readFile(join(root, 'src/sw.js'), 'utf8')).replace('__RELEASE__', id).replace('__SHELL__', JSON.stringify(shell)));
  return id;
}
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png' };
export function serve(port = 4173, { rebuild = false, base = root } = {}) {
  return new Promise(ok => { const s = createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)), file = join(base, path.endsWith('/') ? path + 'index.html' : path);
    try { if (rebuild && path === '/') await make(); if (!file.startsWith(base) || !(await stat(file)).isFile()) throw 0; res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' }); res.end(await readFile(file)); } catch { res.writeHead(404); res.end('Not found'); }
  }).listen(port, '127.0.0.1', () => ok(s)); });
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { console.log('Built', await make()); if (process.argv.includes('--serve')) { await serve(4173, { rebuild: true }); console.log('http://localhost:4173'); } }
