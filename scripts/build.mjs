import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
await mkdir('dist/server', { recursive: true });
const entries = [['/', 'index.html', 'text/html; charset=utf-8'], ['/index.html', 'index.html', 'text/html; charset=utf-8'], ['/style.css', 'style.css', 'text/css; charset=utf-8'], ['/app.js', 'app.js', 'text/javascript; charset=utf-8'], ['/tour.css', 'tour.css', 'text/css; charset=utf-8'], ['/tour.js', 'tour.js', 'text/javascript; charset=utf-8'], ['/demo.css', 'demo.css', 'text/css; charset=utf-8'], ['/demo.js', 'demo.js', 'text/javascript; charset=utf-8'], ['/demo/recipe.json', 'demo/recipe.json', 'application/json; charset=utf-8']];
const assets = {};
for (const [path, file, type] of entries) assets[path] = { body: await readFile('web/' + file, 'utf8'), type };
// Fingerprint asset URLs so an already-open demo never keeps an old UI bundle.
const fingerprint = path => createHash('sha256').update(assets[path].body).digest('hex').slice(0, 12);
for (const path of ['/', '/index.html']) for (const assetPath of ['/style.css', '/app.js', '/tour.css', '/tour.js', '/demo.css', '/demo.js']) assets[path].body = assets[path].body.replaceAll(`"${assetPath}"`, `"${assetPath}?v=${fingerprint(assetPath)}"`);
for (const [path,file,type] of [['/demo/expert.wav','demo/expert.wav','audio/wav'],['/demo/learner.wav','demo/learner.wav','audio/wav'],['/demo/poha.png','demo/poha.png','image/png']]) assets[path]={body:(await readFile('web/'+file)).toString('base64'),type,encoding:'base64'};
assets['/voice-demo.mp3'] = { body: (await readFile('web/voice-demo.mp3')).toString('base64'), type: 'audio/mpeg', encoding: 'base64' };
const api = await readFile('server/api.mjs', 'utf8');
await writeFile('dist/server/index.js', api + '\nconst ASSETS = ' + JSON.stringify(assets) + `;\nexport default { async fetch(request, env) { const path = new URL(request.url).pathname; if (path.startsWith('/api/')) return handleApi(request, env); const asset = ASSETS[path]; if (!asset) return new Response('Not found', {status:404}); const body = asset.encoding === 'base64' ? Uint8Array.from(atob(asset.body), c => c.charCodeAt(0)) : asset.body; return new Response(body, {headers:{'content-type':asset.type,'x-content-type-options':'nosniff','referrer-policy':'strict-origin-when-cross-origin','permissions-policy':'microphone=(self)','cache-control':'no-cache'}}); } };\n`);
console.log('Built portable Cloudflare Worker with embedded frontend assets.');
