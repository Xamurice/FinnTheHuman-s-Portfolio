// Lightweight starfield with twinkle + gentle parallax (mobile-safe)
(() => {
  const c = document.getElementById('bg'), x = c.getContext('2d');
  let DPR = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  let W = 0, H = 0, CX = 0, CY = 0;
  let stars = [];
  let mouse = { x: 0, y: 0 };

  const STAR_DENSITY = 0.0016;         // screen fraction → number of stars
  const TWINKLE = 0.014;               // twinkle speed
  const MAX_SPEED = 0.02;              // drift speed
  const COMET_CHANCE = 0.0006;

  function resize() {
    DPR = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    W = c.width = Math.floor(innerWidth * DPR);
    H = c.height = Math.floor(innerHeight * DPR);
    CX = W / 2; CY = H / 2;

    const targetCount = Math.floor(W * H * STAR_DENSITY / (DPR * DPR));
    stars = Array.from({ length: targetCount }, () => makeStar());
  }

  function makeStar() {
    const z = Math.random(); // 0..1, depth
    const s = {
      x: Math.random() * W,
      y: Math.random() * H,
      z,                     // depth
      r: (0.8 + Math.random() * 1.8) * (0.2 + z) * DPR, // radius
      a: 0.45 + Math.random() * 0.55,                   // base alpha
      t: Math.random() * Math.PI * 2,                   // twinkle phase
      vx: (Math.random() - 0.5) * MAX_SPEED * (0.3 + z),
      vy: (Math.random() - 0.5) * MAX_SPEED * (0.3 + z)
    };
    return s;
  }

  function step(dt) {
    const parX = (mouse.x - 0.5) * 10 * DPR; // subtle parallax shift
    const parY = (mouse.y - 0.5) * 10 * DPR;

    for (let s of stars) {
      s.x += s.vx * dt + parX * (0.02 + s.z * 0.02);
      s.y += s.vy * dt + parY * (0.02 + s.z * 0.02);
      if (s.x < -10) s.x = W + 10; else if (s.x > W + 10) s.x = -10;
      if (s.y < -10) s.y = H + 10; else if (s.y > H + 10) s.y = -10;
      s.t += TWINKLE * dt * (0.5 + s.z);
    }
  }

  function draw() {
    // deep space + vignette
    x.clearRect(0, 0, W, H);
    const g = x.createRadialGradient(CX, CY, 0, CX, CY, Math.max(W, H) * 0.75);
    g.addColorStop(0, "rgba(5,10,24,0.25)");
    g.addColorStop(1, "rgba(5,8,18,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);

    // stars
    for (let s of stars) {
      const tw = 0.8 + Math.sin(s.t) * 0.2;
      x.globalAlpha = s.a * tw;
      x.fillStyle = "rgba(200,240,255,1)";
      x.beginPath();
      x.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      x.fill();

      // rare tiny comets
      if (Math.random() < COMET_CHANCE * s.z) {
        x.globalAlpha = 0.22 * s.a;
        x.strokeStyle = "rgba(200,240,255,1)";
        x.lineWidth = 1 * DPR;
        x.beginPath();
        x.moveTo(s.x, s.y);
        x.lineTo(s.x - s.vx * 800, s.y - s.vy * 800);
        x.stroke();
      }
    }
    x.globalAlpha = 1;
  }

  // loop
  let last = performance.now();
  function loop(t) {
    const dt = Math.min(50, t - last); last = t;
    step(dt);
    draw();
    requestAnimationFrame(loop);
  }

  // events
  resize();
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', e => {
    mouse.x = e.clientX / innerWidth;
    mouse.y = e.clientY / innerHeight;
  }, { passive: true });

  requestAnimationFrame(loop);
})();
/* === Finn follows the mouse while visible === */
(function () {
  var host = document.querySelector('.pfp-wrap');
  var wrap = document.querySelector('.mascot-wrap');
  if (!host || !wrap) return;

  var target = {x:0, y:0}, cur = {x:0, y:0}, raf = 0;
  var MAX = 56; // max pixels Finn will offset toward the cursor

  function lerp(a,b,t){ return a + (b-a)*t; }

  function tick(){
    raf = 0;
    cur.x = lerp(cur.x, target.x, 0.12);
    cur.y = lerp(cur.y, target.y, 0.12);
    wrap.style.setProperty('--mx', cur.x.toFixed(2)+'px');
    wrap.style.setProperty('--my', cur.y.toFixed(2)+'px');
    if (Math.abs(cur.x-target.x) > 0.2 || Math.abs(cur.y-target.y) > 0.2){
      raf = requestAnimationFrame(tick);
    }
  }

  function onMove(e){
    var r = host.getBoundingClientRect();
    // Anchor slightly toward the bottom-right so the follow feels natural
    var cx = r.left + r.width * 0.65;
    var cy = r.top  + r.height * 0.65;
    var dx = e.clientX - cx;
    var dy = e.clientY - cy;
    var len = Math.hypot(dx,dy) || 1;
    var s = Math.min(MAX, len)/len;   // clamp to MAX px
    target.x = dx * s;
    target.y = dy * s;
    if (!raf) raf = requestAnimationFrame(tick);
  }

  function onEnter(){
    wrap.classList.add('mascot--in');
    host.addEventListener('pointermove', onMove, {passive:true});
  }
  function onLeave(){
    host.removeEventListener('pointermove', onMove);
    target.x = target.y = 0;           // glide back to rest
    if (!raf) raf = requestAnimationFrame(tick);
    setTimeout(function(){ wrap.classList.remove('mascot--in'); }, 40);
  }

  host.addEventListener('pointerenter', onEnter, {passive:true});
  host.addEventListener('pointerleave', onLeave, {passive:true});
})();
