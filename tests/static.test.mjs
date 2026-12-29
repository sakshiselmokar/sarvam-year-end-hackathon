import test from 'node:test';
import assert from 'node:assert/strict';
import { assetResponse } from '../server/static.mjs';
const asset = { body: btoa('RIFF0123456789'), type: 'audio/wav', encoding: 'base64' };
test('embedded binary assets retain exact bytes and decode once', async () => {
  const cache = new Map();
  const response = assetResponse(asset, new Request('https://example.test/demo.wav'), cache);
  assert.equal(await response.text(), 'RIFF0123456789'); assert.equal(cache.size, 1);
  assert.equal(response.headers.get('content-length'), '14');
  assert.equal(await assetResponse(asset, new Request('https://example.test/demo.wav'), cache).text(), 'RIFF0123456789'); assert.equal(cache.size, 1);
});
test('audio range requests return exact partial content', async () => {
  const response = assetResponse(asset, new Request('https://example.test/demo.wav', { headers: { range: 'bytes=4-7' } }));
  assert.equal(response.status, 206); assert.equal(response.headers.get('content-range'), 'bytes 4-7/14'); assert.equal(response.headers.get('content-length'), '4'); assert.equal(await response.text(), '0123');
});
test('suffix ranges and unsatisfiable ranges are handled', async () => {
  assert.equal(await assetResponse(asset, new Request('https://example.test/demo.wav', { headers: { range: 'bytes=-3' } })).text(), '789');
  const response = assetResponse(asset, new Request('https://example.test/demo.wav', { headers: { range: 'bytes=99-' } }));
  assert.equal(response.status, 416); assert.equal(response.headers.get('content-range'), 'bytes */14');
});
