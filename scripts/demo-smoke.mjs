// Real API smoke test using supplied, clearly identified sample voices.
// This does not claim to test a physical microphone or speaker audibility.
import { readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { handleApi } from '../server/api.mjs';
const fixture = JSON.parse(await readFile('web/demo/recipe.json', 'utf8'));
async function call(path, body) {
  const response = await handleApi(new Request('http://localhost' + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }), process.env);
  if (!response.ok) throw new Error(path + ': ' + await response.text());
  return path === '/api/speak' ? response.arrayBuffer() : response.json();
}
async function transcribe(name, language) {
  const form = new FormData();
  form.append('file', new Blob([await readFile('web/demo/' + name + '.wav')], { type: 'audio/wav' }), name + '.wav');
  form.append('language', language);
  const response = await handleApi(new Request('http://localhost/api/transcribe', { method: 'POST', body: form }), process.env);
  const result = await response.json();
  assert.equal(response.status, 200, JSON.stringify(result)); assert.ok(result.text?.trim());
  return result.text;
}
const expert = await transcribe('expert', 'hi-IN'); console.log('Hindi voice capture: PASS', expert);
const photos = [{ caption: fixture.photoCaption, stepIndex: null }];
const interview = await call('/api/interview', { messages: [{ role: 'user', content: expert }], skillTitle: fixture.title, language: 'hi-IN', photos }); console.log('Expert follow-up: PASS');
const extracted = await call('/api/extract', { messages: [{ role: 'user', content: expert }, { role: 'assistant', content: interview.reply }, { role: 'user', content: fixture.expertTranscript }], title: fixture.title, language: 'en-IN', photos });
assert.ok(extracted.skill.steps.length); console.log('Skill extraction and photo cue: PASS', extracted.skill.steps.length, 'steps');
const question = await transcribe('learner', 'mr-IN'); console.log('Marathi voice question: PASS', question);
const answer = await call('/api/learn', { messages: [{ role: 'user', content: question }], skill: extracted.skill, language: 'mr-IN' }); console.log('Grounded learner answer: PASS', answer.reply);
const audio = await call('/api/speak', { text: answer.reply, language: 'mr-IN', format: 'mp3' }); assert.ok(audio.byteLength > 1000); console.log('Spoken answer: PASS', audio.byteLength, 'MP3 bytes');
await writeFile('/tmp/hunar-cooking-e2e.json', JSON.stringify({ note: 'Supplied sample voices processed through real Sarvam APIs; no physical microphone claim.', expert, interview: interview.reply, skill: extracted.skill, question, reply: answer.reply, audioBytes: audio.byteLength }, null, 2));
console.log('Complete supplied-voice cooking pipeline passed.');
