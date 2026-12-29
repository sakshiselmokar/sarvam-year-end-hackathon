import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

// Exercise the shipped function against a real failure boundary: permission
// succeeds, then MediaRecorder construction fails. The mic must be released.
test('microphone tracks stop when recorder initialization fails', async () => {
  const source = await readFile(new URL('../web/app.js', import.meta.url), 'utf8');
  const implementation = source.split('\n').find(line => line.startsWith('async function record('));
  assert.ok(implementation, 'recording implementation is present');
  let stopped = 0;
  const stream = { getTracks: () => [{ stop: () => stopped++ }] };
  const state = { voiceToken: 0, captureMessages: [], learnerMessages: [], busy: false };
  class BrokenRecorder { static isTypeSupported() { return false; } constructor() { throw new Error('No supported encoder'); } }
  const context = { setTimeout, clearTimeout, state, navigator: { mediaDevices: { getUserMedia: async () => stream } }, window: { MediaRecorder: BrokenRecorder }, MediaRecorder: BrokenRecorder, clearRecording() {}, live: () => true, voiceCurrent: () => true, stopSpeaking() {}, render() {}, toast() {}, $: () => ({ value: 'hi-IN' }) };
  vm.createContext(context);
  vm.runInContext(source.split('\n').find(line => line.startsWith('function requestMicrophone(')), context);
  vm.runInContext(implementation, context);
  await context.record('capture', true);
  assert.equal(stopped, 1);
  assert.equal(state.recordStream, null);
  assert.equal(state.recorder, null);
  assert.equal(state.voiceStatus, 'idle');
});

test('permission timeout releases a microphone that arrives late', async () => {
  const source = await readFile(new URL('../web/app.js', import.meta.url), 'utf8');
  const helper = source.split('\n').find(line => line.startsWith('function requestMicrophone('));
  let resolveMic; let stopped = 0;
  const acquisition = new Promise(resolve => { resolveMic = resolve; });
  const context = { state: { voiceToken: 1 }, navigator: { mediaDevices: { getUserMedia: () => acquisition } }, setTimeout(fn) { queueMicrotask(fn); return 1; }, clearTimeout() {} };
  vm.createContext(context); vm.runInContext(helper, context);
  await assert.rejects(context.requestMicrophone(1), { name: 'MicrophoneTimeout' });
  resolveMic({ getTracks: () => [{ stop: () => stopped++ }] });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(stopped, 1);
});

test('WAV encoder produces interoperable mono 16-bit PCM and clamps peaks', async () => {
  const source = await readFile(new URL('../web/app.js', import.meta.url), 'utf8');
  const context = {}; vm.createContext(context);
  vm.runInContext(source.split('\n').find(line => line.startsWith('function encodePcmWave(')), context);
  const bytes = Buffer.from(context.encodePcmWave(new Float32Array([0, 1, -1, 2, -2]), 16000));
  assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
  assert.equal(bytes.toString('ascii', 8, 12), 'WAVE');
  assert.equal(bytes.readUInt16LE(20), 1); assert.equal(bytes.readUInt16LE(22), 1);
  assert.equal(bytes.readUInt32LE(24), 16000); assert.equal(bytes.readUInt16LE(34), 16);
  assert.equal(bytes.readUInt32LE(40), 10); assert.equal(bytes.length, 54);
  assert.equal(bytes.readInt16LE(46), 32767); assert.equal(bytes.readInt16LE(48), -32768);
  assert.equal(bytes.readInt16LE(50), 32767); assert.equal(bytes.readInt16LE(52), -32768);
});

test('near-silent microphone clips produce an actionable error before an API call', async () => {
  const source = await readFile(new URL('../web/app.js', import.meta.url), 'utf8');
  class Decoder { async decodeAudioData() { return { duration: 1 }; } async close() {} }
  class Offline { constructor() { this.destination = {}; } createBufferSource() { return { connect() {}, start() {} }; } async startRendering() { return { getChannelData: () => new Float32Array(16000) }; } }
  const context = { Blob, window: { AudioContext: Decoder, OfflineAudioContext: Offline } }; vm.createContext(context);
  vm.runInContext(source.split('\n').find(line => line.startsWith('async function normalizeRecording(')), context);
  await assert.rejects(context.normalizeRecording(new Blob(['test'])), /No usable microphone signal/);
});
