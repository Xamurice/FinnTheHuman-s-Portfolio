/* secondpage.js — responsive + UX pass */
(function () {
  if (window.__ftdSecondBoot) return;
  window.__ftdSecondBoot = true;
var IS_NARROW = Math.min(window.innerWidth, window.innerHeight) <= 640;

  /* ---------- helpers ---------- */
  function byId(id) { return document.getElementById(id); }
  function qs(s, r) { return (r || document).querySelector(s); }
  function qsa(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function prefersReduced() {
    try { return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch(e){ return false; }
  }
  var IS_NARROW = Math.min(window.innerWidth, window.innerHeight) <= 640;

  var LOG = "[secondpage]";
  function log(){ try { console.log.apply(console, [LOG].concat([].slice.call(arguments))); } catch(e){} }
  function err(){ try { console.error.apply(console, [LOG].concat([].slice.call(arguments))); } catch(e){} }

  // passive option detection
  var passiveOpt = false;
  try {
    var _opts = Object.defineProperty({}, "passive", { get: function(){ passiveOpt = { passive: true }; }});
    window.addEventListener("test", null, _opts);
    window.removeEventListener("test", null, _opts);
  } catch(e){ passiveOpt = false; }

  // simple storage wrapper
  function setStorage(k, v){
    try { localStorage.setItem(k, v); return; } catch(e){}
    try { sessionStorage.setItem(k, v); } catch(e){}
  }
  function getStorage(k){
    try { var v = localStorage.getItem(k); if (v !== null) return v; } catch(e){}
    try { return sessionStorage.getItem(k); } catch(e){}
    return null;
  }
  function onReady(fn){
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn, false);
    else fn();
  }

  /* -----------------------------------------------------------
   * 0) One-time Intro Modal (IDs OR data-attrs)
   * ----------------------------------------------------------- */
  (function introOnce(){
    var search = "";
    try { search = window.location.search || ""; } catch(e){}
    var URL_FORCE = /(?:\?|&)intro=1(?:&|$)/.test(search);
    var htmlEl = document.documentElement;
    var bodyEl = document.body || document.getElementsByTagName("body")[0];
    var ONBOARD_KEY = (htmlEl && htmlEl.getAttribute("data-onboard-key")) || "ftd_onboarding_done";

    function getModalRefs(){
      var el = byId("introModal") || qs("[data-intro-modal]");
      if (!el) return null;
      return {
        el: el,
        close: byId("introClose") || qs("[data-intro-close]", el),
        confirm: byId("introConfirm") || qs("[data-intro-confirm]", el),
        backdrop: byId("introBackdrop") || qs("[data-intro-backdrop]")
      };
    }
    function showModal(m){
      if (!m || !m.el) return;
      m.el.setAttribute("aria-hidden", "false");
      m.el.style.display = "block";
      if (htmlEl && htmlEl.classList) htmlEl.classList.add("is-intro-open");
    }
    function hideModal(m){
      if (!m || !m.el) return;
      m.el.setAttribute("aria-hidden", "true");
      m.el.style.display = "none";
      if (htmlEl && htmlEl.classList) htmlEl.classList.remove("is-intro-open");
    }
    function commitDone(){
      setStorage(ONBOARD_KEY, "1");
      try {
        var ev = document.createEvent("CustomEvent");
        ev.initCustomEvent("ftd:introDismissed", true, true, {});
        window.dispatchEvent(ev);
      } catch(e){}
    }
    function shouldShow(){
      if (URL_FORCE) return true;
      var attr = null;
      if (htmlEl) attr = htmlEl.getAttribute("data-intro") || htmlEl.getAttribute("data-show-intro");
      if (!attr && bodyEl) attr = bodyEl.getAttribute("data-intro") || bodyEl.getAttribute("data-show-intro");
      if (attr === "1" || attr === "true") return true;
      return getStorage(ONBOARD_KEY) !== "1";
    }
    function bindModal(m){
      function closeAll(e){
        if (e && e.preventDefault) e.preventDefault();
        hideModal(m);
        commitDone();
      }
      if (m.confirm) m.confirm.addEventListener("click", closeAll, false);
      if (m.close) m.close.addEventListener("click", closeAll, false);
      if (m.backdrop) {
        m.backdrop.addEventListener("click", function(e){
          if (e.target === m.backdrop) closeAll(e);
        }, passiveOpt || false);
      }
      document.addEventListener("keydown", function(e){
        e = e || window.event;
        var k = e.key || e.keyCode;
        if (k === "Escape" || k === "Esc" || k === 27) {
          if (htmlEl && htmlEl.classList && htmlEl.classList.contains("is-intro-open")) {
            closeAll(e);
          }
        }
      }, false);
    }
    onReady(function(){
      try {
        var m = getModalRefs();
        if (!m) { log("Intro modal not found; skipping."); return; }
        bindModal(m);
        if (shouldShow()) showModal(m); else hideModal(m);
      } catch (e) { err("Intro init failed:", e && e.message ? e.message : e); }
    });
  })();

  // Remove legacy intro artifacts and make backgrounds click-through
  (function killIntroArtifacts(){
    document.documentElement.classList.remove("prehide-ui");
    var oldIds = ["onboard","introDialog","popFinn","popDock","mascotFinn","mascotBubble"];
    for (var i=0;i<oldIds.length;i++){ var el=document.getElementById(oldIds[i]); if (el&&el.parentNode) el.parentNode.removeChild(el); }

    // hard-remove any old BG/scanline/glitch layers (keep our #bg3d)
    var sels = [
      ".bg-orbs",".bg-aurora",".bg-dust",".stars",".noise",".scanline",".crt",
      ".glitch",".glitch-block",".scanlines",".shader-layer",".spell-layer","#bgStars",
      ".bg-rects",".bg-tiles",".bg-blocks",".screen-vfx",".overlay"
    ];
    for (i=0;i<sels.length;i++){
      var list = document.querySelectorAll(sels[i]);
      for (var j=0;j<list.length;j++){
        if (list[j].id !== "bg3d" && list[j].parentNode) list[j].parentNode.removeChild(list[j]);
      }
    }

    // if anything else slips through, hide it
    var leftovers = document.querySelectorAll("canvas, [class*='bg'], [class*='glitch']");
    for (i=0;i<leftovers.length;i++){
      var n = leftovers[i];
      if (n.id === "bg3d") continue;
      n.style.pointerEvents = "none";
      n.style.opacity = "0";
      n.style.display = "none";
    }

    // WATCH for overlays injected later
    try {
      var looksDecor = /bg|overlay|glitch|scan|rect|tile|grid|noise|crt|shader/i;
      var mo = new MutationObserver(function(muts){
        for (var k=0;k<muts.length;k++){
          var nodes = muts[k].addedNodes || [];
          for (var x=0;x<nodes.length;x++){
            var el = nodes[x];
            if (!el || el.nodeType !== 1) continue;
            if (el.id === "bg3d") continue;
            var idc = (el.id||"")+" "+(el.className||"");
            if (looksDecor.test(idc)) {
              try { el.parentNode && el.parentNode.removeChild(el); } catch(e){}
              continue;
            }
            var cs = window.getComputedStyle ? getComputedStyle(el) : null;
            if (!cs) continue;
            var pos = cs.position;
            if (pos === "fixed" || pos === "absolute") {
              var r = el.getBoundingClientRect();
              var big = r.width > innerWidth * 0.45 && r.height > innerHeight * 0.18;
              var hasBG = cs.backgroundImage !== "none" || (cs.backgroundColor && cs.backgroundColor !== "rgba(0, 0, 0, 0)");
              if (big && hasBG) { el.style.display = "none"; }
            }
          }
        }
      });
      mo.observe(document.documentElement || document.body, { childList:true, subtree:true });
    } catch(e){}
  })();

  // footer year
  (function setYear(){
    var y = byId("y"); if (y) y.textContent = String(new Date().getFullYear());
  })();

  /* -----------------------------------------------------------
   * 1) Reveal-on-appear (nav + hero + any [data-reveal])
   * ----------------------------------------------------------- */
  (function injectRevealCSS(){
    if (byId("ftd-reveal-css")) return;
    var style = document.createElement("style");
    style.id = "ftd-reveal-css";
    style.textContent =
      ".reveal{opacity:0;transform:translateY(10px) scale(.985);filter:saturate(.9)}" +
      ".reveal-on{animation:ftdReveal .58s cubic-bezier(.2,.9,.2,1) both}" +
      "@keyframes ftdReveal{0%{opacity:0;transform:translateY(12px) scale(.985);filter:blur(.3px) saturate(.9)}" +
      "60%{opacity:1;transform:translateY(0) scale(1);filter:blur(0) saturate(1.06)}100%{opacity:1;transform:none;filter:none}}";
    document.head.appendChild(style);
  })();

  (function revealSystem(){
    try {
      var staged = [];
      function stage(el){ if (el && staged.indexOf(el) === -1){ el.classList.add("reveal"); staged.push(el); } }
      stage(qs(".site-header"));
      stage(qs(".cosmic-nav__list"));
      stage(byId("hero-title"));
      stage(byId("roleCycler"));
      var extra = qsa("[data-reveal]");
      for (var i=0;i<extra.length;i++) stage(extra[i]);

      if (!staged.length || prefersReduced() || typeof IntersectionObserver === "undefined") {
        for (var j=0;j<staged.length;j++) staged[j].classList.add("reveal-on");
        return;
      }
      var io = new IntersectionObserver(function(entries){
        for (var k=0;k<entries.length;k++){
          var e = entries[k];
          if (e.isIntersecting) { e.target.classList.add("reveal-on"); io.unobserve(e.target); }
        }
      }, { rootMargin:"0px 0px -10% 0px", threshold:0.1 });

      for (var m=0;m<staged.length;m++) io.observe(staged[m]);

      window.requestAnimationFrame(function(){
        for (var n=0;n<staged.length;n++){
          var r = staged[n].getBoundingClientRect();
          if (r.top < window.innerHeight * 0.85) staged[n].classList.add("reveal-on");
        }
      });
    } catch(e){ err("revealSystem:", e && e.message ? e.message : e); }
  })();

/* -----------------------------------------------------------
 * 2) 3D Universe background — Quiet Galaxy
 * ----------------------------------------------------------- */
(function universeQuietGalaxyClean(){
  if (prefersReduced()) return;
  try { if (window.__cosmoRAF) cancelAnimationFrame(window.__cosmoRAF); } catch(e){}

  var canvas = document.getElementById("bg3d");
  if (!canvas){ canvas = document.createElement("canvas"); canvas.id="bg3d"; document.body.insertBefore(canvas, document.body.firstChild); }
  canvas.style.cssText = "position:fixed;inset:0;z-index:0;pointer-events:none";

  var ctx = canvas.getContext("2d",{alpha:true}); if (!ctx) return;

  var bloomC = document.createElement("canvas"), bloomX = bloomC.getContext("2d");
  var nebC   = document.createElement("canvas"),   nebX   = nebC.getContext("2d");

  ctx.imageSmoothingEnabled = true;            ctx.imageSmoothingQuality = "high";
  bloomX.imageSmoothingEnabled = true;         bloomX.imageSmoothingQuality = "high";
  nebX.imageSmoothingEnabled = true;           nebX.imageSmoothingQuality = "high";

  var IS_MOBILE = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent||"");
  var CFG = {
    densityDiv: IS_MOBILE ? 2100 : 1800,
    farPct: 0.5, midPct: 0.33, nearPct: 0.17,
    arms: 2, turns: 2.3,
    swirlFar:  0.000018, swirlMid: 0.000028, swirlNear: 0.000038,
    twinkle:   0.0010,

    camMouse: 0.08, camScrollPitch: 0.35, camZoomAmt: 0.06,

    hueA: 208, hueB: 318, nebulaStrength: 0, nebulaRes: 0.65, nebulaOctaves: 4, nebulaScale: 1.8,

    bolideMinGap: 7500, bolideMaxGap: 14000, bolideSpeedNear: 0.0036, bolideSpeedFar: 0.0021, bolideLifeFade: 0.015, maxBolides: 2,

    bloomBlur: 8, bloomBase: 0.34, bloomScrollBoost: 0.14, chromaShift: 0.7,

    vjtFar:  IS_MOBILE ? 3 : 6,
    vjtMid:  IS_MOBILE ? 5 : 10,
    vjtNear: IS_MOBILE ? 3 : 6,

    vjtSizeFar:[80,130],  vjtSizeMid:[120,200],  vjtSizeNear:[200,300],
    vjtSpeedFar:0.000010, vjtSpeedMid:0.000016, vjtSpeedNear:0.000024,
    vjtBlurFar:1.4,       vjtBlurMid:0.8,       vjtBlurNear:0.35,
    vjtAlphaFar:0.55,     vjtAlphaMid:0.78,     vjtAlphaNear:0.92,

    vjtSpawnX:[-1.10, 1.10], vjtSpawnY:[-1.10, 1.10],
    vjtKeepX:[-1.20, 1.20],  vjtKeepY:[-1.20, 1.20]
  };

  var DPR=1, W=0, H=0, CX=0, CY=0, time=0;
  var starsFar=[], starsMid=[], starsNear=[], hotNear=[];
  var bolides=[], shootTimer=0;

  var vjtFar=[], vjtMid=[], vjtNear=[], vjtImgs=[];
  (function loadVJTs(){
    var files=["assets/vjt1.PNG","assets/vjt2.PNG","assets/vjt3.PNG","assets/vjt4.PNG","assets/vjt5.PNG"];
    for (var i=0;i<files.length;i++){
      (function(path){
        var im=new Image();
        im.src=path;
        im.onerror=function(){ if(!im.__low){ im.__low=true; im.src=path.replace(".PNG",".png"); } };
        vjtImgs.push(im);
      })(files[i]);
    }
  })();

  var mouseX=0, mouseY=0, camPitch=0, camZoom=1, scrollProg=0, lastY=window.pageYOffset||0, scrollVel=0;

  function rand(a,b){ return a + Math.random()*(b-a); }
  function irand(a,b){ return (a + Math.random()*(b-a))|0; }
  function lerp(a,b,t){ return a + (b-a)*t; }
  function clamp01(v){ return Math.max(0, Math.min(1, v)); }

  function buildNebula(){ nebC.width=nebC.height=1; nebX.clearRect(0,0,1,1); }

  function makeArmStar(layer){
    var arm=(Math.random()*CFG.arms)|0, t=Math.random();
    var base=(arm/CFG.arms)*Math.PI*2 + t*(CFG.turns*Math.PI*2);
    var r = Math.max(0, Math.min(1, t + (Math.random()*0.12-0.06)*(1-t)));
    var th= base + (Math.random()*0.46-0.23)*(1-t);
    var z = layer==="far"?rand(0.9,1.2):layer==="mid"?rand(0.55,0.95):rand(0.30,0.70);
    var s = { r:r, th:th, z:z, w:(layer==="far"?CFG.swirlFar:layer==="mid"?CFG.swirlMid:CFG.swirlNear)*(Math.random()<0.5?-1:1)*(0.85+Math.random()*0.3),
              hue:rand(196,222)+(Math.random()*12-6), tw:rand(0,Math.PI*2), size:rand(0.55,1.6), hot:Math.random()<0.1, squash:rand(0.78,0.90) };
    if (layer==="near" && s.hot) hotNear.push(s);
    return s;
  }

  function makeBolide(){ var near=Math.random()<0.55, z=near?rand(0.32,0.6):rand(0.85,1.15), dir=Math.random()<0.5?-1:1;
    var sp=near?CFG.bolideSpeedNear:CFG.bolideSpeedFar, ang=dir<0?rand(-0.65,-0.4):rand(-2.74,-2.45), c=Math.cos(ang), s=Math.sin(ang);
    return { x:(dir<0?-0.12:1.12), y:rand(0.15,0.85), z:z, vx:sp*c, vy:sp*s, hue:near?rand(200,220):rand(190,210), life:1, near:near }; }

  function pickVJT(){ if (!vjtImgs.length) return null; return vjtImgs[(Math.random()*vjtImgs.length)|0]; }
  function makeVJT(layer){
    var z = layer==="far"?rand(0.9,1.2):layer==="mid"?rand(0.60,0.88):rand(0.32,0.58);
    var img = pickVJT();
    var cfgSize = layer==="far"?CFG.vjtSizeFar : layer==="mid"?CFG.vjtSizeMid : CFG.vjtSizeNear;
    var speed   = layer==="far"?CFG.vjtSpeedFar: layer==="mid"?CFG.vjtSpeedMid: CFG.vjtSpeedNear;
    var blur    = layer==="far"?CFG.vjtBlurFar : layer==="mid"?CFG.vjtBlurMid : CFG.vjtBlurNear;
    var alpha   = layer==="far"?CFG.vjtAlphaFar: layer==="mid"?CFG.vjtAlphaMid: CFG.vjtAlphaNear;
    return {
      img:img,
      x: rand(CFG.vjtSpawnX[0], CFG.vjtSpawnX[1]),
      y: rand(CFG.vjtSpawnY[0], CFG.vjtSpawnY[1]),
      z:z,
      size:rand(cfgSize[0], cfgSize[1]),
      vx:(Math.random()<0.5?-1:1)*speed*(0.7+Math.random()*0.6),
      vy:(Math.random()<0.5?-1:1)*speed*0.6*(0.7+Math.random()*0.6),
      rot:rand(-0.25,0.25), rotSpeed:rand(-0.00018,0.00018),
      bob:rand(0.004,0.012), phase:rand(0,Math.PI*2),
      blur:blur, alpha:alpha, flip:Math.random()<0.5
    };
  }

  function projectStar(s){ var x=Math.cos(s.th)*s.r + mouseX*CFG.camMouse, y=Math.sin(s.th)*s.r*s.squash + mouseY*(CFG.camMouse*0.9);
    var scale=camZoom*(1/(s.z+0.08)); return { x:CX + x*CX*scale, y:CY + y*CY*scale, scale:scale }; }
  function projectXY(pt,z){ var x=pt.x + mouseX*CFG.camMouse, y=pt.y + mouseY*(CFG.camMouse*0.9);
    var scale=camZoom*(1/(z+0.08)); return { x:CX + x*CX*scale, y:CY + y*CY*scale, scale:scale }; }

  function resize(){
    var dpr=Math.min(window.devicePixelRatio||1, IS_MOBILE?1.0:1.25);
    DPR=Math.max(1,dpr);
    W=(window.innerWidth*DPR)|0; H=(window.innerHeight*DPR)|0; canvas.width=W; canvas.height=H;
    canvas.style.width=window.innerWidth+"px"; canvas.style.height=window.innerHeight+"px";
    CX=W*0.5; CY=H*0.5;

    bloomC.width=((W/DPR)*0.85)|0; bloomC.height=((H/DPR)*0.85)|0;

    var AREA=window.innerWidth*window.innerHeight, base=(AREA/CFG.densityDiv)|0;
    var farT=Math.max(18,(base*CFG.farPct)|0), midT=Math.max(14,(base*CFG.midPct)|0), nearT=Math.max(10,(base*CFG.nearPct)|0);
    starsFar.length=0; starsMid.length=0; starsNear.length=0; hotNear.length=0;
    for (var i=0;i<farT;i++) starsFar.push(makeArmStar("far"));
    for (i=0;i<midT;i++)     starsMid.push(makeArmStar("mid"));
    for (i=0;i<nearT;i++)    starsNear.push(makeArmStar("near"));

    vjtFar.length=0; vjtMid.length=0; vjtNear.length=0;
    for (i=0;i<CFG.vjtFar;i++)  vjtFar.push(makeVJT("far"));
    for (i=0;i<CFG.vjtMid;i++)  vjtMid.push(makeVJT("mid"));
    for (i=0;i<CFG.vjtNear;i++) vjtNear.push(makeVJT("near"));

    buildNebula();
    shootTimer = irand(CFG.bolideMinGap, CFG.bolideMaxGap);
  }

  function update(dt){
    time+=dt;
    var h=document.documentElement, max=Math.max(1,h.scrollHeight-h.clientHeight), top=h.scrollTop||0;
    scrollProg=top/max; var y=window.pageYOffset||0; scrollVel+= (y-lastY); lastY=y; scrollVel*=0.9;
    camPitch=camPitch + ((scrollProg-0.5)*CFG.camScrollPitch - camPitch)*0.05;
    camZoom =camZoom  + ( 1+(scrollProg*CFG.camZoomAmt)       - camZoom)*0.05;

    function swirl(list){ for (var i=0;i<list.length;i++){ var s=list[i]; s.th += s.w*dt; s.tw += dt*CFG.twinkle; } }
    swirl(starsFar); swirl(starsMid); swirl(starsNear);

    function advanceVJTs(list){
      var minX=CFG.vjtKeepX[0], maxX=CFG.vjtKeepX[1], minY=CFG.vjtKeepY[0], maxY=CFG.vjtKeepY[1];
      for (var i=0;i<list.length;i++){
        var s=list[i];
        s.x += s.vx*dt; s.y += s.vy*dt; s.rot += s.rotSpeed*dt;
        if (s.x < minX) s.x = maxX; else if (s.x > maxX) s.x = minX;
        if (s.y < minY) s.y = maxY; else if (s.y > maxY) s.y = minY;
      }
    }
    advanceVJTs(vjtFar); advanceVJTs(vjtMid); advanceVJTs(vjtNear);

    shootTimer -= dt;
    if (shootTimer<=0 && bolides.length<CFG.maxBolides){
      bolides.push(makeBolide());
      shootTimer = irand(CFG.bolideMinGap, CFG.bolideMaxGap);
      if (Math.random()<0.18 && bolides.length<CFG.maxBolides) bolides.push(makeBolide());
    }
    for (var j=0;j<bolides.length;j++){ var b=bolides[j]; b.x+=b.vx*dt; b.y+=b.vy*dt; b.life -= CFG.bolideLifeFade*dt/16;
      if (b.life<=0 || b.x<-0.2||b.x>1.2||b.y<-0.2||b.y>1.2){ bolides.splice(j,1); j--; } }
  }

  function drawSkyAndNebula(){
    var hue=Math.round(lerp(CFG.hueA, CFG.hueB, 0.35 + 0.3*Math.sin(time*0.00008)));
    var g=ctx.createRadialGradient(CX,CY,0,CX,CY,Math.max(W,H)*0.9);
    g.addColorStop(0,"hsla("+(hue-100)+",50%,10%,0.16)"); g.addColorStop(1,"rgba(5,8,22,0)");
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  }

  function drawStars(list){
    for (var i=0;i<list.length;i++){
      var s=list[i], p=projectStar(s);
      if (p.x<-50||p.x>W+50||p.y<-50||p.y>H+50) continue;
      var tw=0.78+Math.sin(s.tw)*0.22, r=s.size*p.scale, a=Math.max(0.16,1.05-s.z)*(s.hot?1:0.9);
      ctx.beginPath();
      ctx.fillStyle="hsla("+s.hue+",100%,"+Math.max(60,Math.min(86,66+(1-s.z)*18))+"%,"+(a*tw)+")";
      ctx.shadowBlur=6*tw; ctx.shadowColor="hsla("+s.hue+",100%,70%,"+(0.45*tw)+")";
      ctx.arc(p.x,p.y,r,0,Math.PI*2); ctx.fill();
    }
    ctx.shadowBlur=0; ctx.shadowColor="transparent";
  }

  function drawHotHalos(){
    if (!hotNear.length) return;
    ctx.globalCompositeOperation="lighter";
    var old=ctx.filter;
    for (var i=0;i<hotNear.length;i++){
      var s=hotNear[i], p=projectStar(s), R = (s.size*p.scale)*2.2;
      try{ ctx.filter="blur("+(R*0.55)+"px)"; }catch(e){}
      ctx.beginPath();
      ctx.fillStyle="hsla("+s.hue+",100%,78%,0.22)";
      ctx.arc(p.x,p.y,R,0,Math.PI*2); ctx.fill();
    }
    try{ ctx.filter=old||"none"; }catch(e){}
    ctx.globalCompositeOperation="source-over";
  }

  function projectXY(pt,z){ var x=pt.x + mouseX*CFG.camMouse, y=pt.y + mouseY*(CFG.camMouse*0.9);
    var scale=camZoom*(1/(z+0.08)); return { x:CX + x*CX*scale, y:CY + y*CY*scale, scale:scale }; }

  function drawBolide(b){
    ctx.globalCompositeOperation="lighter";
    var p=projectXY({x:b.x,y:b.y}, b.z), trail=(b.near?260:200)*b.life, w=(b.near?2.2:1.6)+(1-b.z)*2.0;
    var grad=ctx.createLinearGradient(p.x,p.y, p.x-b.vx*trail*W, p.y-b.vy*trail*H);
    grad.addColorStop(0,"hsla("+b.hue+",100%,80%,"+(0.85*b.life)+")"); grad.addColorStop(1,"hsla("+b.hue+",100%,80%,0)");
    ctx.strokeStyle=grad; ctx.lineWidth=w; ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(p.x-b.vx*trail*W,p.y-b.vy*trail*H); ctx.stroke();
    ctx.beginPath(); ctx.fillStyle="hsla("+b.hue+",100%,85%,"+(0.6*b.life)+")";
    ctx.arc(p.x,p.y,(b.near?3.0:2.4)+(1-b.z)*2.6,0,Math.PI*2); ctx.fill();
    ctx.globalCompositeOperation="source-over";
  }

  function drawVJTs(list){
    for (var i=0;i<list.length;i++){
      var s=list[i];
      var bob = Math.sin(time*0.0012 + s.phase) * s.bob;
      var p=projectXY({x:s.x, y:s.y + bob}, s.z);
      var img=s.img;
      if (!img || !img.complete || !img.naturalWidth) continue;

      var ratio = img.naturalHeight / img.naturalWidth;
      var wpx = s.size * p.scale;
      if (wpx < 2) continue;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(s.rot);
      ctx.scale(s.flip?-1:1, 1);
      var old = ctx.filter;
      try { ctx.filter = s.blur>0 ? "blur("+(s.blur*DPR)+"px)" : "none"; } catch(e){}
      ctx.globalAlpha = s.alpha;
      ctx.drawImage(img, -wpx/2, -wpx*ratio/2, wpx, wpx*ratio);
      ctx.globalAlpha = 1;
      try { ctx.filter = old || "none"; } catch(e){}
      ctx.restore();
    }
  }

  function bloom(){
    try{
      bloomX.clearRect(0,0,bloomC.width,bloomC.height);
      bloomX.drawImage(canvas,0,0,bloomC.width,bloomC.height);
      var old=bloomX.filter; try{ bloomX.filter="blur("+CFG.bloomBlur+"px) saturate(130%)"; }catch(e){}
      var strength = CFG.bloomBase + Math.min(1, Math.abs(scrollProg-0.5)*2)*CFG.bloomScrollBoost;
      bloomX.globalAlpha=strength; ctx.globalCompositeOperation="lighter";
      ctx.drawImage(bloomC,0,0,bloomC.width,bloomC.height,0,0,W,H);
      var s=CFG.chromaShift*DPR; ctx.globalAlpha=strength*0.45;
      ctx.drawImage(bloomC,0,0,bloomC.width,bloomC.height, s,0,W,H);
      ctx.drawImage(bloomC,0,0,bloomC.width,bloomC.height,-s,0,W,H);
      ctx.globalAlpha=1; ctx.globalCompositeOperation="source-over"; try{ bloomX.filter=old||"none"; }catch(e){}
    }catch(e){}
  }

  function render(){
    ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,W,H);
    drawSkyAndNebula();
    drawVJTs(vjtFar);  drawStars(starsFar);
    drawVJTs(vjtMid);  drawStars(starsMid);
    drawVJTs(vjtNear); drawStars(starsNear);
    drawHotHalos();
    for (var i=0;i<bolides.length;i++) drawBolide(bolides[i]);
    bloom();
  }

  var lastT=(performance&&performance.now)?performance.now():Date.now();
  function loop(){
    var now=(performance&&performance.now)?performance.now():Date.now();
    var dt=Math.min(50, now-lastT); lastT=now;
    update(dt); render(); window.__cosmoRAF=requestAnimationFrame(loop);
  }

  window.addEventListener("pointermove", function(e){
    var k=1/Math.max(240,Math.min(window.innerWidth,window.innerHeight));
    mouseX=Math.max(-1, Math.min(1, (e.clientX-window.innerWidth/2)*k ));
    mouseY=Math.max(-1, Math.min(1, (e.clientY-window.innerHeight/2)*k ));
  }, {passive:true});
  window.addEventListener("scroll", function(){ var y=window.pageYOffset||0; scrollVel += (y-lastY); lastY=y; }, {passive:true});
  window.addEventListener("resize", resize, {passive:true});
  document.addEventListener("visibilitychange", function(){
    if (document.hidden){ try{ cancelAnimationFrame(window.__cosmoRAF||0);}catch(e){} }
    else { lastT=(performance&&performance.now)?performance.now():Date.now(); window.__cosmoRAF=requestAnimationFrame(loop); }
  });

  resize(); window.__cosmoRAF=requestAnimationFrame(loop);
})();

/* -----------------------------------------------------------
 * 3) HERO text (name morph + role swap)  — mobile uses short list
 * ----------------------------------------------------------- */
(function heroText() {
  var title  = byId("hero-title");
  var nameEl = byId("nameMorph");
  var roleEl = byId("roleCycler");
  if (!title || !nameEl) return;

  // Read words from data-attr (fallback to default)
  function readWords(el, fallback){
    try { return el.dataset && el.dataset.words ? JSON.parse(el.dataset.words) : fallback; }
    catch(e){ return fallback; }
  }
  var fullWords  = readWords(nameEl, ["Finn","FinnTheHuman","Duc"]);
  // Short set removes "FinnTheHuman" for small screens
  var shortWords = fullWords.filter(function(w){ return String(w).toLowerCase() !== "finnthehuman"; });

  var mq = window.matchMedia("(min-width: 900px)");   // laptops/desktop
  var words = mq.matches ? fullWords : shortWords;    // initial pick

  // Keep role list same as before
  var roles = ["3D Artist","2D Artist","Designer","Editor"];
  try { if (roleEl && roleEl.dataset && roleEl.dataset.roles) roles = JSON.parse(roleEl.dataset.roles); } catch(e){}

  var holdMs = 2400;
  try {
    var sp = (nameEl.dataset && nameEl.dataset.speed) || (roleEl && roleEl.dataset && roleEl.dataset.speed);
    if (sp) holdMs = parseInt(sp, 10) || 2400;
  } catch(e){}

  // Make the scramble shorter on narrow screens so it reflows quicker
  var IS_NARROW = !mq.matches;

  var ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  var nameIdx = 0, roleIdx = 0;

  // If the viewport crosses the 900px breakpoint, swap word sets
  function swapWordSetOnBreakpoint(){
    var current = (nameEl.textContent || "").trim();
    words = mq.matches ? fullWords : shortWords;
    // keep the current word if possible
    var i = words.indexOf(current);
    nameIdx = i >= 0 ? i : 0;
  }
  if (mq.addEventListener) mq.addEventListener("change", function(e){
    IS_NARROW = !e.matches;
    swapWordSetOnBreakpoint();
  });
  else if (mq.addListener) mq.addListener(function(e){
    IS_NARROW = !e.matches;
    swapWordSetOnBreakpoint();
  });

  // ---- fitting + scramble (unchanged except duration tweak)
  var baseFontPx = parseFloat((window.getComputedStyle && window.getComputedStyle(title).fontSize) || "48") || 48;
  function fit() {
    title.style.fontSize = baseFontPx + "px";
    var par = title.parentElement || title;
    var maxW = par.getBoundingClientRect().width;
    var need = Math.max(nameEl.scrollWidth, 1);
    if (need > maxW) {
      var ratio = Math.max(0.68, Math.min(1, (maxW - 4) / need));
      title.style.fontSize = Math.floor(baseFontPx * ratio) + "px";
    }
  }

  function scrambleTo(el, to, dur) {
    if (typeof dur !== "number") dur = (prefersReduced() || IS_NARROW) ? 120 : 820;
    el.classList && el.classList.add("no-caret","scrambling","glitch");
    return new Promise(function(res){
      var start = (performance && performance.now ? performance.now() : Date.now());
      function tick(){
        var now = (performance && performance.now ? performance.now() : Date.now());
        var t = Math.max(0, Math.min(1, (now - start) / dur));
        var n = Math.floor(to.length * t);
        var out = "";
        for (var i=0;i<to.length;i++) out += (i<n) ? to[i] : ABC[(Math.random()*ABC.length)|0];
        el.textContent = out;
        if (t < 1) requestAnimationFrame(tick);
        else { el.textContent = to; el.classList && el.classList.remove("glitch","scrambling","no-caret"); res(); }
      }
      requestAnimationFrame(tick);
    });
  }

  function loop() {
    var nextName = words[(nameIdx+1)%words.length];
    var nextRole = roles[(roleIdx+1)%roles.length];

    scrambleTo(nameEl, nextName).then(function(){
      requestAnimationFrame(fit);

      if (roleEl && roleEl.animate) {
        roleEl.animate([{opacity:1,transform:"translateY(0)"},{opacity:0,transform:"translateY(6px)"}],
                       {duration: (prefersReduced()||IS_NARROW)?120:220, easing:"ease", fill:"forwards"});
        setTimeout(function(){
          roleEl.textContent = nextRole;
          roleEl.animate([{opacity:0,transform:"translateY(-6px)"},{opacity:1,transform:"translateY(0)"}],
                         {duration: (prefersReduced()||IS_NARROW)?120:240, easing:"ease", fill:"forwards"});
        }, (prefersReduced()||IS_NARROW)? 60 : 120);
      } else if (roleEl) {
        roleEl.textContent = nextRole;
      }

      nameIdx=(nameIdx+1)%words.length; roleIdx=(roleIdx+1)%roles.length;
      setTimeout(loop, holdMs);
    });
  }

  fit();
  if (window.ResizeObserver) {
    try { new ResizeObserver(fit).observe(byId("hero") || document.body); } catch(e){ window.addEventListener("resize", fit, false); }
  } else { window.addEventListener("resize", fit, false); }
  loop();
})();


  /* -----------------------------------------------------------
   * 4) NAV: underline, burger, smooth anchors
   * ----------------------------------------------------------- */
  (function navActive() {
    var nav  = qs(".cosmic-nav");
    var list = qs(".cosmic-nav__list");
    var indicator = qs(".nav-indicator") || qs(".cosmic-nav__indicator") || qs(".nav-comet");
    var burger = qs(".nav-burger");
    if (!nav || !list || !indicator) return;

    if (indicator.parentElement !== list) {
      list.appendChild(indicator);
      indicator.style.bottom = "6px";
      indicator.style.left = "0";
    }

    var links = qsa(".cosmic-nav__list .cosmic-link, .nav-menu--center .nav-pill");

    function isStacked() {
      var cs = window.getComputedStyle ? window.getComputedStyle(list) : null;
      return (cs && cs.flexDirection === "column") || list.classList.contains("open");
    }

    function withoutTransition(fn) {
      var prev = indicator.style.transition;
      indicator.style.transition = "none";
      fn(); indicator.offsetWidth; // reflow
      indicator.style.transition = prev || "transform .26s cubic-bezier(.2,.9,.2,1), width .26s ease, opacity .2s ease";
    }

    function moveIndicatorTo(link, immediate){
      if (!link || !indicator) return;
      if (isStacked()) { indicator.style.opacity = "0"; return; }
      var target = link.querySelector("span") || link;
      var ulRect = list.getBoundingClientRect();
      var r = target.getBoundingClientRect();
      var w = Math.max(36, Math.round(r.width));
      var x = Math.round((r.left + r.width/2) - ulRect.left - w/2);
      var apply = function(){
        indicator.style.transform = "translateX(" + x + "px)";
        indicator.style.width = w + "px";
        indicator.style.opacity = "1";
      };
      if (immediate) withoutTransition(apply); else apply();
    }

    for (var i=0;i<links.length;i++){
      (function(a){
        a.addEventListener("mouseenter", function(){ moveIndicatorTo(a); });
        a.addEventListener("focus", function(){ moveIndicatorTo(a); });
      })(links[i]);
    }

    var sections = qsa("section[id]");
    var linkMap = {}; // id -> anchor
    for (var j=0;j<links.length;j++) linkMap[links[j].getAttribute("href") || ""] = links[j];
    var current = null;

    var useIO = (typeof IntersectionObserver !== "undefined");
    if (useIO) {
      var io = new IntersectionObserver(function(entries){
        for (var k=0;k<entries.length;k++){
          var entry = entries[k];
          if (!entry.isIntersecting) continue;
          var id = "#" + entry.target.id;
          var a = linkMap[id];
          if (!a || a === current) continue;
          if (current) current.classList.remove("is-active");
          a.classList.add("is-active");
          current = a;
          moveIndicatorTo(a);
        }
      }, { rootMargin:"-35% 0px -55% 0px", threshold:[0,0.5,1] });
      for (var m=0;m<sections.length;m++) io.observe(sections[m]);
    }

    window.requestAnimationFrame(function(){
      var first = linkMap["#hero"] || links[0];
      if (first && !first.classList.contains("is-active")) first.classList.add("is-active");
      current = first || links[0];
      moveIndicatorTo(current, true);
      if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
        document.fonts.ready.then(function(){ moveIndicatorTo(current, true); });
      }
    });

    function rerun(){ moveIndicatorTo(current || links[0], true); }
    window.addEventListener("resize", rerun, passiveOpt);
    window.addEventListener("orientationchange", rerun, passiveOpt);

    if (burger) {
      var menuEl = byId(burger.getAttribute("aria-controls")) || list;
      burger.addEventListener("click", function(){
        var open = burger.getAttribute("aria-expanded") === "true";
        burger.setAttribute("aria-expanded", String(!open));
        if (menuEl) menuEl.classList.toggle("open", !open);
        moveIndicatorTo(current || links[0], true);
      });
      for (var n=0;n<links.length;n++){
        links[n].addEventListener("click", function(){
          burger.setAttribute("aria-expanded", "false");
          if (menuEl) menuEl.classList.remove("open");
          moveIndicatorTo(current || this, true);
        });
      }
    }

    function scrollToHash(hash) {
      var id = (hash || "").replace(/^#/, "");
      var target = byId(id);
      if (!target) return;
      var header = qs(".site-header");
      var headerH = (header ? header.getBoundingClientRect().height : 64) + 12;
      var y = target.getBoundingClientRect().top + window.pageYOffset - headerH;
      try { window.scrollTo({ top: y, behavior: "smooth" }); }
      catch(e){ window.scrollTo(0, y); }
    }
    for (var p=0;p<links.length;p++){
      (function(a){
        a.addEventListener("click", function(e){
          var href = a.getAttribute("href") || "";
          if (href.indexOf("#") !== 0) return;
          e.preventDefault();
          scrollToHash(href);
        });
      })(links[p]);
    }
    window.addEventListener("hashchange", function(){ if (location.hash) scrollToHash(location.hash); });
  })();

  /* -----------------------------------------------------------
   * 5) Back-to-top + scroll progress
   * ----------------------------------------------------------- */
  (function backToTop() {
    var bar = qs(".scrollbar__bar"), toTop = byId("toTop");
    function onScroll() {
      var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
      var p = max ? (h.scrollTop / max) * 100 : 0;
      if (bar)  bar.style.width = p + "%";
      if (toTop) toTop.classList.toggle("show", h.scrollTop > 400);
    }
    window.addEventListener("scroll", onScroll, passiveOpt);
    onScroll();
    if (toTop) toTop.addEventListener("click", function(){
      try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch(e){ window.scrollTo(0,0); }
    });
  })();

  /* -----------------------------------------------------------
   * 6) Micro-interactions (tilt + ripple)
   * ----------------------------------------------------------- */
  (function micro() {
    if (!prefersReduced()) {
      var els = qsa("[data-tilt]"); var max = 10;
      for (var i=0;i<els.length;i++){
        (function(el){
          el.style.transformStyle = "preserve-3d";
          el.addEventListener("pointermove", function(e){
            var r = el.getBoundingClientRect();
            var px = (e.clientX - r.left) / r.width - 0.5;
            var py = (e.clientY - r.top) / r.height - 0.5;
            var rx = (py * max).toFixed(2), ry = (-px * max).toFixed(2);
            el.style.transform = "perspective(600px) rotateX(" + rx + "deg) rotateY(" + ry + "deg) translateZ(0)";
          }, passiveOpt);
          el.addEventListener("pointerleave", function(){
            el.style.transform = "perspective(600px) rotateX(0) rotateY(0) translateZ(0)";
          });
        })(els[i]);
      }
    }
    var rip = qsa("[data-ripple]");
    for (var j=0;j<rip.length;j++){
      (function(el){
        if (!el.style.position) el.style.position = "relative";
        el.style.overflow = "hidden";
        el.addEventListener("click", function(e){
          var r = el.getBoundingClientRect(); var d = Math.max(r.width, r.height);
          var x = e.clientX - r.left - d / 2; var y = e.clientY - r.top - d / 2;
          var s = document.createElement("span");
          s.style.position = "absolute"; s.style.left = x + "px"; s.style.top = y + "px";
          s.style.width = d + "px"; s.style.height = d + "px"; s.style.borderRadius = "50%";
          s.style.background = "rgba(186,240,255,.35)"; s.style.transform = "scale(0)"; s.style.opacity = "0.8";
          s.style.pointerEvents = "none"; s.style.filter = "blur(2px)";
          s.style.transition = "transform .45s ease, opacity .55s ease";
          el.appendChild(s);
          requestAnimationFrame(function(){ s.style.transform = "scale(1)"; s.style.opacity = "0"; });
          var cleanup = function(){ if (s && s.parentNode) s.parentNode.removeChild(s); };
          s.addEventListener("transitionend", cleanup);
          setTimeout(cleanup, 700);
        });
      })(rip[j]);
    }
  })();

  /* -----------------------------------------------------------
   * 7) Works filter
   * ----------------------------------------------------------- */
  (function worksFilter() {
    var chips = qsa(".chip[data-filter]"), cards = qsa(".work[data-type]");
    if (!chips.length || !cards.length) return;
    function apply(type) {
      for (var i=0;i<cards.length;i++){
        var ok = (type === "all" || (cards[i].dataset && (cards[i].dataset.type === type || (cards[i].dataset.type||"").indexOf(type+",") === 0 || (cards[i].dataset.type||"").indexOf(","+type) > -1)));
        if (!ok) cards[i].classList.add("hide"); else cards[i].classList.remove("hide");
      }
    }
    for (var j=0;j<chips.length;j++){
      chips[j].addEventListener("click", function(){
        for (var k=0;k<chips.length;k++) chips[k].classList.remove("is-active");
        this.classList.add("is-active");
        var t = (this.dataset && this.dataset.filter) ? this.dataset.filter : "all";
        apply(t);
      });
    }
  })();

  /* ---------- 8) Peek Finn (optional) ---------- */
  (function installFinnPeeker(){
    var peeker = byId('finnPeeker');
    if (!peeker) return;
    var eye = peeker.querySelector('.finn-eye');
    if (!eye) return;

    requestAnimationFrame(function(){ peeker.classList.add('finn-in'); });

    var cs = window.getComputedStyle ? getComputedStyle(peeker) : null;
    var maxMove = +(peeker.getAttribute('data-eye-max') || peeker.dataset && peeker.dataset.eyeMax || 14);
    var target = {x:0, y:0}, cur = {x:0, y:0}, raf = 0;

    function getAnchorPx(){
      var r = peeker.getBoundingClientRect();
      var leftPct = cs ? parseFloat(cs.getPropertyValue('--eye-left')) : 76;
      var topPct  = cs ? parseFloat(cs.getPropertyValue('--eye-top'))  : 21;
      if (isNaN(leftPct)) leftPct = 76; if (isNaN(topPct)) topPct = 21;
      return { x: r.left + (leftPct/100) * r.width, y: r.top  + (topPct/100)  * r.height };
    }

    function onMove(e){
      var pt = e.touches ? e.touches[0] : e;
      var anchor = getAnchorPx();
      var dx = pt.clientX - anchor.x;
      var dy = pt.clientY - anchor.y;
      var len = Math.sqrt(dx*dx + dy*dy) || 1;
      var scale = Math.min(maxMove, len) / len;
      target.x = dx * scale;
      target.y = dy * scale;
      if (!raf) raf = requestAnimationFrame(tick);
    }

    function tick(){
      raf = 0;
      cur.x += (target.x - cur.x) * 0.18;
      cur.y += (target.y - cur.y) * 0.18;
      eye.style.setProperty('--dx', cur.x.toFixed(2) + "px");
      eye.style.setProperty('--dy', cur.y.toFixed(2) + "px");
      if (Math.abs(target.x - cur.x) > 0.1 || Math.abs(target.y - cur.y) > 0.1){
        raf = requestAnimationFrame(tick);
      }
    }

    window.addEventListener('mousemove', onMove, { passive:true });
    window.addEventListener('touchmove', onMove, { passive:true });
    window.addEventListener('resize', function(){ if (cs) { cs.cssText; } });
  })();

})();

/* ---------- 3.5) Hero emote on hover ---------- */
(function heroEmoteHover(){
  var nameEl = document.getElementById("nameMorph");
  if (!nameEl) return;

  var EMOTE_SRC = (nameEl && nameEl.getAttribute("data-emote-src")) || "assets/finnthehuman.PNG";

  var ALLOW = { "finn":1, "duc":1, "finnthehuman":1 };

  (function injectEmoteCSS(){
    if (document.getElementById("ftd-emote-css")) return;
    var s = document.createElement("style");
    s.id = "ftd-emote-css";
    s.textContent =
      "#finnEmote{position:fixed;left:0;top:0;will-change:transform,opacity;z-index:10;pointer-events:none;" +
      "opacity:0;transform:translate3d(0,10px,0) scale(.94);transition:opacity .28s ease,transform .28s cubic-bezier(.2,.9,.2,1)}" +
      "#finnEmote img{height:clamp(88px,18vmin,200px);width:auto;display:block;filter:drop-shadow(0 10px 26px rgba(120,180,255,.35))}" +
      "#finnEmote.finn-show{opacity:1;transform:translate3d(0,0,0) scale(1)}" +
      "@keyframes finnBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}" +
      "#finnEmote.finn-show img{animation:finnBob 3.2s ease-in-out infinite}";
    document.head.appendChild(s);
  })();

  var wrap = document.getElementById("finnEmote");
  if (!wrap){
    wrap = document.createElement("div");
    wrap.id = "finnEmote";
    var img = document.createElement("img");
    img.alt = "Finn emote";
    img.src = EMOTE_SRC;
    img.addEventListener("error", function(){
      if (img.__triedAlt) return;
      img.__triedAlt = true;
      img.src = "assets/finnthehuman.png";
    });
    wrap.appendChild(img);
    document.body.appendChild(wrap);
  }

  var pos = { x:0, y:0 }, target = { x:0, y:0 }, raf = 0, hovering = false;

  function tick(){
    raf = 0;
    pos.x += (target.x - pos.x) * 0.16;
    pos.y += (target.y - pos.y) * 0.16;
    wrap.style.transform = "translate3d(" + (pos.x|0) + "px," + (pos.y|0) + "px,0)";
    if (Math.abs(target.x-pos.x) > 0.4 || Math.abs(target.y-pos.y) > 0.4) {
      raf = requestAnimationFrame(tick);
    }
  }
  function setTargetFromEvent(e){
    var offX = 36, offY = -20;
    target.x = e.clientX + offX;
    target.y = e.clientY + offY;
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function isAllowedNow(){
    var t = (nameEl.textContent || "").trim().toLowerCase();
    return !!ALLOW[t];
  }
  function show(){ if (!wrap.classList.contains("finn-show")) wrap.classList.add("finn-show"); }
  function hide(){ wrap.classList.remove("finn-show"); }

  nameEl.addEventListener("pointerenter", function(e){
    hovering = true;
    setTargetFromEvent(e);
    if (isAllowedNow()) show(); else hide();
  }, {passive:true});

  nameEl.addEventListener("pointermove", function(e){
    if (!hovering) return;
    setTargetFromEvent(e);
  }, {passive:true});

  nameEl.addEventListener("pointerleave", function(){
    hovering = false; hide();
  }, {passive:true});

  try {
    var mo = new MutationObserver(function(){
      if (!hovering) return;
      if (isAllowedNow()) show(); else hide();
    });
    mo.observe(nameEl, { characterData:true, subtree:true, childList:true });
  } catch(e){}

})();

/* -- big emote size override (kept) -- */
(function () {
  var old = document.getElementById("ftd-emote-size-override");
  if (old && old.parentNode) old.parentNode.removeChild(old);
  var s = document.createElement("style");
  s.id = "ftd-emote-size-override";
  s.textContent =
    "#finnEmote img{height:clamp(200px,38vmin,560px);width:auto;display:block;" +
    "filter:drop-shadow(0 14px 32px rgba(120,180,255,0.40))}";
  document.head.appendChild(s);
})();

/* ---------- 8.7) Fill About with muconvit.PNG (optional; comment out if not desired) ---------- */
(function fillAboutWithMuconvit(){
  var card = document.querySelector(
    '[data-about-card], .about-card, #about .card, #about .about__card, #about .panel, section#about .card'
  );
  if (!card) return;
  card.classList.add('about-has-image');
  card.setAttribute('aria-label', 'About image');
  card.setAttribute('role', 'img');
  while (card.firstChild) card.removeChild(card.firstChild);

  var img = new Image();
  img.alt = 'muconvit';
  img.src = 'assets/muconvit.PNG';
  img.onload = function(){ img.classList.add('in'); };
  img.onerror = function () { if (!img.__triedAlt) { img.__triedAlt = true; img.src = 'assets/muconvit.png'; } };
  card.appendChild(img);

  if (!document.getElementById('about-muconvit-fill-css')) {
    var s = document.createElement('style');
    s.id = 'about-muconvit-fill-css';
    s.textContent =
      '.about-has-image{position:relative;display:grid;place-items:center;padding:0;overflow:hidden;}' +
      '.about-has-image > img{width:100%;height:100%;object-fit:contain;border-radius:inherit;display:block;user-select:none;pointer-events:none;' +
      'opacity:0;transform:scale(1.02);transition:opacity .35s ease, transform .40s cubic-bezier(.2,.9,.2,1);' +
      'image-rendering:auto;filter:drop-shadow(0 18px 35px rgba(0,0,0,.45)) drop-shadow(0 0 22px rgba(186,240,255,.25));}' +
      '.about-has-image > img.in{opacity:1;transform:scale(1);}';
    document.head.appendChild(s);
  }
})();

/* ---------- 7.5) Works: auto-previews (fit box, no text) ---------- */
(function worksPreviews(){
  var cards = Array.prototype.slice.call(document.querySelectorAll(".work[data-type]"));
  if (!cards.length) return;

  if (!document.getElementById("ftd-work-previews-css")) {
    var css = document.createElement("style");
    css.id = "ftd-work-previews-css";
    css.textContent =
      ".work.media-fill{padding:0!important;overflow:hidden;position:relative}" +
      ".work.media-fill .fit{width:100%;height:100%;object-fit:cover;display:block;border-radius:inherit}" +
      ".work.media-fill video{background:#000}";
    document.head.appendChild(css);
  }

  function hasType(card, t){
    var s = (card.dataset && (card.dataset.type||"").toLowerCase()) || "";
    return s === t || s.indexOf(t+",") === 0 || s.indexOf(","+t) > -1;
  }

  var webVideos = ["works/fish_web.mp4", "works/Yakwa.mp4"];
  var webIdx = 0;

  cards.forEach(function(card){
    var src = null, kind = null;

    if (hasType(card, "web")) {
      src  = webVideos[Math.min(webIdx, webVideos.length-1)];
      kind = "video";
      webIdx++;
    } else if (hasType(card, "art")) {
      src  = "works/firstdraw.PNG";
      kind = "img";
    } else if (hasType(card, "motion")) {
      /* FIX: respect actual file case to avoid 404 on Linux hosts */
      src  = "works/Motion_short_film.mp4";
      kind = "video";
    } else {
      return;
    }

    while (card.firstChild) card.removeChild(card.firstChild);
    card.classList.add("media-fill");

    var el;
    if (kind === "video") {
      el = document.createElement("video");
      el.src = src;
      el.autoplay = true;
      el.muted = true;
      el.loop = true;
      el.playsInline = true;
      el.preload = "metadata";
      el.className = "fit";
    } else {
      el = new Image();
      el.src = src;
      el.alt = "";
      el.className = "fit";
    }
    card.appendChild(el);
  });

  // Pause videos when off-screen (perf)
  try {
    var vids = document.querySelectorAll(".work.media-fill video");
    if (window.IntersectionObserver && vids.length) {
      var io = new IntersectionObserver(function(entries){
        entries.forEach(function(e){
          if (e.isIntersecting) { e.target.play().catch(function(){}); }
          else { e.target.pause(); }
        });
      }, { threshold: 0.1 });
      vids.forEach(function(v){ io.observe(v); });
    }
  } catch(e){}
})();

/* ---------- 7.6) Works: "View All" button → fifthpage.html ---------- */
(function addViewAll(){
  function place(){
    var chips = document.querySelectorAll(".chip[data-filter]");
    var target = chips.length ? chips[0].parentElement
                              : document.querySelector("#works, .works, section#works");
    if (!target || document.getElementById("btn-view-all")) return;

    var a = document.createElement("a");
    a.id = "btn-view-all";
    a.href = "fifthpage.html";
    a.className = "btn-view-all";
    a.setAttribute("aria-label","View all works");
    a.innerHTML = "<span>View&nbsp;All</span>";
    target.appendChild(a);

    if (!document.getElementById("ftd-viewall-css")) {
      var s = document.createElement("style");
      s.id = "ftd-viewall-css";
      s.textContent = `
        .btn-view-all{
          display:inline-flex; align-items:center; gap:.5rem;
          padding:10px 14px; border:2px solid #9feaff; border-radius:14px;
          color:#c8f7ff; background:#0b122c; text-decoration:none;
          font-family: inherit; font-weight:600;
          box-shadow:0 0 0 2px rgba(159,234,255,.12) inset, 0 10px 26px rgba(124,244,255,.18);
          margin-left:12px; transition:transform .16s ease, box-shadow .2s ease, background .2s ease;
        }
        .btn-view-all:hover{
          transform:translateY(-1px);
          box-shadow:0 0 0 2px rgba(159,234,255,.2) inset, 0 12px 30px rgba(124,244,255,.28);
          background:#0e1734;
        }
        .btn-view-all:active{ transform:translateY(0); }
        @media (max-width:720px){
          .btn-view-all{ display:block; width:fit-content; margin:10px 0 0; }
        }
      `;
      document.head.appendChild(s);
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", place);
  } else {
    place();
  }
})();

/* ---------- 10) CONTACT: icon-only links + hide footer left text ---------- */
(function contactIcons(){
  function build(){
    var section = document.querySelector("#contact, section#contact, .contact, [data-section='contact']");
    if (!section) return;

    var olds = section.querySelectorAll("form, .contact-form, input, textarea, button");
    for (var i=0;i<olds.length;i++){ var n=olds[i]; if(n && n.parentNode) n.parentNode.removeChild(n); }

    if (document.getElementById("contactIconBox")) return;
    var box = document.createElement("div");
    box.id = "contactIconBox";
    box.className = "contact-icons";
    box.innerHTML = [
      '<a class="icon ig" href="https://www.instagram.com/vudd.01/" target="_blank" rel="noopener" aria-label="Instagram">'+
        '<svg viewBox="0 0 24 24" width="36" height="36" aria-hidden="true">'+
          '<rect x="3" y="3" width="18" height="18" rx="5" ry="5" fill="none" stroke="currentColor" stroke-width="2"/>'+
          '<circle cx="12" cy="12" r="4.5" fill="none" stroke="currentColor" stroke-width="2"/>'+
          '<circle cx="17.5" cy="6.5" r="1.5" fill="currentColor"/>'+
        '</svg></a>',
      '<a class="icon fb" href="https://www.facebook.com/vu.uc.834009" target="_blank" rel="noopener" aria-label="Facebook">'+
        '<svg viewBox="0 0 24 24" width="36" height="36" aria-hidden="true">'+
          '<path d="M14 4h2.8V2h-2.9C11.7 2 10 3.8 10 6.3V9H8v3h2v8h3v-8h3l.5-3H13V6.6c0-.9.4-1.6 1-1.6z" fill="currentColor"/>'+
        '</svg></a>',
      '<a class="icon gm" href="mailto:ducngoc0126@gmail.com" aria-label="Email">'+
        '<svg viewBox="0 0 24 24" width="36" height="36" aria-hidden="true">'+
          '<rect x="2.5" y="5" width="19" height="14" rx="2.5" ry="2.5" fill="none" stroke="currentColor" stroke-width="2"/>'+
          '<path d="M3 7l9 6 9-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'+
        '</svg></a>'
    ].join("");

    section.appendChild(box);

    if (!document.getElementById("contact-icons-css")) {
      var s = document.createElement("style");
      s.id = "contact-icons-css";
      s.textContent = `
        .contact-icons{display:flex;gap:22px;justify-content:center;align-items:center;margin:28px auto 48px;flex-wrap:wrap}
        .contact-icons .icon{
          width:78px;height:78px;display:grid;place-items:center;border-radius:16px;
          border:2px solid #9feaff;background:rgba(10,16,35,.55);
          box-shadow:0 0 0 2px rgba(159,234,255,.12) inset, 0 10px 26px rgba(124,244,255,.18);
          color:#c8f7ff;text-decoration:none;transition:transform .18s ease, box-shadow .25s ease, background .25s ease, color .25s ease;
          backdrop-filter:saturate(120%) blur(2px);
        }
        .contact-icons .icon:hover{
          transform:translateY(-2px) scale(1.03);
          box-shadow:0 0 0 2px rgba(159,234,255,.22) inset, 0 14px 34px rgba(124,244,255,.30);
          background:rgba(14,23,52,.65);
        }
        .contact-icons .icon:active{ transform:translateY(0) scale(.99); }
        .contact-icons .fb{ color:#7db7ff; }
        .contact-icons .ig{ color:#ff7ada; }
        .contact-icons .gm{ color:#ffd166; }
        @media (max-width:560px){
          .contact-icons .icon{ width:70px;height:70px;border-radius:14px }
        }
      `;
      document.head.appendChild(s);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build, false);
  else build();
})();

/* ---------- 10.1) Hide footer social text cluster ---------- */
(function hideFooterLeftText(){
  var footer = document.querySelector("footer, .site-footer");
  if (!footer) return;
  var nodes = footer.querySelectorAll("nav, .footer-links, .social, .socials, ul, div, p, a");
  for (var i=0;i<nodes.length;i++){
    var t = (nodes[i].textContent || "").toLowerCase();
    if (/twitter|artstation|github/.test(t)){
      var block = nodes[i];
      while (block.parentElement && block.parentElement !== footer && block.tagName.toLowerCase() !== "nav") block = block.parentElement;
      block.style.display = "none";
      break;
    }
  }
})();
/* ===== MOBILE NAV HARDENING (works across iOS/Android browsers) ===== */
(function fixMobileNav(){
  var nav     = document.querySelector('.cosmic-nav');
  var list    = document.getElementById('navMenu') || document.querySelector('.cosmic-nav__list');
  var burger  = document.querySelector('.nav-burger');
  if (!nav || !list || !burger) return;

  // Backdrop (once)
  var backdrop = document.getElementById('navBackdrop');
  if (!backdrop){
    backdrop = document.createElement('div');
    backdrop.id = 'navBackdrop';
    backdrop.className = 'nav-backdrop';
    // put it right after the nav inside the header
    nav.parentNode.insertBefore(backdrop, nav.nextSibling);
  }

  function setMenu(open){
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    list.classList.toggle('open', open);
    backdrop.classList.toggle('show', open);
    document.documentElement.classList.toggle('nav-open', open);
  }
  function toggle(){ setMenu(!(burger.getAttribute('aria-expanded') === 'true')); }

  // Tap + click (Android sometimes drops fast "click")
  burger.addEventListener('click', toggle, false);
  burger.addEventListener('touchstart', function(e){ e.preventDefault(); toggle(); }, {passive:false});
  backdrop.addEventListener('click', function(){ setMenu(false); }, false);
  document.addEventListener('keydown', function(e){
    var k = e.key || e.keyCode; if (k === 'Escape' || k === 'Esc' || k === 27) setMenu(false);
  }, false);
  window.addEventListener('resize', function(){ if (window.innerWidth >= 900) setMenu(false); }, {passive:true});

  // Close after choosing a section
  [].slice.call(list.querySelectorAll('a[href^="#"]')).forEach(function(a){
    var close = function(){ setMenu(false); };
    a.addEventListener('click', close, false);
    a.addEventListener('touchstart', close, {passive:true});
  });
})();
