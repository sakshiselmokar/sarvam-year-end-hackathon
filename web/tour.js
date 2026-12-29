/* A short, optional introduction. It never opens the microphone. */
(() => {
  'use strict';
  const STORAGE_KEY = 'hunar.tour.seen.v1';
  const $ = selector => document.querySelector(selector);
  const steps = [
    {
      label: 'TEACH', title: 'Start with what you know.',
      body: 'Tap Start voice interview. Explain a skill, then tap Finish & send. Hunar asks a useful follow-up and speaks its reply.',
      example: '“I press one poha flake to check whether it is soft enough.”',
      detail: 'Saaras listens · Sarvam asks · Bulbul speaks', target: '.voice-dock', page: 'capture'
    },
    {
      label: 'SHOW', title: 'Keep the detail a recipe misses.',
      body: 'Add a photo and describe what a learner should notice: the texture, colour or hand position. Your observation stays with the skill.',
      example: '“The flakes are soft, but each one still holds its shape.”',
      detail: 'Photos are references. AI uses your caption, not image recognition.', target: '.capture-photos', page: 'capture'
    },
    {
      label: 'PASS IT ON', title: 'Let someone ask their own questions.',
      body: 'Create the skill card, then open Ask & learn. A learner can speak in another supported language and practise a real decision.',
      example: '“My poha is dry. Should I add a whole glass of water?”',
      detail: 'Answers use the expert’s knowledge. Try it yourself checks understanding.', target: '.voice-dock', page: 'learner'
    }
  ];
  let index = -1;
  let previousFocus = null;
  let focusTarget = null;
  let saved = false;
  let opened = false;
  let interacted = false;
  window.addEventListener('pointerdown', () => { interacted = true; }, { once: true, capture: true });
  window.addEventListener('keydown', () => { interacted = true; }, { once: true, capture: true });

  const dialog = document.createElement('dialog');
  dialog.id = 'hunar-tour';
  dialog.className = 'ht-dialog';
  dialog.setAttribute('aria-labelledby', 'ht-title');
  dialog.setAttribute('aria-describedby', 'ht-description');
  dialog.innerHTML = '<div class="ht-focus-ring" aria-hidden="true"></div><div class="ht-content"></div>';
  document.body.append(dialog);
  const content = dialog.querySelector('.ht-content');
  const ring = dialog.querySelector('.ht-focus-ring');

  function remember() {
    saved = true;
    try { localStorage.setItem(STORAGE_KEY, 'true'); } catch {}
  }

  function close() {
    remember();
    focusTarget = null;
    ring.hidden = true;
    dialog.close();
    if (previousFocus?.isConnected) previousFocus.focus();
  }

  function click(selector) {
    const button = $(selector);
    if (button) button.click();
    return Boolean(button);
  }

  function goTo(page) {
    if (page === 'capture') click('[data-nav="capture"]');
    if (page === 'learner') {
      click('[data-nav="library"]');
      if (click('[data-skill="sample-poha"]')) click('[data-detail-tab="learn"]');
    }
  }

  function positionRing() {
    if (!dialog.open || !focusTarget?.isConnected || index < 0) {
      ring.hidden = true;
      return;
    }
    const rect = focusTarget.getBoundingClientRect();
    ring.hidden = false;
    ring.style.left = `${Math.max(5, rect.left - 7)}px`;
    ring.style.top = `${Math.max(5, rect.top - 7)}px`;
    ring.style.width = `${Math.min(window.innerWidth - 10, rect.width + 14)}px`;
    ring.style.height = `${Math.min(window.innerHeight - 10, rect.height + 14)}px`;
  }

  function cookingSample() {
    close();
    if(window.HunarDemo){window.HunarDemo.start();return;}
    click('[data-nav="library"]');
    click('[data-skill="sample-poha"]');
    $('#main h1')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  function teach() {
    close();
    click('[data-nav="capture"]');
    $('#capture-title')?.focus();
  }

  function showWelcome() {
    index = -1;
    ring.hidden = true;
    content.innerHTML = `
      <button type="button" class="ht-close" data-ht="close" aria-label="Close introduction">×</button>
      <div class="ht-mark" aria-hidden="true">ह</div>
      <p class="ht-eyebrow">HUMAN EXPERIENCE. PASSED ON.</p>
      <h2 id="ht-title">Someone knows.<br>Someone could learn.</h2>
      <p id="ht-description" class="ht-description">Teach a practical skill by voice. Keep its steps and photo cues. Let someone else ask and learn in their own language.</p>
      <div class="ht-three"><span><b>1</b> Speak your know-how</span><span><b>2</b> Show the little details</span><span><b>3</b> Let someone learn</span></div>
      <div class="ht-actions ht-welcome-actions"><button type="button" class="ht-primary" data-ht="tour">Take the 45-second tour</button><button type="button" class="ht-secondary" data-ht="sample">Run the cooking demo</button></div>
      <button type="button" class="ht-skip" data-ht="close">Skip for now</button>`;
    bind();
    content.querySelector('[data-ht="tour"]').focus();
  }

  function showStep(nextIndex) {
    index = Math.max(0, Math.min(steps.length - 1, nextIndex));
    const step = steps[index];
    goTo(step.page);
    focusTarget = $(step.target);
    if (focusTarget) focusTarget.scrollIntoView({ block: 'center', behavior: 'instant' });
    content.innerHTML = `
      <button type="button" class="ht-close" data-ht="close" aria-label="Close quick tour">×</button>
      <div class="ht-progress" aria-label="Step ${index + 1} of ${steps.length}">${steps.map((_, i) => `<span class="${i <= index ? 'is-done' : ''}"></span>`).join('')}</div>
      <p class="ht-eyebrow">${index + 1} OF ${steps.length} · ${step.label}</p>
      <h2 id="ht-title">${step.title}</h2>
      <p id="ht-description" class="ht-description">${step.body}</p>
      <blockquote class="ht-example">${step.example}</blockquote>
      <p class="ht-detail">${step.detail}</p>
      <div class="ht-actions"><button type="button" class="ht-secondary" data-ht="back">${index ? 'Back' : 'Introduction'}</button>${index < steps.length - 1 ? '<button type="button" class="ht-primary" data-ht="next">Next step</button>' : '<button type="button" class="ht-primary" data-ht="teach">Teach my first skill</button>'}</div>
      ${index === steps.length - 1 ? '<button type="button" class="ht-skip" data-ht="sample">Explore the cooking sample</button>' : '<button type="button" class="ht-skip" data-ht="close">Skip tour</button>'}`;
    bind();
    requestAnimationFrame(positionRing);
    content.querySelector(index < steps.length - 1 ? '[data-ht="next"]' : '[data-ht="teach"]').focus();
  }

  function bind() {
    content.querySelectorAll('[data-ht]').forEach(button => button.addEventListener('click', () => {
      const action = button.dataset.ht;
      if (action === 'close') close();
      if (action === 'tour') showStep(0);
      if (action === 'next') showStep(index + 1);
      if (action === 'back') index > 0 ? showStep(index - 1) : showWelcome();
      if (action === 'sample') cookingSample();
      if (action === 'teach') teach();
    }));
  }

  function start() {
    if (dialog.open) return;
    if ($('.voice-dock.is-listening') || $('.voice-start:disabled')) {
      const toast = $('#toast');
      if (toast) {
        toast.className = 'toast';
        toast.textContent = 'Finish your current voice turn, then open the quick tour.';
        setTimeout(() => { toast.textContent = ''; toast.className = ''; }, 4500);
      }
      return;
    }
    previousFocus = document.activeElement;
    dialog.showModal();
    opened = true;
    showWelcome();
  }

  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  dialog.addEventListener('click', event => { if (event.target === dialog) close(); });
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const controls = [...content.querySelectorAll('button:not([disabled])')];
    const first = controls[0], last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  window.addEventListener('resize', positionRing);
  window.addEventListener('scroll', positionRing, true);

  const quickTour = document.createElement('button');
  quickTour.type = 'button';
  quickTour.className = 'ht-quick-tour';
  quickTour.setAttribute('aria-label', 'Open quick tour');
  quickTour.title = 'Quick tour';
  quickTour.innerHTML = '<span class="ht-question" aria-hidden="true">?</span><span class="ht-quick-label">Quick tour</span>';
  quickTour.addEventListener('click', start);
  $('.top-actions')?.prepend(quickTour);
  window.HunarTour = Object.freeze({ start });

  try { saved = localStorage.getItem(STORAGE_KEY) === 'true'; } catch {}
  let hasSavedSkills = false;
  try { hasSavedSkills = (JSON.parse(localStorage.getItem('hunar.skills.v1') || '[]') || []).length > 0; } catch {}
  if (!saved && !hasSavedSkills) setTimeout(() => {
    // Do not interrupt a visitor who has already started interacting.
    if (!opened && !interacted && !document.querySelector('dialog[open]') && !$('#capture-input')) start();
  }, 450);
})();
