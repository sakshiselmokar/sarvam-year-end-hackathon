import { mkdir, readFile, writeFile } from 'node:fs/promises';
await mkdir('dist/server', { recursive: true });
const entries = [['/', 'index.html', 'text/html; charset=utf-8'], ['/index.html', 'index.html', 'text/html; charset=utf-8'], ['/style.css', 'style.css', 'text/css; charset=utf-8'], ['/app.js', 'app.js', 'text/javascript; charset=utf-8']];
const assets = {};
for (const [path, file, type] of entries) assets[path] = { body: await readFile('web/' + file, 'utf8'), type };
const api = await readFile('server/api.mjs', 'utf8');
await writeFile('dist/server/index.js', api + '\nconst ASSETS = ' + JSON.stringify(assets) + `;\nexport default { async fetch(request, env) { const path = new URL(request.url).pathname; if (path.startsWith('/api/')) return handleApi(request, env); const asset = ASSETS[path]; if (!asset) return new Response('Not found', {status:404}); return new Response(asset.body, {headers:{'content-type':asset.type,'x-content-type-options':'nosniff','referrer-policy':'strict-origin-when-cross-origin','permissions-policy':'microphone=(self)','cache-control':'no-cache'}}); } };\n`);
console.log('Built portable Cloudflare Worker with embedded frontend assets.');
