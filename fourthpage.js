// fourthpage.js — smooth intro; redirect to secondpage.html when done
(() => {
  const NEXT_URL = "secondpage.html";

  /* utils */
  const $ = (id) => document.getElementById(id);
  const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
  const prefersReduced = () => matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const delay = (ms) => new Promise(r => setTimeout(r, ms));

  /* els */
  const onboard = $("onboard");
  const popFinn = $("popFinn");
  const introDialog = $("introDialog");
  const introText = $("introText");
  const introNext = $("introNext");
  const mascotFinn = $("mascotFinn");
  const mascotBubble = $("mascotBubble");

  /* backgrounds never eat clicks */
  ["#bgStars",".bg-orbs",".bg-aurora",".bg-dust","#bg3d"].forEach(sel =>
    $$(sel).forEach(el => { el.style.pointerEvents = "none"; el.style.zIndex ||= "0"; }));

  /* show overlay & finn safely */
  function hardOpen(){
    onboard.style.display = "grid";
    onboard.style.opacity = onboard.style.opacity || "1";
  }
  function forceShowFinn(){
    if (!popFinn) return;
    hardOpen();
    popFinn.classList.remove("hidden","exit");
    popFinn.style.display = "block";
    popFinn.style.opacity = "1";
    popFinn.style.transform = "translateX(-50%) translateY(0) scale(1)";
    // retrigger the entry animation smoothly
    popFinn.classList.remove("enter"); void popFinn.offsetWidth; popFinn.classList.add("enter");
  }
  // asset fallbacks
  (function finFallbacks(){
    if (!popFinn) return;
    const tried = new Set([popFinn.src]);
    const cands = ["assets/pop_up_finn.png","assets/pop_up_finn.PNG","assets/pop_up_finn.webp","assets/POP_UP_FINN.png","assets/POP_UP_FINN.PNG"];
    popFinn.onerror = () => {
      const next = cands.find(p => !tried.has(new URL(p, location.href).href));
      if (next) { tried.add(new URL(next, location.href).href); popFinn.src = next; }
      forceShowFinn();
    };
  })();

  /* tiny helper to run WAAPI with fallback */
  function animateOnce(el, kf, opt){
    if (!el || !el.animate) { Object.assign(el?.style||{}, kf[kf.length-1] || {}); return Promise.resolve(); }
    const a = el.animate(kf, opt);
    return a.finished?.catch?.(()=>{}) || new Promise(res => a.addEventListener("finish", res, {once:true}));
  }

  /* typing dialog */
  const lines = [
    "Welcome to my world.",
    "This realm was forged by my BigFinn — also known as FinnTheHuman… or just Duc. He even brought me into existence. Wild, isn’t it?",
    "Haha… sounds a little crazy, huh? But no matter — come along, there’s much to see!"
  ];
  let idx = 0, typing = false, timer = 0;

  function typeLine(text, done){
    typing = true; introNext.disabled = true;
    introText.textContent = ""; clearInterval(timer);
    const speed = prefersReduced()? 12 : 18; let i = 0;
    timer = setInterval(() => {
      introText.textContent += text.charAt(i++);
      if (i >= text.length) { clearInterval(timer); typing = false; introNext.disabled = false; done && done(); }
    }, speed);
  }

  function positionBubble(){
    if (!mascotFinn || !mascotBubble) return;
    const r = mascotFinn.getBoundingClientRect();
    const x = r.left + r.width * .12;
    const y = r.top  - Math.max(18, r.height * .12);
    const vw = Math.max(320, innerWidth);
    mascotBubble.style.maxWidth = Math.min(480, Math.floor(vw * .48)) + "px";
    Object.assign(mascotBubble.style, { position:"fixed", left:Math.round(x) + "px", top:Math.round(y) + "px" });
  }
  addEventListener("resize", () => { if (!mascotBubble.classList.contains("hidden")) positionBubble(); }, { passive:true });

  async function play(){
    hardOpen();
    try { if (popFinn?.decode) await Promise.race([popFinn.decode(), delay(300)]); } catch {}
    forceShowFinn();

    // stagger the dialog a hair after Finn pops
    if (!prefersReduced()) await delay(120);

    // soft “float” idle after entry for smoothness
    if (!prefersReduced() && popFinn?.animate){
      popFinn.animate(
        [{ transform:"translateX(-50%) translateY(0) scale(1)" },
         { transform:"translateX(-50%) translateY(2px) scale(1)" },
         { transform:"translateX(-50%) translateY(0) scale(1)" }],
        { duration: 2800, iterations: Infinity, easing: "ease-in-out" }
      );
    }

    await new Promise(r => typeLine(lines[0], r));

    introNext.addEventListener("click", () => {
      if (typing) return;
      if (idx < lines.length - 1) { idx++; typeLine(lines[idx]); }
      else finish().catch(()=>{ location.href = NEXT_URL; });
    });

    introNext.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); introNext.click(); }
    });
    addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); finish().catch(()=>{}); } });

    introNext.focus?.();
  }

  async function finish(){
    // lift & fade dialog smoothly
    await animateOnce(introDialog,
      [{ opacity:1, transform:"translateX(-50%) translateY(0)" },
       { opacity:0, transform:"translateX(-50%) translateY(8px)" }],
      { duration: 300, easing: "var(--ease-soft)", fill:"forwards" });

    // glide Finn down
    await animateOnce(popFinn,
      [{ transform:"translateX(-50%) translateY(0) scale(1)", opacity:1 },
       { transform:"translateX(-50%) translateY(108%) scale(.98)", opacity:0 }],
      { duration: 780, easing:"cubic-bezier(.3,.7,.3,1)", fill:"forwards" });

    // mascot cameo
    if (mascotFinn && mascotBubble){
      mascotFinn.classList.remove("hidden");
      mascotFinn.classList.add("enter");
      await delay(80);
      positionBubble();
      mascotBubble.classList.remove("hidden");
      mascotBubble.classList.add("show");
      await delay(prefersReduced()? 900 : 1500);
      mascotBubble.classList.remove("show");
      mascotBubble.classList.add("hide");
      await delay(240);
    }

    try { localStorage.setItem("ftd_onboarding_fourth_done","1"); } catch {}
    location.href = NEXT_URL;
  }

  play().catch(() => location.href = NEXT_URL);
})();
