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
