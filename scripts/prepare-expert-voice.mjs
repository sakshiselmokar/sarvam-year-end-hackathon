// Regenerate the authored expert sample with a distinct female Bulbul persona.
// Run explicitly with --env-file=.env; never logs credentials.
import {readFile,writeFile} from 'node:fs/promises';
const fixture=JSON.parse(await readFile('web/demo/recipe.json','utf8'));
for(const [codec,rate] of [['wav',16000],['mp3',24000]]) {
  const response=await fetch('https://api.sarvam.ai/text-to-speech',{
    method:'POST',headers:{'content-type':'application/json','api-subscription-key':process.env.SARVAM_API_KEY},
    body:JSON.stringify({text:fixture.expertVoice,language_code:'hi-IN',model:'bulbul:v4-flash',speaker:'roopa_hi_companion',speech_sample_rate:rate,output_audio_codec:codec})
  });
  if(!response.ok)throw new Error(`Voice generation returned ${response.status}`);
  const data=await response.json();if(!data.audios?.[0])throw new Error('Voice generation returned no audio');
  const bytes=Buffer.from(data.audios[0],'base64');await writeFile(`web/demo/expert.${codec}`,bytes);
  console.log(`Female expert ${codec}: ${bytes.length} bytes`);
}
