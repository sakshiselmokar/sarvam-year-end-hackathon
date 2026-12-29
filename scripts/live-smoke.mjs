// Opt-in real integration test. Requires SARVAM_API_KEY; never prints it.
import assert from 'node:assert/strict';
import { handleApi } from '../server/api.mjs';
if (!process.env.SARVAM_API_KEY) throw new Error('Set SARVAM_API_KEY first.');
const base = 'http://localhost';
async function api(path, body) { const response = await handleApi(new Request(base + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }), process.env); const result = await response.json(); assert.equal(response.status, 200, JSON.stringify(result)); return result; }
const messages = [{ role: 'user', content: 'I teach block printing. Use prewashed dry cotton. Spread a thin layer of fabric paint on a flat tray. Dip just the carved face of the wooden block. Always print on scrap cotton first. If the edges bleed, use less paint and test again. If a corner is faint, press evenly with your palm, do not rock the block. Lift straight up so the design does not smear. Follow the paint maker instructions for drying and fixing.' }];
const interview = await api('/api/interview', { messages, language: 'hi', skillTitle: 'Block printing' }); console.log('Interview: OK', interview.reply.slice(0, 140));
const extracted = await api('/api/extract', { messages, language: 'en' }); console.log('Extraction: OK', extracted.skill.title, extracted.skill.steps.length, 'steps');
assert.ok(extracted.skill.steps.length); assert.ok(extracted.skill.sourceQuotes.every(q => messages[0].content.includes(q)));
const learned = await api('/api/learn', { skill: extracted.skill, language: 'mr', messages: [{ role: 'user', content: 'The edges of my print are bleeding. What should I change?' }] }); console.log('Learner Marathi: OK', learned.reply.slice(0, 150));
const challenge = await api('/api/challenge', { skill: extracted.skill, language: 'en', answer: 'I would test on scrap cotton first and reduce paint if the edges bleed.' }); console.log('Challenge: OK', challenge.reply.slice(0, 120));
const audioResponse = await handleApi(new Request(base + '/api/speak', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: 'नमस्ते। हुनर में अपना अनुभव बाँटिए।', language: 'hi' }) }), process.env);
assert.equal(audioResponse.status, 200, await (audioResponse.status === 200 ? Promise.resolve('') : audioResponse.text()));
const bytes = await audioResponse.arrayBuffer(); assert.ok(bytes.byteLength > 100); console.log('Bulbul Hindi audio: OK', bytes.byteLength, 'bytes');
const form = new FormData(); form.append('audio', new Blob([bytes], { type: 'audio/wav' }), 'test.wav'); form.append('language', 'hi');
const transcript = await handleApi(new Request(base + '/api/transcribe', { method: 'POST', body: form }), process.env); const data = await transcript.json(); assert.equal(transcript.status, 200, JSON.stringify(data)); assert.ok(data.text); console.log('Saaras roundtrip: OK', data.text);
console.log('All six live Sarvam endpoints passed.');
