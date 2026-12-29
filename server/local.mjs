import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { handleApi } from './api.mjs';
const assets = { '/demo/expert.mp3': ['demo/expert.mp3', 'audio/mpeg'], '/demo/learner.mp3': ['demo/learner.mp3', 'audio/mpeg'], '/demo.js': ['demo.js', 'text/javascript; charset=utf-8'], '/demo.css': ['demo.css', 'text/css; charset=utf-8'], '/demo/recipe.json': ['demo/recipe.json', 'application/json; charset=utf-8'], '/demo/expert.wav': ['demo/expert.wav', 'audio/wav'], '/demo/learner.wav': ['demo/learner.wav', 'audio/wav'], '/demo/poha.png': ['demo/poha.png', 'image/png'], '/tour.js': ['tour.js', 'text/javascript; charset=utf-8'], '/tour.css': ['tour.css', 'text/css; charset=utf-8'], '/': ['index.html', 'text/html; charset=utf-8'], '/index.html': ['index.html', 'text/html; charset=utf-8'], '/style.css': ['style.css', 'text/css; charset=utf-8'], '/app.js': ['app.js', 'text/javascript; charset=utf-8'], '/voice-demo.wav': ['voice-demo.wav', 'audio/wav'], '/voice-demo.mp3': ['voice-demo.mp3', 'audio/mpeg'] };
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    if (url.pathname.startsWith('/api/')) {
      let size = 0; const chunks = [];
      for await (const chunk of req) { size += chunk.length; if (size > 8 * 1024 * 1024) { res.writeHead(413, { 'content-type': 'application/json' }); res.end(JSON.stringify({ error: 'Request too large.' })); return; } chunks.push(chunk); }
      const request = new Request(url, { method: req.method, headers: req.headers, ...(['GET','HEAD'].includes(req.method) ? {} : { body: Buffer.concat(chunks) }) });
      const response = await handleApi(request, process.env);
      res.writeHead(response.status, Object.fromEntries(response.headers)); res.end(Buffer.from(await response.arrayBuffer())); return;
    }
    const asset = assets[url.pathname];
    if (!asset) { res.writeHead(404); res.end('Not found'); return; }
    const content = await readFile(new URL('../web/' + asset[0], import.meta.url));
    res.writeHead(200, { 'content-type': asset[1], 'content-length': String(content.length), 'x-content-type-options': 'nosniff', 'cache-control': 'no-store' }); res.end(content);
  } catch { res.writeHead(500); res.end('Server error'); }
});
server.listen(Number(process.env.PORT) || 4173, '0.0.0.0', () => console.log(`Hunar is ready: http://localhost:${process.env.PORT || 4173}`));
