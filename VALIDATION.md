# Validation · 29 December 2026

## Automated checks

12 focused API tests pass, covering secret non-disclosure, missing key behavior, origin protection, system-message filtering, verbatim source quotes, invalid structured output, grounded Marathi prompts, upstream error redaction, audio decoding, multipart transcription, empty challenge answers and invalid skill-card validation.

## Live Sarvam integration

The opt-in `scripts/live-smoke.mjs` completed successfully using the configured Sarvam account:

| Flow | Result |
| --- | --- |
| Expert interview | Live Hindi follow-up returned |
| Structured extraction | Valid card with 7 steps returned |
| Learner coaching | Live Marathi answer about bleeding print edges returned |
| Practical challenge | Live feedback returned |
| Bulbul speech | Hindi WAV audio returned, 145,964 bytes |
| Saaras transcription | Synthesized Hindi audio transcribed successfully |

The test material was an authored block-printing explanation, not customer data or a real expert recording. The speech round-trip tests API compatibility; it does not measure real-world recognition accuracy or human voice quality.

## Browser checks

The local studio was opened in the in-app browser. The illustrated library, skill details, capture screen and a real source-grounded learner response were inspected. A full authored expert interview was extracted into an eight-step card in the browser; decisions, a live Marathi learner answer and challenge feedback were inspected. JSON export succeeded. The public hosted URL was then opened, showed the configured Sarvam connection, and returned a real grounded learner answer.

## Limits

- No claim of measured WER, latency percentile, hallucination rate or production scale.
- Source quote checks verify literal inclusion; expert review remains necessary for generated instructions.
- Browser microphone permission must be granted by the user. The API speech round-trip does not substitute for testing a physical microphone on the user's device.
- Hosted requests have a best-effort per-isolate limit of 24 AI operations per IP per minute. It is not a global credit quota.

## Cooking demo update

The featured sample, illustration, prewritten expert interview, downloadable example and recording script now use soft poha. A real Sarvam 105B Marathi recovery answer was checked: it rejected adding a whole glass of water and used the source’s one-tablespoon, low-heat, check-again approach. Learner prompting was refined to explain actions naturally rather than transliterating English step headings. The 12 API checks still pass.

## Voice-first and photo-reference update

15 API checks pass, including photo-caption grounding without image-byte transmission and MP3 response MIME validation. The generated WAV preview was verified as mono 24 kHz, 16-bit PCM, 18.64 seconds with a non-zero waveform (RMS about 5,199 on a signed 16-bit scale). A real Bulbul MP3 preview was generated. The browser native MP3 player reported playback advancing, unmuted, readyState 4 and no media error; this does not establish speaker audibility on the user’s device. Mock browser checks covered record→transcribe→auto-send, microphone track cleanup, automatic read toggle, photo retention, captions-only payloads and SVG rejection. Physical microphone input and user device sound require a user check.

A real JPEG test attachment was selected through the browser file chooser, compressed, captioned and saved into the capture draft; its thumbnail and caption were visibly verified. The QA-only attachment was then removed. No cooking-photo recognition was claimed.

## Chrome and introduction checks

Chrome extension connected and the live Sarvam MP3 preview was verified advancing with no media error. The physical mic attempt did not yield a usable transcript: the provider returned an error, so full voice capture is not yet recorded as passed. Browser WebM normalization to 16 kHz PCM WAV, persistent recording retry/download, silence detection, microphone permission timeout/cancellation and recorder-failure cleanup were added. 19 focused checks pass. The first-run introduction and all three real-screen tour steps were visually checked in the local preview. Chrome automated photo selection was blocked by the extension’s file-URL permission; the user was offered manual photo selection. Remaining full Chrome checks will be completed against the updated deployment.

## Prepared cooking walkthrough

The full supplied-media pipeline passed against real Sarvam APIs: Hindi sample WAV transcription → expert follow-up → five-step skill extraction with photo-caption provenance → Marathi question WAV transcription → grounded answer → 413,184-byte MP3 spoken reply. The test is reproducible with `node --env-file=.env scripts/demo-smoke.mjs`. This is a supplied-voice integration test, not a claim of physical microphone success. The new one-click UI removes microphone and photo setup from the first-time demonstration.

## Chrome one-click verification

The prepared demo completed in actual Chrome: supplied Hindi voice was transcribed, interview and skill card were generated, Marathi voice was transcribed, and a grounded answer plus MP3 were produced. Open this skill saved the generated six-step card with the compressed 1000px illustrative photo; the photo gallery was visibly verified. Native direct image/sample WAV loading was inconsistent in that run, so photo rendering was changed to the working fetch→Blob path, native sample playback to MP3, and static assets gained decode caching and byte-range support. Narration now finishes before the next voice begins. These final presentation changes are being retested. 22 focused checks cover the API, microphone cleanup/timeout/silence, WAV interoperability and binary/range serving.

## Final published build · 22:38 IST

Published source `25c9c0d2f0394a5695b36e05887df48c70f3f3a5` was checked in real Chrome. Its full prepared cooking pipeline completed with a five-step card, Marathi answer and spoken MP3. Native expert, learner and final-answer audio all reported readyState 4 and no media error; the sample clips finished and final speech playback advanced past 15 seconds. The illustrative photo loaded successfully. The initial network fetch failed despite bounded automatic retries; pressing Retry live step completed the pipeline. Therefore this run verifies recovery and completion, not an uninterrupted first-click run. Physical microphone success remains unverified. `npm test` passes all three test files (22 focused cases).

The public app is deployed and source pushed. The demo video and final competition submission remain outstanding; see CLAUDE_HANDOFF.md for review, recording and official-rule references.

## Distinct voice update

Regenerated the supplied Hindi expert clip with female Roopa (`roopa_hi_companion`), keeping the male learner sample distinct. Hunar's live reply now explicitly selects female Aparna (`aparna_hi_customer`). A real Marathi reply returned a valid 72,576-byte MP3 with this persona. Automated checks and build pass after the change. Stock personas only; no voice cloning.
