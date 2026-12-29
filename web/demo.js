/* A complete example: supplied media, real Sarvam processing, no setup. */
(() => {
  'use strict';
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const dialog = document.createElement('dialog');
  dialog.className = 'hd-dialog';
  dialog.setAttribute('aria-labelledby', 'hd-title');
  dialog.innerHTML = `<div class="hd-top"><span class="hd-brand">ह <b>HUNAR IN ACTION</b></span><button type="button" class="hd-close" aria-label="Close cooking demo">×</button></div>
    <div class="hd-intro"><p class="hd-eyebrow">ONE COOK. A LIFETIME OF LITTLE DECISIONS.</p><h2 id="hd-title">Maa explains poha.<br>You learn what to do.</h2><p>She explains what she knows. Hunar keeps the useful details. You can ask and learn in your own language.</p></div>
    <ol class="hd-progress" aria-label="Demo progress"><li data-hd-stage="1"><b>1</b> Hear the expert</li><li data-hd-stage="2"><b>2</b> Keep the know-how</li><li data-hd-stage="3"><b>3</b> Ask & learn</li></ol>
    <div class="hd-status" role="status" aria-live="polite"><span class="hd-status-dot"></span><span id="hd-status">Ready. Everything you need is already here.</span></div>
    <div class="hd-story"><section class="hd-expert"><div class="hd-photo"><img src="/demo/poha.png" alt="Illustrative sample bowl of poha"><span>AI-GENERATED ILLUSTRATION</span></div><div class="hd-expert-copy"><span class="hd-eyebrow">THE EXPERT · HINDI</span><h3>“A recipe can’t tell you how it should feel.”</h3><p>A supplied sample voice explains the texture check and how to rescue dry poha.</p><audio id="hd-expert-audio" controls preload="auto" src="/demo/expert.wav"></audio><div id="hd-expert-transcript" class="hd-transcript" hidden></div></div></section>
    <section id="hd-interview-section" class="hd-section" hidden><span class="hd-eyebrow">HUNAR ASKS THE NEXT QUESTION</span><p id="hd-interview" class="hd-answer"></p></section>
    <section id="hd-skill-section" class="hd-section" hidden><div class="hd-section-head"><div><span class="hd-eyebrow">EXPERIENCE → A TEACHABLE SKILL</span><h3 id="hd-skill-title">The know-how, kept.</h3></div><span class="hd-live-label">Generated live</span></div><div id="hd-steps" class="hd-steps"></div><div id="hd-decision" class="hd-decision"></div></section>
    <section id="hd-learner-section" class="hd-section" hidden><span class="hd-eyebrow">THE LEARNER · MARATHI</span><h3>A different language. The same know-how.</h3><audio id="hd-learner-audio" controls preload="auto" src="/demo/learner.wav"></audio><p id="hd-question" class="hd-question"></p><div id="hd-reply" class="hd-answer" hidden></div><div id="hd-spoken" hidden><label for="hd-reply-audio">Hunar’s spoken answer · Sarvam Bulbul</label><audio id="hd-reply-audio" controls preload="auto"></audio><a id="hd-download" download="hunar-cooking-answer.mp3">Download spoken answer</a></div></section></div>
    <div id="hd-error" class="hd-error" role="alert" hidden></div><div class="hd-bottom"><p>Sample voices, expert notes and an AI-generated illustrative image are supplied. Transcription, skill extraction and answers run live on Sarvam. No mic or photo upload needed.</p><div class="hd-actions"><button type="button" id="hd-run" class="hd-primary">Run cooking demo</button><button type="button" id="hd-open" class="hd-secondary" hidden>Open this skill</button><button type="button" id="hd-sample" class="hd-link" hidden>Open supplied example instead</button></div></div>`;
  document.body.append(dialog);
  const $ = selector => dialog.querySelector(selector);
  const state = {fixture:null, expertText:'', interview:'', skill:null, question:'', reply:'', audioUrl:null, running:false, complete:false, controller:null, token:0, priorFocus:null, photo:null};

  function show(selector) { $(selector).hidden = false; }
  function status(message, stage = 0) {
    $('#hd-status').textContent = message;
    dialog.classList.toggle('hd-running', state.running);
    dialog.querySelectorAll('[data-hd-stage]').forEach(el => { const n = Number(el.dataset.hdStage); el.classList.toggle('hd-active', n === stage); el.classList.toggle('hd-done', stage > n || state.complete); });
  }
  function pauseAll() { dialog.querySelectorAll('audio').forEach(audio => audio.pause()); }
  async function play(audio) { pauseAll(); try { await audio.play(); } catch { /* Native controls remain available for explicit playback. */ } }
  async function fetchData(path, body, binary = false) {
    const response = await fetch(path, {method:body === undefined?'GET':'POST',headers:body instanceof FormData?{}:{'content-type':'application/json'},body:body === undefined?undefined:body instanceof FormData?body:JSON.stringify(body),signal:state.controller.signal});
    if (!response.ok) { const error = await response.json().catch(()=>({})); throw new Error(error.error || `The live service returned ${response.status}.`); }
    return binary ? response.blob() : response.json();
  }
  async function transcribe(path, language) {
    const response = await fetch(path, {signal:state.controller.signal});
    if (!response.ok) throw new Error('The supplied voice clip could not be loaded.');
    const file = await response.blob();
    const form = new FormData(); form.append('file',file,'hunar-demo.wav');form.append('language',language);
    const result = await fetchData('/api/transcribe',form);
    if (!result.text?.trim()) throw new Error('The voice clip returned no transcript.');
    return result.text;
  }
  function displaySkill(skill) {
    $('#hd-skill-title').textContent = skill.title;
    $('#hd-steps').innerHTML = skill.steps.slice(0,5).map((step,i)=>`<article><span>${i+1}</span><div><h4>${escape(step.title)}</h4><p>${escape(step.detail)}</p></div></article>`).join('');
    const decision = skill.decisions?.[0];
    $('#hd-decision').innerHTML = decision ? `<b>THE LITTLE DECISION THAT MATTERS</b><p><strong>If ${escape(decision.condition)}</strong></p><p>${escape(decision.action)}</p>` : `<b>WHY THE DETAILS MATTER</b><p>${escape(skill.steps[0]?.why || skill.summary)}</p>`;
    show('#hd-skill-section');
  }
  async function run() {
    if(state.running) return;
    if(state.complete) { await play($('#hd-reply-audio')); return; }
    state.controller?.abort(); state.controller = new AbortController();
    const token = ++state.token; state.running = true;
    $('#hd-run').disabled = true; $('#hd-run').textContent = 'Running the live demo…'; $('#hd-error').hidden = true; $('#hd-sample').hidden = true;
    try {
      if(!state.fixture) state.fixture = await fetchData('/demo/recipe.json');
      const fixture = state.fixture;
      const photoNotes = [{caption:fixture.photoCaption,stepIndex:null}];
      if(!state.expertText) {
        status('Saaras is listening to the supplied Hindi explanation…',1);
        state.expertText = await transcribe('/demo/expert.wav',fixture.language || 'hi-IN');
        if(token!==state.token) return;
        $('#hd-expert-transcript').textContent = state.expertText; show('#hd-expert-transcript');
      }
      if(!state.interview) {
        status('Hunar is asking about the detail a recipe would miss…',1);
        const result = await fetchData('/api/interview',{messages:[{role:'user',content:state.expertText}],skillTitle:fixture.title,language:fixture.language || 'hi-IN',photos:photoNotes});
        if(!result.reply) throw new Error('The expert follow-up was empty.');
        if(token!==state.token) return;
        state.interview = result.reply; $('#hd-interview').textContent = result.reply; show('#hd-interview-section');
      }
      if(!state.skill) {
        status('Sarvam is turning the explanation into steps, cues and decisions…',2);
        const result = await fetchData('/api/extract',{messages:[{role:'user',content:state.expertText},{role:'assistant',content:state.interview},{role:'user',content:fixture.expertTranscript}],title:fixture.title,language:'en-IN',photos:photoNotes});
        if(!result.skill?.steps?.length) throw new Error('The generated skill card was incomplete.');
        if(token!==state.token) return;
        state.skill = result.skill; displaySkill(state.skill);
      }
      if(!state.question) {
        status('Now the learner asks a practical question in Marathi…',3);
        pauseAll(); show('#hd-learner-section');
        state.question = await transcribe('/demo/learner.wav',fixture.learnerLanguage || 'mr-IN');
        if(token!==state.token) return;
        $('#hd-question').textContent = state.question;
        play($('#hd-learner-audio'));
      }
      if(!state.reply) {
        status('Hunar is answering from the expert’s captured know-how…',3);
        const result = await fetchData('/api/learn',{skill:state.skill,language:fixture.learnerLanguage || 'mr-IN',messages:[{role:'user',content:state.question}]});
        if(!result.reply) throw new Error('The learner answer was empty.');
        if(token!==state.token) return;
        state.reply = result.reply; $('#hd-reply').textContent=result.reply; show('#hd-reply');
      }
      if(!state.audioUrl) {
        status('Bulbul is giving the learner a spoken answer…',3);
        const blob = await fetchData('/api/speak',{text:state.reply,language:fixture.learnerLanguage || 'mr-IN',format:'mp3'},true);
        if(token!==state.token) return;
        state.audioUrl=URL.createObjectURL(blob); $('#hd-reply-audio').src=state.audioUrl; $('#hd-download').href=state.audioUrl; show('#hd-spoken');
      }
      if(token!==state.token) return;
      state.complete=true; state.running=false;
      status('That is Hunar: someone’s experience becomes someone else’s next step.',3);
      $('#hd-run').textContent='Replay the spoken answer'; $('#hd-run').disabled=false; show('#hd-open');
      await play($('#hd-reply-audio'));
    } catch(error) {
      if(token!==state.token || error.name==='AbortError') return;
      state.running=false; status('The live demo paused. Completed steps are kept.');
      $('#hd-error').textContent=error.message+' Try again to continue this live step.'; show('#hd-error');
      $('#hd-run').textContent='Retry live step';$('#hd-run').disabled=false;
      if(state.fixture?.sampleSkill) show('#hd-sample');
    } finally { if(token===state.token){state.running=false;dialog.classList.remove('hd-running');} }
  }
  async function photoData() {
    if(state.photo) return state.photo;
    const response=await fetch('/demo/poha.png'); if(!response.ok) return null;
    const blob=await response.blob();
    const objectUrl=URL.createObjectURL(blob);
    try {
      const image=await new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=objectUrl;});
      const ratio=Math.min(1,1000/Math.max(image.naturalWidth,image.naturalHeight));
      const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(image.naturalHeight*ratio));
      const context=canvas.getContext('2d');context.fillStyle='#fff';context.fillRect(0,0,canvas.width,canvas.height);context.drawImage(image,0,0,canvas.width,canvas.height);
      state.photo=canvas.toDataURL('image/jpeg',.72);
      if(state.photo.length>1400000)state.photo=canvas.toDataURL('image/jpeg',.45);
      if(state.photo.length>1400000)return null;
    } finally { URL.revokeObjectURL(objectUrl); }
    return state.photo;
  }
  async function openSkill(supplied=false) {
    const skill=supplied?state.fixture?.sampleSkill:state.skill;if(!skill)return;
    $('#hd-open').disabled=true;
    try {
      const dataUrl=await photoData();
      const photos=dataUrl?[{id:'demo-poha',dataUrl,caption:state.fixture.photoCaption,stepIndex:null}]:[];
      const detail={...skill,id:'guided-poha-'+Date.now(),title:skill.title || state.fixture.title,photos,sample:true,art:'poha',expert:'Demo expert (fictional)',demoProvenance:supplied?'supplied-example':'live-processing-of-supplied-example'};
      close();window.dispatchEvent(new CustomEvent('hunar:demo-skill',{detail}));
    } catch { $('#hd-error').textContent='The sample photo could not be loaded. You can still read the skill above.';show('#hd-error'); }
    finally {$('#hd-open').disabled=false;}
  }
  function close() {
    state.controller?.abort();state.token++;state.running=false;pauseAll();dialog.close();
    if(!state.complete){$('#hd-run').disabled=false;$('#hd-run').textContent='Continue cooking demo';status('Your completed steps are kept. Continue when you like.');}
    state.priorFocus?.focus?.();
  }
  function start() {
    if(dialog.open)return;
    const intro=document.querySelector('#hunar-tour');if(intro?.open)intro.close();
    state.priorFocus=document.activeElement;dialog.showModal();
    if(!state.complete){play($('#hd-expert-audio'));run();}else{$('#hd-open').focus();}
  }
  $('.hd-close').addEventListener('click',close);
  $('#hd-run').addEventListener('click',run);
  $('#hd-open').addEventListener('click',()=>openSkill(false));
  $('#hd-sample').addEventListener('click',()=>openSkill(true));
  dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
  window.HunarDemo=Object.freeze({start});
})();
