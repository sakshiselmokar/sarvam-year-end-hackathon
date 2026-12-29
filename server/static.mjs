// Decode embedded assets once per Worker isolate. Avoid per-byte iterator
// allocations, and support the byte ranges requested by native media players.
export function assetResponse(asset, request, cache = new Map()) {
  if (!asset) return new Response('Not found', { status: 404 });
  const headers = new Headers({ 'content-type': asset.type, 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', 'permissions-policy': 'microphone=(self)', 'cache-control': 'no-cache' });
  let body = asset.body;
  let status = 200;
  if (asset.encoding === 'base64') {
    body = cache.get(asset);
    if (!body) {
      const decoded = atob(asset.body);
      body = new Uint8Array(decoded.length);
      for (let i = 0; i < decoded.length; i++) body[i] = decoded.charCodeAt(i);
      cache.set(asset, body);
    }
    const length = body.byteLength;
    headers.set('accept-ranges', 'bytes');
    const range = request.headers.get('range');
    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      let start = 0, end = length - 1;
      if (!match || (!match[1] && !match[2])) return new Response(null, { status: 416, headers: { ...Object.fromEntries(headers), 'content-range': `bytes */${length}` } });
      if (!match[1]) start = Math.max(0, length - Number(match[2]));
      else { start = Number(match[1]); if (match[2]) end = Math.min(end, Number(match[2])); }
      if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start >= length || end < start || (!match[1] && Number(match[2]) === 0)) return new Response(null, { status: 416, headers: { ...Object.fromEntries(headers), 'content-range': `bytes */${length}` } });
      headers.set('content-range', `bytes ${start}-${end}/${length}`);
      body = body.subarray(start, end + 1); status = 206;
    }
    headers.set('content-length', String(body.byteLength));
  }
  return new Response(request.method === 'HEAD' ? null : body, { status, headers });
}
