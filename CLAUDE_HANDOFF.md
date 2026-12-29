# Hunar: review and demo-video handoff

Live app: https://hunar-skill-relay.krishnaveni564091.chatgpt.site

Public code: https://github.com/sakshiselmokar/sarvam-year-end-hackathon

## Copy this task to Claude

Review Hunar and help create its hackathon demo video. First read README.md, DEMO_SCRIPT.md, VALIDATION.md, SUBMISSION.md and ASSETS.md in the public repository. Inspect the live app yourself. Report bugs and unsupported claims before proposing changes. Preserve the existing Sarvam integration and keep credentials out of screenshots, recordings and code. Do not deploy changes or submit a competition entry as part of this review.

Hunar passes practical know-how from an expert to a beginner through voice. Our concrete example is cooking: Maa explains in Hindi how to check poha texture and recover a dry batch; a learner asks in Marathi whether to add a whole glass of water. Hunar captures steps, cues and decisions, then answers from that captured skill and speaks the answer. The track is Learn a New Skill.

Start at the homepage's **Try the cooking demo** button. All media are supplied; do not ask the participant to record or find a photo. The flow is supplied Hindi voice → Saaras transcription → Sarvam interview and skill extraction → supplied Marathi voice → grounded coaching → Bulbul spoken response. Then **Open this skill** shows the generated card and photo reference. There is also a quick introduction, microphone capture, photo upload with captions, challenges, editing and export.

Prepare an approximately 90-second video using DEMO_SCRIPT.md. That duration is our editorial choice, not a verified organizer requirement. Capture the real interface with readable text and audible native audio. Show the problem, three demo stages, the practical decision, Marathi spoken answer and the live URL/GitHub at the end. Keep sample labels visible. Compress waiting time transparently if editing; do not fabricate successful responses. Use no added music unless separately authorized.

## Official rules to verify before recording/submitting

Checked 29 December 2026 against:
- https://www.sarvam.ai/year-end-hackathon
- https://www.sarvam.ai/year-end-hackathon/faq
- Registration reference: https://luma.com/b6qvpfh5

The FAQ sets the end at **12 AM IST on 30 December 2026**, midnight between December 29 and 30. Our participant's earlier target is **11 PM on December 29**. A project must fit a track and use at least one Sarvam product. Teams have at most four people; each teammate must have registered before registration closed. Use actual registered details only.

The official site asks for a public repository and tracks products actually used in public code. A README, live link, demo video and Indian-language support can earn points. Leaderboard points are 10% of final scoring; judges review accounts for 90%. The leaderboard update form is **not final submission**: final submission instructions come through organizer Discord, and Discord rules are in its #rules channel.

Discord-specific final form instructions, video length/format limits and any later announcements have **not been independently verified here**. Verify the latest organizer message before representing the video as compliant with every rule. The public pages checked do not specify a mandatory video duration, resolution or soundtrack. Do not invent such requirements.

## Truthfulness and verification boundaries

- Three actual Sarvam integrations: Saaras v4, Sarvam 105B, Bulbul v4 Flash. See server/api.mjs for configured model identifiers.
- Sample voices are original pre-generated Sarvam speech for an authored fictional scenario. They are not a live family interview.
- Distinct role voices: expert/explainer uses female Roopa (`roopa_hi_companion`), learner uses the male Shubh default, and live Hunar replies use female Aparna (`aparna_hi_customer`). Preserve these differences in the video; see ASSETS.md.
- Transcription, interview, extraction, learner reply and final speech generation run live. API failures are visible; completed stages survive Retry live step.
- The poha photo is an AI-generated illustration, not a real uploaded cooking result. Photo captions ground the model; image pixels are not analyzed for doneness.
- A complete supplied-voice flow has passed in real Chrome and in the integration script. Physical microphone capture on this particular device has not been established as passing. Do not claim it was.
- Chrome has shown intermittent network fetch failures; automatic bounded retries and a manual retry are included. A supplied example fallback is explicitly labelled.
- Native audio progress was inspected; device speaker audibility cannot be measured by browser automation. Check audio in the actual exported video.
- Skills persist in this browser's local storage, not in a multi-user cloud account. Source quote checks do not guarantee every generated statement is correct; expert review remains necessary.
- Build and automated checks pass. No benchmark, WER, production scale or zero-hallucination claim is supported.

The source and live app are public. The final competition submission and demo video have **not** been sent or uploaded by Codex. SUBMISSION.md contains the prepared entry text.
