(() => {
  const portal   = document.getElementById('portal');
  const finn     = document.getElementById('finn');
  const dialog   = document.getElementById('dialog');
  const dialogText = document.getElementById('dialogText');
  const nextBtn  = document.getElementById('nextBtn');
  const skipBtn  = document.getElementById('skipIntro'); // optional
  const choices  = document.getElementById('choices');
  const goBtn    = document.getElementById('chooseGo');
  const laterBtn = document.getElementById('chooseLater');
  const idleHint = document.getElementById('idleHint');
  const liquid   = document.getElementById('liquid');
  const shootingLayer = document.getElementById('shootingLayer');
  const idleBubble = document.getElementById('idleBubble');

  /* ================== Starfield (twinkle + drift + parallax) ================== */
  const c = document.getElementById('starfield');
  const x = c.getContext('2d');
  const DPR = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  let W, H, STARS = [], parX = 0, parY = 0, rafId;

  function resizeStars() {
    W = c.width = innerWidth * DPR;
    H = c.height = innerHeight * DPR;
    const count = Math.round(220 * (W * H) / (1920 * 1080 * DPR));
    STARS = Array.from({ length: count }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() * 0.16 + 0.02),
      vy: (Math.random() * 0.08 - 0.04),
      r: (Math.random() * 1.6 + 0.3) * DPR,
      phase: Math.random() * Math.PI * 2
    }));
  }
  resizeStars();
  addEventListener('resize', resizeStars);
  addEventListener('pointermove', (e) => {
    parX = (e.clientX / innerWidth  - 0.5) * 10;
    parY = (e.clientY / innerHeight - 0.5) * 10;
  });

  (function starLoop(){
    x.clearRect(0,0,W,H);
    x.fillStyle = 'rgba(200,245,255,.95)';
    for (const s of STARS) {
      s.x += s.vx; s.y += s.vy;
      if (s.x > W) s.x = 0; if (s.x < 0) s.x = W;
      if (s.y > H) s.y = 0; if (s.y < 0) s.y = H;
      const tw = (Math.sin(s.phase += 0.035) + 1) / 2;
      x.globalAlpha = 0.2 + 0.75 * tw;
      x.beginPath(); x.arc(s.x + parX, s.y + parY, s.r, 0, Math.PI * 2); x.fill();
    }
    rafId = requestAnimationFrame(starLoop);
  })();

  /* ================== Shooting stars (DOM, randomized cadence) ================== */
  let cometTO;
  function spawnComet() {
    const i = document.createElement('div');
    i.className = 'comet';
    const y = 40 + Math.random() * (innerHeight * 0.6);
    i.style.top = `${y}px`;
    i.style.left = `${innerWidth + 120}px`;
    shootingLayer.appendChild(i);
    setTimeout(() => i.remove(), 1700);
    cometTO = setTimeout(spawnComet, 3500 + Math.random() * 3000);
  }
  cometTO = setTimeout(spawnComet, 800);

  /* ================== Dialog typing ================== */
  const lines = [
    'Ah… a traveler appears. I am FinnTheDuck.',
    'Long have I searched for you.',
    'Beyond this portal lies my world—will you step through?'
  ];
  let iLine = 0, typing = false, tmr = 0, ended = false;

  /* --- Keep the choice row parked ABOVE the dialog (desktop/laptop) --- */
  function updateChoicesBottom() {
    const frame = document.querySelector('.dialog__frame');
    const choicesEl = document.getElementById('choices');
    if (!frame || !choicesEl) return;

    // Place choices using viewport math (avoids relying on CSS bottom/height)
    const rect = frame.getBoundingClientRect();      // dialog frame box
    const GAP  = 24;                                  // extra clearance above the dialog (covers glow)
    let pxFromBottom = Math.max(0, (innerHeight - rect.top) + GAP);

    // Clamp so it never passes mid-screen even if something goes wild
    const MAX = Math.floor(innerHeight * 0.8);
    pxFromBottom = Math.min(pxFromBottom, MAX);

    choicesEl.style.setProperty('--choices-bottom', pxFromBottom + 'px');
  }
  // Back-compat alias (some calls may use the older name)
  const updateChoiceOffset = updateChoicesBottom;

  function typeLine(text, onDone) {
    typing = true; nextBtn.disabled = true; dialogText.textContent = '';
    let i = 0; clearInterval(tmr);
    tmr = setInterval(() => {
      dialogText.textContent += text.charAt(i++);
      if (i >= text.length) {
        clearInterval(tmr);
        typing = false;
        nextBtn.disabled = false;
        updateChoicesBottom();              // keep row parked above the dialog
        if (onDone) onDone();
      }
    }, 22);
  }

  function showChoices() {
    if (ended) return;
    choices.classList.remove('hidden');
    updateChoicesBottom();                  // ensure correct position when revealed
    startIdleBubbles();
    if (idleHint) {
      idleHint.textContent = 'Use 1 / 2 keys too';
      setTimeout(() => idleHint.textContent = '', 2800);
    }
  }

  nextBtn.addEventListener('click', () => {
    if (typing) return;
    if (iLine < lines.length - 1) {
      iLine++; typeLine(lines[iLine]);
    } else {
      showChoices();
    }
  });

  /* ================== Keyboard helpers ================== */
  addEventListener('keydown', (e) => {
    const k = (e.key || '').toLowerCase();
    if ((k === 'enter' || k === ' ') && !typing && choices.classList.contains('hidden')) nextBtn.click();
    if (k === '1' && !choices.classList.contains('hidden')) goBtn.click();
    if (k === '2' && !choices.classList.contains('hidden')) laterBtn.click();
    if (k === 'escape' || k === 's') { if (skipBtn) skipBtn.click(); }
  });

  function swapFinn(src) {
    const img = new Image();
    img.onload = () => {
      finn.style.transition = 'opacity .35s';
      finn.style.opacity = 0;
      setTimeout(() => { finn.src = src; finn.style.opacity = 1; }, 350);
    };
    img.src = src;
  }

  /* ================== Idle speech bubble ================== */
  const idleLines = [
    'Still deciding? Heh… even fate takes time.',
    'The world beyond won’t vanish, but I might grow impatient…'
  ];
  let idleIdx = 0, idleInterval = null, bubbleHideTO = null, firstIdleTO = null, lastUserAction = Date.now();

  function showIdleBubble(text){
    if (!idleBubble) return;
    idleBubble.textContent = text;
    idleBubble.classList.remove('hidden','show');
    void idleBubble.offsetWidth;
    idleBubble.classList.add('show');
    clearTimeout(bubbleHideTO);
    bubbleHideTO = setTimeout(() => {
      idleBubble.classList.add('hidden');
      idleBubble.classList.remove('show');
    }, 3200);
  }
  function startIdleBubbles(){
    stopIdleBubbles();
    firstIdleTO = setTimeout(() => {
      if (!choices.classList.contains('hidden') && Date.now() - lastUserAction > 2000) {
        showIdleBubble(idleLines[idleIdx++ % idleLines.length]);
      }
    }, 2500);
    idleInterval = setInterval(() => {
      if (!choices.classList.contains('hidden') && Date.now() - lastUserAction > 6000) {
        showIdleBubble(idleLines[idleIdx++ % idleLines.length]);
      }
    }, 12000);
  }
  function stopIdleBubbles(){
    clearInterval(idleInterval); idleInterval = null;
    clearTimeout(bubbleHideTO); clearTimeout(firstIdleTO);
    if (idleBubble){ idleBubble.classList.add('hidden'); idleBubble.classList.remove('show'); }
  }
  ['pointerdown','pointermove','keydown'].forEach(ev =>
    addEventListener(ev, ()=>{ lastUserAction = Date.now(); })
  );

  /* ================== Choices actions ================== */
  function navigateAfterWarp() {
    startWarpTransition();
    setTimeout(() => { window.location.href = 'fourthpage.html'; }, 1950);
  }

  goBtn.addEventListener('click', () => {
    if (ended) return; ended = true;
    goBtn.disabled = true; laterBtn.disabled = true;
    stopIdleBubbles();
    swapFinn('assets/finn2.PNG');
    typeLine('Good… you have courage. Step through the threshold, and behold my world.', navigateAfterWarp);
    choices.classList.add('hidden');
  });

  laterBtn.addEventListener('click', () => {
    if (ended) return;
    goBtn.disabled = true; laterBtn.disabled = true;
    swapFinn('assets/finn3.PNG');
    typeLine('Ah… doubt clouds your heart. Yet the door never closes, traveler. I shall await your return.', () => {
      setTimeout(() => {
        if (!ended) {
          choices.classList.remove('hidden');
          goBtn.disabled = false; laterBtn.disabled = false;
          startIdleBubbles();
          updateChoicesBottom();
        }
      }, 900);
    });
    choices.classList.add('hidden');
    stopIdleBubbles();
  });

  if (skipBtn) {
    skipBtn.addEventListener('click', () => {
      if (ended) return; ended = true;
      choices.classList.add('hidden');
      stopIdleBubbles();
      navigateAfterWarp();
    });
  }

  /* ================== Sequence: portal → Finn → dialog ================== */
  function start() {
    portal.classList.remove('hidden');
    portal.classList.add('show');
    portal.addEventListener('animationend', () => {
      finn.classList.remove('hidden');
      finn.classList.add('show');
      dialog.classList.remove('hidden');
      updateChoicesBottom();                    // once the dialog exists
      typeLine(lines[0], updateChoicesBottom);  // also after the first line types
    }, { once:true });
  }
  start();

  /* Keep offset fresh on resize / font load / dialog changes */
  addEventListener('resize', updateChoicesBottom, { passive:true });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(updateChoicesBottom).catch(()=>{});
  }
  if (window.ResizeObserver) {
    try {
      const ro = new ResizeObserver(updateChoicesBottom);
      const frame = document.querySelector('.dialog__frame');
      if (frame) ro.observe(frame);
      if (dialogText) ro.observe(dialogText);
    } catch(e){}
  }

  /* ================== Cleanup on unload ================== */
  addEventListener('beforeunload', () => {
    cancelAnimationFrame(rafId);
    clearTimeout(cometTO);
    stopIdleBubbles();
    clearInterval(tmr);
  });
})();

/* ================== WARP TRANSITION ================== */
function startWarpTransition() {
  const L = document.getElementById('liquid');
  L.innerHTML = "";
  L.classList.add('active');

  const rays = document.createElement('div');
  rays.className = 'rayburst';
  const vig  = document.createElement('div');
  vig.className  = 'vignette';
  L.appendChild(rays);
  L.appendChild(vig);

  for (let i = 0; i < 6; i++) {
    const r = document.createElement('div');
    r.className = 'ring';
    r.style.animationDelay = `${i * 140}ms`;
    L.appendChild(r);
  }

  const streakCount = 38;
  const W = innerWidth, H = innerHeight, pad = 40;
  for (let i = 0; i < streakCount; i++) {
    const s = document.createElement('div');
    s.className = 'streak';
    const edge = Math.floor(Math.random() * 4);
    let x=0, y=0;
    if (edge === 0){ x = W + pad; y = Math.random()*H*0.8 + H*0.1; }
    if (edge === 1){ x = -pad;   y = Math.random()*H*0.8 + H*0.1; }
    if (edge === 2){ x = Math.random()*W*0.8 + W*0.1; y = -pad; }
    if (edge === 3){ x = Math.random()*W*0.8 + W*0.1; y = H + pad; }
    s.style.left = `${x}px`;
    s.style.top  = `${y}px`;
    s.style.animationDelay = `${(Math.random()*540)|0}ms`;
    L.appendChild(s);
  }
}
