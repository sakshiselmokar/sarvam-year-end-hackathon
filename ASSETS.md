# Demo assets and provenance

- `web/demo/poha.png`: original image generated with the built-in ImageGen tool. It is labelled **AI-generated illustration** in the app; it is not evidence of a real expert’s cooking or food safety.
- `web/demo/expert.wav`, `web/demo/learner.wav` and their `.mp3` playback versions: original, pre-generated Sarvam Bulbul v4 Flash speech for the authored Hindi expert explanation and Marathi learner question in `web/demo/recipe.json`.
- `web/voice-demo.mp3` and `web/voice-demo.wav`: original pre-generated Sarvam Hindi introduction.
- App icons and the remaining skill illustrations are original inline SVG code.

## Distinct demo voices

The Hindi expert explanation uses the female `roopa_hi_companion` Bulbul v4 Flash persona. The supplied Marathi learner keeps the original male default `shubh_enhi_ads` voice. Live Hunar answers use the female `aparna_hi_customer` persona (`priya` if explicitly configured for Bulbul v3). These are stock synthetic personas, not cloned family voices. Catalog: https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/voices

## Image prompt

Use case: photorealistic-natural. Asset type: illustrative cooking reference for Hunar, a skill-sharing web app. Create one original close-up food photograph of a simple bowl of homemade Maharashtrian kanda poha: distinct soft yellow flattened rice flakes, a few small onion pieces and green coriander leaves, with a lemon wedge beside a muted terracotta bowl. A wooden spoon lifts a small amount so individual flakes are visible. Natural window light, modest Indian home kitchen atmosphere, warm appetizing realistic texture, uncluttered pale neutral tabletop. Square composition, bowl fully in frame, no people, no text, no logo, no watermarks. This is an illustrative demonstration image, not evidence of actual cooking doneness.

Generated using the built-in ImageGen tool and saved in the project at `web/demo/poha.png`. The original generated PNG was copied into the project without image edits. Browser-local skill sharing compresses it using the same normal photo-upload workflow.
