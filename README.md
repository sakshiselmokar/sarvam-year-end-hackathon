# Hunar · हुनर

### Teach a skill by voice. Let someone else learn it.

**Hunar turns a person’s practical know-how into a skill someone else can learn by conversation.**

**Example:** Maa explains in Hindi how she checks poha texture. A beginner asks in Marathi what to do when it is dry. Hunar answers from her captured know-how and speaks the answer aloud.

**[Watch the demo video (2 min)](https://github.com/sakshiselmokar/sarvam-year-end-hackathon/blob/main/docs/hunar-demo-video.mp4)** · recorded from the live app, with AI narration and English captions; pauses edited for time.

**Start here:** open the live site and press **Try the cooking demo**. Sample voices, an illustrative photo and the learner question are already supplied. No microphone, photo upload or setup is needed for this walkthrough; Sarvam processes the example live.

Hunar is a voice-first skill-transfer studio built for the **Sarvam Year-End Hackathon 2026**, in the **Learn a New Skill** track.

An expert often knows *when* to change something without being able to write a manual. Hunar interviews them about observable cues, decisions, mistakes and recovery. It turns their answers into an editable skill card, then helps a beginner learn from that specific knowledge.

## One-click demo

For external review and video preparation, read [CLAUDE_HANDOFF.md](CLAUDE_HANDOFF.md), including official rule sources and known verification limits.

Click **Try the cooking demo**. Watch three stages: **Hear the expert → Keep the know-how → Ask & learn**. The supplied Hindi voice is transcribed, a contextual interview question and skill card are generated, then a supplied Marathi learner question receives a grounded spoken answer. Click **Open this skill** to explore the generated card and photo.

Sample media are clearly labelled. The demo does not pretend that a real expert is speaking live or that the image has been visually analyzed.

## Create your own skill

A short first-run introduction explains the three steps: **teach by voice → show a photo cue → let someone learn**. Use **Quick tour** in the header to reopen it; returning users with saved skills are not interrupted.

**[Open the live Hunar studio](https://hunar-skill-relay.krishnaveni564091.chatgpt.site)** · **[Public source](https://github.com/sakshiselmokar/sarvam-year-end-hackathon)**

![Hunar studio library](docs/screenshots/library.jpg)

1. Open the studio and select **Maa’s soft, fluffy poha**, the featured cooking demonstration.
2. Select **Capture a skill** and explain a practical skill by typing or recording a short voice note.
3. Answer the apprentice's follow-up question about a cue, mistake or decision.
4. Select **Create the skill card**. Review the steps, decisions, pitfalls and verbatim source quotes.
5. Select **Ask & learn**, change the conversation language to Hindi or Marathi, and ask what to do when something goes wrong.
6. Select **Try it yourself** for a scenario challenge and grounded feedback.

The sample experts are fictional. Their cards and sample interview are authored examples, clearly marked in the UI. When Sarvam is connected, learner answers and feedback are generated live even for sample cards. Without a connection, sample answers are explicitly labelled prewritten responses.

## What works

- Expert interview with one contextual follow-up question at a time.
- Prominent push-to-talk voice docks on expert and learner screens. Voice mode records, transcribes, sends the turn, and reads the reply automatically; manual recording still allows transcript review. Clips stop at 28 seconds. Browser recordings are normalized to mono 16 kHz WAV before transcription, with a near-silence check. A failed clip stays in the tab for playback, download and retry.
- A real pre-generated Sarvam Hindi preview with native MP3 controls and direct download; live generated replies also have visible replay/download controls.
- Up to four expert reference photos with captions, optional step links, gallery/lightbox, local persistence and JSON export. Photo captions ground AI replies; image pixels are not sent to the language model.
- Structured skill extraction: steps, reasons, decisions, common mistakes, recovery and a scenario challenge.
- Verbatim source quote checks: generated quotes are retained only when they occur in the expert's own messages.
- Skill-grounded learner conversation, including an instruction to acknowledge missing source details.
- English, Hindi and Marathi conversation selection; localized speech output.
- Read-aloud through Bulbul, and practical challenge feedback.
- Editable title, summary and steps; browser-local saved skills.
- JSON export/import and Markdown guide download.
- Responsive, keyboard-accessible studio with original inline SVG illustrations.

## Sarvam at the heart

| Product | Real use in Hunar | Endpoint |
| --- | --- | --- |
| Saaras v4 | Expert and learner voice note transcription | `POST /speech-to-text` |
| Sarvam 105B | Interview, schema-constrained extraction, grounded coaching and feedback | `POST /v1/chat/completions` |
| Bulbul v4 Flash | Read answers aloud in the selected language | `POST /text-to-speech` |

Hunar uses the current APIs directly through a server-side adapter. There is no provider substitution. Model identifiers are configurable using environment variables.

## Run locally

Requires **Node.js 22+**; Node.js 24 is recommended. No npm dependencies are required.

```bash
git clone https://github.com/sakshiselmokar/sarvam-year-end-hackathon.git
cd sarvam-year-end-hackathon
cp .env.example .env
# Put your Sarvam key in .env as SARVAM_API_KEY=...
npm run dev
```

Open [http://localhost:4173](http://localhost:4173). Browser recording works on localhost or an HTTPS deployment.

Alternatively, leave the server key unset and use the sample experience, or enter a personal key in **Settings**. A Settings key stays in the current tab's memory and is sent only to this app's same-origin backend; it is never written to browser storage. A configured server key is never sent to the browser.

## Verify

```bash
npm test
npm run build
# Optional: real integration smoke test, spends a small amount of Sarvam credits
node --env-file=.env scripts/live-smoke.mjs
```

The live smoke test exercises all six application endpoints: interview, extraction, Marathi coaching, challenge feedback, Hindi TTS and transcription of the synthesized Hindi speech. It prints results without printing the API key.

## Architecture

```text
Browser studio (HTML/CSS/JavaScript)
  ├─ MediaRecorder → /api/transcribe → Saaras v4
  ├─ expert conversation → /api/interview → Sarvam 105B
  ├─ expert transcript → /api/extract → structured JSON → quote verification
  ├─ skill card + learner question → /api/learn → Sarvam 105B
  ├─ practical answer → /api/challenge → Sarvam 105B
  └─ localized reply → /api/speak → Bulbul v4 Flash

Skill library → browser localStorage → JSON / Markdown export
```

`server/api.mjs` is a Web-standard Request/Response handler shared by the local Node server and deployed Cloudflare Worker. `scripts/build.mjs` creates a single Worker ES module with the frontend embedded, so the same source runs locally and hosted. The tracked `.openai/hosting.json` declares the Sites project; the deployable entry is `dist/server/index.js`.

## Data and honest limits

- Skills and transcripts are saved in the current browser, not a shared cloud library. Export to move them to another device.
- Recording audio is uploaded to Sarvam for transcription; microphone recordings are held only in the current tab for retry/playback and are cleared on navigation or a new recording; they are not saved to localStorage or a shared database. The bundled Hindi preview is original, pre-generated Bulbul speech, clearly labelled as a preview. Text sent to AI is processed by Sarvam. Do not upload confidential material without permission.
- Source quote matching checks verbatim evidence, not the truth of the expert's claim. Generated steps and explanations still need expert review.
- The language selector changes live conversation and speech language. Existing cards and prewritten sample content are not automatically translated.
- Reference photos are resized in the browser (JPEG/PNG/WebP input, four photos maximum, 8 MB per original and 1.5 MB total encoded after compression). They remain on the device and in exported JSON. AI uses expert-written captions and cannot judge cooking doneness from pixels.
- The MVP supports short push-to-talk voice turns, not full-duplex calls or telephony. It does not clone an expert's voice.
- No real expert recordings, customer transcripts or proprietary Boondi/Gantry code are included. This implementation is new for the hackathon.
- High-risk professional training is outside the intended use. Hunar is a practical knowledge aid, not a certification system.

## Voice and photos demo

Choose **Teach by voice**, allow microphone access, speak a short turn, then tap **Finish & send**. Saaras transcribes, Hunar asks its follow-up, and Bulbul reads it aloud. Use the native audio controls or download the MP3 if automatic playback is blocked. A moving playback timeline does not prove the device speakers are audible.

Attach a reference photo, caption the observable detail (for example, “soft flakes that still hold their shape”), and create the card. The learner can see the photo and ask about the expert’s caption. This is expert-described visual knowledge, not automated image analysis.

## Example skill

Import [the cooking sample card](examples/poha-sample.json) to rehearse the featured demo, or [the live-generated block-printing card](examples/block-printing-captured.json) to explore an additional captured skill. This is generated from an authored demonstration script, not a real expert interview.

## Submission materials

The cooking walkthrough captures the difference between a recipe and practical know-how: a soft-but-intact flake, gradual water adjustment, and an honest limit when poha is already mushy.

See [SUBMISSION.md](SUBMISSION.md) for a paste-ready description, [DEMO_SCRIPT.md](DEMO_SCRIPT.md) for the recording walkthrough, and [VALIDATION.md](VALIDATION.md) for verified checks.

Built by [Sakshi Selmokar](https://github.com/sakshiselmokar). MIT licensed.
