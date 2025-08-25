/* Fifth page — Works gallery with filters, lightbox, filmstrip, search, slideshow.
   Paths converted from Windows (D:\...) to web: use "works/<filename>" next to this page. */
(function () {
  'use strict';

  // ============ Helpers ============
  const $  = (s, r) => (r||document).querySelector(s);
  const $$ = (s, r) => Array.from((r||document).querySelectorAll(s));
  const prefersReduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const niceTitle = (p) => p.replace(/^.*[\\/]/,'').replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ').replace(/\b(\w)/g, s=>s.toUpperCase());
  const videoThumb = (label) => {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='240' height='150' viewBox='0 0 240 150'>
      <defs><linearGradient id='g' x1='0' x2='1'><stop stop-color='#0f1422'/><stop offset='1' stop-color='#1a2440'/></linearGradient></defs>
      <rect width='240' height='150' fill='url(#g)'/>
      <circle cx='120' cy='75' r='28' fill='rgba(255,255,255,0.12)'/>
      <polygon points='112,60 112,90 138,75' fill='#fff'/>
      <text x='120' y='132' text-anchor='middle' font-family='Inter,Arial' font-size='12' fill='#cbd5e1'>${label}</text>
    </svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  };

  // ============ Your works ============
  // Images are auto-categorized: filename containing "_wip" -> group "wip", else "artwork".
  // Videos carry videoKind per your note.
  const WORKS = [
    // ---- Videos ----
    { id:"bac-bao-ve-clip", type:"video", src:"works/bac_bao_ve.MP4", title:"Bác Bảo Vệ — Motion (Turntable)", year:"", tags:["3D","Character"], group:"video", videoKind:"3d", thumb: videoThumb("3D Character") },
    { id:"fish-web",       type:"video", src:"works/fish_web.mp4",    title:"Fish Web — Interaction",        year:"", tags:["Website","Web"], group:"video", videoKind:"web", thumb: videoThumb("Website") },
    { id:"yakwa",          type:"video", src:"works/Yakwa.mp4",       title:"Yakwa — Web Visual",            year:"", tags:["Website","Web"], group:"video", videoKind:"web", thumb: videoThumb("Website") },
    { id:"motion-short",   type:"video", src:"works/Motion_short_film.mp4", title:"Motion Short Film",       year:"", tags:["Motion Graphic"], group:"video", videoKind:"motion", thumb: videoThumb("Motion Graphic") },
    { id:"handdraw-seq",   type:"video", src:"works/handdraw.MP4",    title:"Sequence Drawing — Handdraw",   year:"", tags:["Sequence","Drawing"], group:"video", videoKind:"sequence", thumb: videoThumb("Sequence Drawing") },

    // ---- Artwork (no _wip) ----
    { id:"3d-bac-bao-ve", type:"image", src:"works/3d_bac_bao_ve.png", title:"3D Bác Bảo Vệ", group:"artwork", tags:["3D","Render"] },
    { id:"capricorn",     type:"image", src:"works/Capricorn.png",     title:"Capricorn",     group:"artwork", tags:["Zodiac","Illustration"] },
    { id:"char-des",      type:"image", src:"works/char_des.PNG",      title:"Character Design", group:"artwork", tags:["Design"] },
    { id:"duc-chill",     type:"image", src:"works/duc_chill.PNG",     title:"Duc Chill",     group:"artwork", tags:["Portrait"] },
    { id:"duong-bg",      type:"image", src:"works/duong_bg.PNG",      title:"Street Background", group:"artwork", tags:["Background"] },
    { id:"finn-and-jake", type:"image", src:"works/finnandjake.PNG",   title:"Finn And Jake", group:"artwork", tags:["Fanart"] },
    { id:"first-draw",    type:"image", src:"works/firstdraw.PNG",     title:"First Draw",    group:"artwork", tags:["Sketch"] },
    { id:"gemini",        type:"image", src:"works/Gemini.png",        title:"Gemini",        group:"artwork", tags:["Zodiac","Illustration"] },
    { id:"hirono-love",   type:"image", src:"works/hirono_love.PNG",   title:"Hirono Love",   group:"artwork", tags:["Character"] },
    { id:"hirono-secret", type:"image", src:"works/hirono_secret.PNG", title:"Hirono Secret", group:"artwork", tags:["Character"] },
    { id:"img-3721", type:"image", src:"works/IMG_3721.PNG", title:"IMG 3721 — WIP", group:"wip", tags:["WIP"] },

    { id:"img-3725",      type:"image", src:"works/IMG_3725.PNG",      title:"IMG 3725",      group:"artwork", tags:["Artwork"] },
    { id:"manip",         type:"image", src:"works/manip.PNG",         title:"Manipulation",  group:"artwork", tags:["Composite"] },
    { id:"phong-cung-bg", type:"image", src:"works/phong_cung_bg.PNG", title:"Phong Cung Background", group:"artwork", tags:["Background"] },
    { id:"poster",        type:"image", src:"works/poster.PNG",        title:"Poster",        group:"artwork", tags:["Graphic"] },
    { id:"room-bg",       type:"image", src:"works/room_bg.PNG",       title:"Room Background", group:"artwork", tags:["Background"] },
    { id:"taurus",        type:"image", src:"works/Taurus.png",        title:"Taurus",        group:"artwork", tags:["Zodiac","Illustration"] },

    // ---- WIP (_wip) ----
    { id:"bear-wip",         type:"image", src:"works/bear_wip.PNG",         title:"Bear — WIP",            group:"wip", tags:["WIP"] },
    { id:"challen-wip",      type:"image", src:"works/challen_wip.PNG",      title:"Challen — WIP",         group:"wip", tags:["WIP"] },
    { id:"char-finn-wip",    type:"image", src:"works/char_finn_wip.PNG",    title:"Finn — WIP",            group:"wip", tags:["WIP"] },
    { id:"char-girl-wip",    type:"image", src:"works/char_girl_wip.PNG",    title:"Girl — WIP",            group:"wip", tags:["WIP"] },
    { id:"char-wip",         type:"image", src:"works/char_wip.PNG",         title:"Character — WIP",       group:"wip", tags:["WIP"] },
    { id:"cungthu-wip",      type:"image", src:"works/cungthu_wip.PNG",      title:"Cung Thủ — WIP",        group:"wip", tags:["WIP"] },
    { id:"ekko-wip",         type:"image", src:"works/ekko_wip.PNG",         title:"Ekko — WIP",            group:"wip", tags:["WIP"] },
    { id:"finn-hirono-wip",  type:"image", src:"works/finn_hirono_wip.PNG",  title:"Finn × Hirono — WIP",   group:"wip", tags:["WIP"] },
    { id:"finntheduck-wip",  type:"image", src:"works/finntheduck_wip.PNG",  title:"Finn The Duck — WIP",   group:"wip", tags:["WIP"] },
    { id:"game-map-wip",     type:"image", src:"works/game_map_wip.PNG",     title:"Game Map — WIP",        group:"wip", tags:["WIP"] },
    { id:"hoa-wip",          type:"image", src:"works/hoa_wip.PNG",          title:"Hoa — WIP",             group:"wip", tags:["WIP"] },
    { id:"joker-wip",        type:"image", src:"works/joker_wip.PNG",        title:"Joker — WIP",           group:"wip", tags:["WIP"] },
    { id:"knight-wip",       type:"image", src:"works/knight_wip.PNG",       title:"Knight — WIP",          group:"wip", tags:["WIP"] },
    { id:"pix-char-wip",     type:"image", src:"works/pix_char_wip.PNG",     title:"Pixel Character — WIP", group:"wip", tags:["WIP"] },
    { id:"poster-wip",       type:"image", src:"works/poster_wip.PNG",       title:"Poster — WIP",          group:"wip", tags:["WIP"] },
    { id:"random-wip",       type:"image", src:"works/random_wip.PNG",       title:"Random — WIP",          group:"wip", tags:["WIP"] },
    { id:"room-wip",         type:"image", src:"works/room_wip.PNG",         title:"Room — WIP",            group:"wip", tags:["WIP"] },
    { id:"room2-wip",        type:"image", src:"works/room2_wip.PNG",        title:"Room 2 — WIP",          group:"wip", tags:["WIP"] },
    { id:"room3-wip",        type:"image", src:"works/room3_wip.PNG",        title:"Room 3 — WIP",          group:"wip", tags:["WIP"] },
    { id:"spider-wip",       type:"image", src:"works/spider_wip.PNG",       title:"Spider — WIP",          group:"wip", tags:["WIP"] },
    { id:"trung-wip",        type:"image", src:"works/trung_wip.PNG",        title:"Trung — WIP",           group:"wip", tags:["WIP"] },
  ].map(w => ({
    ...w,
    alt: w.alt || (w.title || niceTitle(w.src)),
    thumb: w.thumb || (w.type === 'image' ? w.src : w.thumb) // keep video placeholders above
  }));

  // ============ Elements ============
  const stage = $('#stage');
  const caption = $('#caption');
  const bar = $('#bar');
  const counter = $('#counter');
  const prevBtn = $('#prevBtn');
  const nextBtn = $('#nextBtn');
  const grid = $('#grid');
  const strip = $('#thumbStrip');
  const stripPrev = $('#stripPrev');
  const stripNext = $('#stripNext');
  const lightbox = $('#lightbox');
  const lbBody = $('#lbBody');
  const lbClose = $('#lbClose');
  const lbPrev = $('#lbPrev');
  const lbNext = $('#lbNext');
  const search = $('#search');
  const playToggle = $('#playToggle');
  const chips = $$('.chip');

  // ============ State ============
  let idx = 0;
  let timer = null;
  let currentFilter = 'all';
  let filtered = WORKS.slice();

  // ============ Filtering & Search ============
  function matchesFilter(w){
    if(currentFilter === 'all') return true;
    if(currentFilter === 'artwork') return w.group === 'artwork';
    if(currentFilter === 'wip') return w.group === 'wip';
    if(currentFilter.startsWith('video')) {
      if(currentFilter === 'video') return w.group === 'video';
      const kind = currentFilter.split(':')[1];
      return w.group === 'video' && w.videoKind === kind;
    }
    return true;
  }
  function applyFilters(){
    const q = (search.value || '').trim().toLowerCase();
    filtered = WORKS.filter(w=>{
      if(!matchesFilter(w)) return false;
      if(!q) return true;
      const hay = [w.title, w.year, (w.tags||[]).join(' '), w.group, w.videoKind || ''].join(' ').toLowerCase();
      return hay.includes(q);
    });
    idx = 0;
    renderStrip(); renderGrid();
    if(filtered.length){ renderStage(filtered[idx], false); }
    else {
      stage.innerHTML = '<div style="padding:30px; color:var(--muted)">No results. Try another keyword or filter.</div>';
      caption.textContent = '';
      counter.textContent = '0 / 0';
      bar.style.width = '0%';
    }
  }
  chips.forEach(ch=>{
    ch.addEventListener('click', ()=>{
      chips.forEach(c=>c.classList.remove('is-active'));
      ch.classList.add('is-active');
      currentFilter = ch.dataset.filter;
      applyFilters();
    });
  });
  search.addEventListener('input', applyFilters);

  // ============ Rendering ============
  function preloadAround(i){
    const next = filtered[i+1], prev = filtered[i-1];
    [next, prev].forEach(item=>{
      if(!item) return;
      if(item.type === "image"){
        const im = new Image(); im.src = item.src;
      }
    });
  }
  function setHash(item){ if(item){ location.hash = "work=" + item.id; } }
  function getHashId(){
    if(location.hash && location.hash.includes('work=')){
      return location.hash.split('work=')[1];
    }
    return null;
  }
  function renderStage(item, focusIt){
    stage.innerHTML = '';
    let el;
    if(item.type === 'video'){
      el = document.createElement('video');
      el.src = item.src;
      el.controls = true;
      el.autoplay = true;
      el.loop = true;
      el.muted = true;
      el.playsInline = true;
    } else {
      el = document.createElement('img');
      el.src = item.src;
      el.alt = item.alt || item.title || '';
      el.loading = "eager";
      el.decoding = "async";
    }
    el.className = 'media';
    el.style.opacity = '0';
    stage.appendChild(el);

    requestAnimationFrame(()=>{
      el.style.opacity = '1';
      el.style.transform = prefersReduced() ? 'none' : 'scale(1.004)';
    });

    const sub = item.group === 'video'
      ? ` • ${({
          '3d':'3D Character',
          'web':'Website',
          'motion':'Motion Graphic',
          'sequence':'Sequence Drawing'
        }[item.videoKind] || 'Video')}`
      : (item.group === 'wip' ? ' • WIP' : '');
    caption.textContent = `${item.title || 'Untitled'}${sub}`;
    counter.textContent = `${idx+1} / ${filtered.length}`;
    bar.style.width = `${((idx+1)/filtered.length)*100}%`;

    // open lightbox on click/Enter
    stage.onclick = () => openLightbox(idx);
    stage.onkeydown = (e)=>{
      if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); openLightbox(idx); }
      if(e.key === 'ArrowLeft'){ goPrev(); }
      if(e.key === 'ArrowRight'){ goNext(); }
    };
    if(focusIt) stage.focus({preventScroll:true});

    // highlight current thumb & grid card
    $$('.thumb').forEach(t=>t.removeAttribute('aria-current'));
    const activeThumb = $(`.thumb[data-id="${item.id}"]`);
    if(activeThumb){
      activeThumb.setAttribute('aria-current','true');
      const box = activeThumb.getBoundingClientRect();
      const sbox = strip.getBoundingClientRect();
      if(box.left < sbox.left || box.right > sbox.right){
        strip.scrollTo({ left: activeThumb.offsetLeft - 40, behavior: 'smooth' });
      }
    }
    $$('.card').forEach(c=>c.classList.remove('active'));
    const activeCard = $(`.card[data-id="${item.id}"]`);
    if(activeCard) activeCard.classList.add('active');

    preloadAround(idx);
    setHash(item);
  }

  function renderStrip(){
    strip.innerHTML = '';
    filtered.forEach((item, i)=>{
      const img = document.createElement('img');
      img.className = 'thumb' + (item.type === 'video' ? ' video':'');
      img.width = 120; img.height = 76;
      img.src = item.thumb || (item.type==='image' ? item.src : videoThumb('Video'));
      img.alt = (item.title || 'Thumb') + (item.type === 'video' ? ' (video)' : '');
      img.loading = 'lazy'; img.decoding = 'async';
      img.dataset.index = i;
      img.dataset.id = item.id;
      img.addEventListener('click', ()=>{ idx = i; renderStage(filtered[idx], true); });
      strip.appendChild(img);
    });
  }

  function renderGrid(){
    grid.innerHTML = '';
    filtered.forEach((item, i)=>{
      const card = document.createElement('article');
      card.className = 'card';
      card.dataset.id = item.id;
      card.tabIndex = 0;

      const media = document.createElement('img');
      media.src = item.thumb || (item.type==='image' ? item.src : videoThumb('Video'));
      media.alt = (item.title || 'Work') + (item.type === 'video' ? ' (video)' : '');
      media.loading = 'lazy'; media.decoding = 'async';

      const meta = document.createElement('div');
      meta.className = 'meta';
      const label = item.group === 'video'
        ? ({
            '3d':'3D Character',
            'web':'Website',
            'motion':'Motion Graphic',
            'sequence':'Sequence Drawing'
          }[item.videoKind] || 'Video')
        : (item.group === 'wip' ? 'WIP' : 'Artwork');
      meta.innerHTML = `<div class="title">${item.title || 'Untitled'}</div>
                        <div>${label}${item.tags?.length ? ' • ' + item.tags.join(', ') : ''}</div>`;

      card.appendChild(media); card.appendChild(meta);
      card.addEventListener('click', ()=>{ idx = i; renderStage(filtered[idx], true); window.scrollTo({top:0, behavior:'smooth'}); });
      card.addEventListener('keydown', (e)=>{ if(e.key==='Enter'){ idx=i; renderStage(filtered[idx], true); }});
      grid.appendChild(card);
    });
  }

  // ============ Lightbox ============
  function openLightbox(i){
    const item = filtered[i]; if(!item) return;
    lbBody.innerHTML = '';
    let el;
    if(item.type === 'video'){
      el = document.createElement('video');
      el.src = item.src;
      el.controls = true; el.autoplay = true; el.loop = true; el.muted = false; el.playsInline = true;
    } else {
      el = document.createElement('img');
      el.src = item.src; el.alt = item.alt || item.title || '';
    }
    lbBody.appendChild(el);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lbClose.focus();

    function onKey(e){
      if(e.key === 'Escape'){ closeLightbox(); }
      if(e.key === 'ArrowLeft'){ lbPrev.click(); }
      if(e.key === 'ArrowRight'){ lbNext.click(); }
    }
    document.addEventListener('keydown', onKey);
    lightbox._unbind = ()=> document.removeEventListener('keydown', onKey);
  }
  function closeLightbox(){
    if(lightbox._unbind) lightbox._unbind();
    lightbox.hidden = true; document.body.style.overflow = '';
    stage.focus({preventScroll:true});
  }

  // Swipe for stage & lightbox
  function addSwipe(el, onLeft, onRight){
    let x0=null, y0=null;
    el.addEventListener('touchstart', e=>{ const t = e.changedTouches[0]; x0=t.clientX; y0=t.clientY; }, {passive:true});
    el.addEventListener('touchend', e=>{
      if(x0===null) return;
      const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0;
      if(Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)){
        if(dx < 0) onLeft && onLeft(); else onRight && onRight();
      }
      x0=y0=null;
    }, {passive:true});
  }

  // ============ Navigation / controls ============
  function goPrev(){ idx = (idx-1+filtered.length)%filtered.length; renderStage(filtered[idx], true); }
  function goNext(){ idx = (idx+1)%filtered.length; renderStage(filtered[idx], true); }

  prevBtn.addEventListener('click', goPrev);
  nextBtn.addEventListener('click', goNext);
  addSwipe(stage, goNext, goPrev);

  lbPrev.addEventListener('click', ()=>{ goPrev(); openLightbox(idx); });
  lbNext.addEventListener('click', ()=>{ goNext(); openLightbox(idx); });
  lbClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e)=>{ if(e.target === lightbox) closeLightbox(); });
  addSwipe(lightbox, ()=>{ lbNext.click(); }, ()=>{ lbPrev.click(); });

  // Filmstrip scroll arrows
  stripPrev.addEventListener('click', ()=> strip.scrollBy({left:-260, behavior:'smooth'}));
  stripNext.addEventListener('click', ()=> strip.scrollBy({left: 260, behavior:'smooth'}));

  // Keyboard on page (when lightbox is closed)
  document.addEventListener('keydown', (e)=>{
    if(lightbox.hidden === false) return;
    if(e.key === 'ArrowLeft') goPrev();
    if(e.key === 'ArrowRight') goNext();
  });

  // ============ Slideshow ============
  function startPlay(){
    if(timer) return;
    playToggle.setAttribute('aria-pressed','true');
    playToggle.textContent = 'Pause';
    timer = setInterval(()=>{ goNext(); }, 4000);
  }
  function stopPlay(){
    if(timer){ clearInterval(timer); timer = null; }
    playToggle.setAttribute('aria-pressed','false');
    playToggle.textContent = 'Play';
  }
  playToggle.addEventListener('click', ()=>{ if(timer) stopPlay(); else startPlay(); });
  document.addEventListener('visibilitychange', ()=>{ if(document.hidden) stopPlay(); });

  // ============ Init ============
  function boot(){
    // deep link
    const hashId = getHashId();
    const pos = hashId ? WORKS.findIndex(w=>w.id===hashId) : -1;
    idx = pos >= 0 ? pos : 0;

    renderStrip();
    renderGrid();
    renderStage(WORKS[idx], false);

    // mark video thumbs
    $$('.thumb.video').forEach(t => t.classList.add('video'));
  }

  boot();
})();
  /* ====== Fancy effects (parallax glow, reveal, ripple) ====== */
  const root = document.documentElement;
  const bgGrad = document.querySelector('.bg-gradient');
  const bgGrid = document.querySelector('.bg-grid');

  // Parallax glow & background drift
  window.addEventListener('pointermove', (e) => {
    const x = e.clientX, y = e.clientY;
    root.style.setProperty('--mx', x + 'px');
    root.style.setProperty('--my', y + 'px');
    const rx = (x / innerWidth  - 0.5) * 10; // px
    const ry = (y / innerHeight - 0.5) *  6; // px
    if (bgGrad) bgGrad.style.transform = `translate3d(${rx}px, ${ry}px, 0) scale(1.03)`;
    if (bgGrid) bgGrid.style.transform = `translate3d(${rx/2}px, ${ry/2}px, 0)`;
  }, { passive:true });

  // Scroll reveal for cards
  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add('is-visible');
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.12 });

  function revealCards(){
    $$('.card').forEach((c,i)=>{
      c.style.setProperty('--i', i);
      c.classList.add('reveal');
      io.observe(c);
    });
  }

  // Filter chip ripple
  chips.forEach(ch => {
    ch.addEventListener('click', (ev) => {
      const r = ch.getBoundingClientRect();
      ch.style.setProperty('--rx', (ev.clientX - r.left) + 'px');
      ch.style.setProperty('--ry', (ev.clientY - r.top) + 'px');
      ch.classList.remove('rippling'); void ch.offsetWidth; ch.classList.add('rippling');
    });
  });
