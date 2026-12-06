/* =====================================================================
   UMBRYX // J.A.R.V.I.S. — shared site engine
   Builds nav, menu, HUD frame, footer, Jarvis dock, boot sequence, theme
   switch, sound and page transitions for every page.
   To add a page: add one line to PAGES below + create the .html file.
   ===================================================================== */
(() => {
'use strict';

/* ------------ EDIT ME ------------ */
const CONFIG = {
  owner: 'Umbryx',
  bot: 'Zenvyx',
  invite: 'https://discord.com/oauth2/authorize?client_id=1557282550869663756',
  discord: '#',   // <- put your Discord profile / server invite here
  github: '#',    // <- put your GitHub profile here
  // Optional: wallets shown on the Pricing page with a copy button. Example:
  // crypto: [{ coin: 'USDT', network: 'TRC20', address: 'T...' }],
  crypto: [],
  // Optional: Discord webhook URL. When set, the contact form posts straight into that channel.
  // Use a PRIVATE channel made just for this. The URL is visible in the page source.
  webhook: '',
};
const PAGES = [
  { f: 'index.html',      id: 'home',       n: '00', t: 'Command Center', s: 'Home base. Start here.',                a: ['home','start','main'] },
  { f: 'about.html',      id: 'about',      n: '01', t: 'Dossier',        s: 'Who is Umbryx? Classified (mostly).',    a: ['about','dossier','me','bio'] },
  { f: 'projects.html',   id: 'projects',   n: '02', t: 'Armory',         s: 'Every build, public and private.',       a: ['projects','armory','builds','work'] },
  { f: 'zenvyx.html',     id: 'zenvyx',     n: '03', t: 'Zenvyx',         s: 'The all-in-one Discord bot.',            a: ['zenvyx','bot','discord'] },
  { f: 'jarvis.html',     id: 'jarvis',     n: '04', t: 'J.A.R.V.I.S.',   s: 'The voice assistant core.',              a: ['jarvis','voice','assistant','ai'] },
  { f: 'skills.html',     id: 'skills',     n: '05', t: 'Power Core',     s: 'Skills, stack and XP.',                  a: ['skills','power','core','stack'] },
  { f: 'lab.html',        id: 'lab',        n: '06', t: 'Workshop',       s: 'Experiments in the build queue.',        a: ['lab','workshop','experiments'] },
  { f: 'marks.html',      id: 'marks',      n: '07', t: 'Mark Series',    s: 'Every upgrade, Mark I to VII.',          a: ['marks','mark','series','versions'] },
  { f: 'log.html',        id: 'log',        n: '08', t: 'Mission Log',    s: 'Timeline and future upgrades.',          a: ['log','mission','timeline','roadmap','goals'] },
  { f: 'industries.html', id: 'industries', n: '09', t: 'Umbryx Industries', s: 'The (very fictional) company.',       a: ['industries','company','corp','corporate'] },
  { f: 'status.html',     id: 'status',     n: '10', t: 'Diagnostics',    s: 'Live-looking system telemetry.',         a: ['status','diagnostics','stats','telemetry'] },
  { f: 'protocols.html',  id: 'protocols',  n: '11', t: 'Protocols',      s: 'Shortcuts, settings, easter eggs.',      a: ['protocols','settings','shortcuts','help'] },
  { f: 'holo.html',       id: 'holo',       n: '12', t: 'Holo Projector', s: 'Inspect the products as holograms.',     a: ['holo','hologram','projector','3d'] },
  { f: 'services.html',   id: 'services',   n: '13', t: 'Services & Pricing', s: 'Hire me: bots, servers, websites.',  a: ['services','pricing','price','pay','payment','buy','order','shop','hire'] },
  { f: 'contact.html',    id: 'contact',    n: '14', t: 'Secure Comms',   s: 'Open a channel to Umbryx.',              a: ['contact','comms','message'] },
];
const NAV = ['about', 'projects', 'zenvyx', 'services', 'contact'];
/* --------------------------------- */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const mk = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const mkStore = s => ({ get(k, d) { try { const v = s.getItem(k); return v === null ? d : v; } catch (e) { return d; } }, set(k, v) { try { s.setItem(k, v); } catch (e) {} } });
const L = mkStore(window.localStorage || { getItem() { return null; }, setItem() {} });
let S; try { S = mkStore(window.sessionStorage); } catch (e) { S = { get: (k, d) => d, set() {} }; }
const root = document.documentElement;
const pageId = document.body.dataset.page || 'home';
const cur = PAGES.find(p => p.id === pageId) || PAGES[0];
const isTyping = () => /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '') || (document.activeElement || {}).isContentEditable;

let readyRes; const ready = new Promise(r => readyRes = r);

/* ================= SOUND (all synthesised, no files) ================= */
const Snd = {
  ctx: null, master: null, on: L.get('ux-sound', '0') === '1',
  init() { try { if (!this.ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return false; this.ctx = new A(); this.master = this.ctx.createGain(); this.master.gain.value = .75; this.master.connect(this.ctx.destination); }
    if (this.ctx.state === 'suspended') this.ctx.resume(); return true; } catch (e) { return false; } },
  set(v) { this.on = v; L.set('ux-sound', v ? '1' : '0'); if (v) this.init(); syncButtons(); },
  ok() { return this.on && this.ctx; },
  tone(f, d, o = {}) { if (!this.ok()) return; const c = this.ctx, t0 = c.currentTime + (o.at || 0), os = c.createOscillator(), g = c.createGain();
    os.type = o.type || 'sine'; os.frequency.setValueAtTime(f, t0); if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t0 + d);
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(o.v || .05, t0 + .012); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
    os.connect(g); g.connect(this.master); os.start(t0); os.stop(t0 + d + .05); },
  noise(d, o = {}) { if (!this.ok()) return; const c = this.ctx, n = c.sampleRate * d | 0, b = c.createBuffer(1, n, c.sampleRate), a = b.getChannelData(0);
    for (let i = 0; i < n; i++) a[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(), t0 = c.currentTime + (o.at || 0);
    s.buffer = b; fl.type = o.type || 'lowpass'; fl.frequency.setValueAtTime(o.f || 800, t0); if (o.to) fl.frequency.exponentialRampToValueAtTime(o.to, t0 + d);
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(o.v || .08, t0 + d * .15); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
    s.connect(fl); fl.connect(g); g.connect(this.master); s.start(t0); },
  beep() { this.tone(1300 + Math.random() * 700, .06, { type: 'square', v: .02 }); },
  click() { this.tone(820, .035, { type: 'square', v: .018 }); },
  clank() { this.noise(.22, { f: 2200, to: 180, v: .28 }); this.tone(72, .45, { v: .32, to: 38 }); },
  whoosh() { this.noise(1.2, { type: 'bandpass', f: 250, to: 4200, v: .14 }); },
  hum(d) { if (!this.ok()) return; const c = this.ctx, t0 = c.currentTime, o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), fl = c.createBiquadFilter();
    o.type = 'sawtooth'; o2.type = 'sine'; o.frequency.setValueAtTime(46, t0); o.frequency.exponentialRampToValueAtTime(110, t0 + d); o2.frequency.setValueAtTime(92, t0); o2.frequency.exponentialRampToValueAtTime(220, t0 + d);
    fl.type = 'lowpass'; fl.frequency.setValueAtTime(160, t0); fl.frequency.exponentialRampToValueAtTime(700, t0 + d);
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.13, t0 + d * .8); g.gain.exponentialRampToValueAtTime(.0001, t0 + d + .5);
    o.connect(fl); o2.connect(fl); fl.connect(g); g.connect(this.master); o.start(t0); o2.start(t0); o.stop(t0 + d + .6); o2.stop(t0 + d + .6); },
  chime() { this.tone(660, .6, { v: .06 }); this.tone(990, .8, { v: .05, at: .12 }); this.tone(1480, 1, { v: .04, at: .24 }); },
  mode(m) { if (m === 'red') { this.tone(900, .9, { type: 'sawtooth', v: .07, to: 70 }); this.noise(.8, { f: 2500, to: 120, v: .16 }); this.tone(55, 1, { v: .3, at: .35 }); }
    else { this.tone(180, .8, { type: 'triangle', v: .08, to: 1500 }); this.noise(.7, { type: 'bandpass', f: 300, to: 5000, v: .1 }); this.chime(); } },
};
['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, () => { if (Snd.on) Snd.init(); }, { once: false, passive: true }));

/* ================= THEME / MODE ================= */
const MODES = {
  cyan: { c: '#19e3ff', t: 'J.A.R.V.I.S. protocol restored', s: 'cyan interface online' },
  red:  { c: '#ff3347', t: 'Combat protocol engaged',        s: 'red interface online' },
};
let mode = L.get('ux-mode', 'cyan'); if (!MODES[mode]) mode = 'cyan';
function applyMode(m) {
  mode = m; if (m === 'red') root.setAttribute('data-mode', 'red'); else root.removeAttribute('data-mode');
  const f = $('#fav'); if (f) f.href = `assets/img/favicon-${m === 'red' ? 'red' : 'cyan'}.png`;
  const tc = $('meta[name=theme-color]'); if (tc) tc.content = m === 'red' ? '#0a0204' : '#02070b';
  L.set('ux-mode', m); syncButtons(); document.dispatchEvent(new CustomEvent('ux:mode', { detail: m }));
}
function setMode(m, origin) {
  if (m === mode) return;
  if (reduce) { applyMode(m); return; }
  const r = origin || { x: innerWidth - 120, y: 40 }, M = MODES[m];
  const fl = mk('div', 'mflash', `<div class="mt">${M.t}<small>${M.s}</small></div>`);
  fl.style.setProperty('--mc', M.c); fl.style.setProperty('--x', r.x + 'px'); fl.style.setProperty('--y', r.y + 'px');
  document.body.append(fl); Snd.mode(m);
  setTimeout(() => applyMode(m), 380); setTimeout(() => fl.remove(), 1800);
}
const toggleMode = origin => setMode(mode === 'red' ? 'cyan' : 'red', origin);

/* ================= BUILD CHROME ================= */
const logoSm = 'assets/img/zenvyx-logo-sm.gif';
function buildChrome() {
  document.body.classList.add('page-in');
  document.body.prepend(mk('div', 'sr', '<a href="#main">Skip to content</a>'));
  const cv = mk('canvas'); cv.id = 'bg'; document.body.prepend(cv);
  document.body.prepend(Object.assign(mk('div'), { id: 'glow' }));

  const links = NAV.map(id => { const p = PAGES.find(x => x.id === id); return `<a href="${p.f}" class="${p.id === pageId ? 'on' : ''}">${p.id === 'contact' ? 'Comms' : p.id === 'services' ? 'Pricing' : p.t}</a>`; }).join('');
  const nav = mk('header', 'nav', `<div class="wrap nav-in">
    <a class="brand" href="index.html" aria-label="Umbryx home"><img class="brand-logo" src="${logoSm}" alt="" width="40" height="40"><span class="brand-t"><b>UMBRYX</b><small>// J.A.R.V.I.S. ONLINE</small></span></a>
    <nav class="nl" aria-label="Main">${links}</nav>
    <div class="nav-act">
      <button class="modesw" id="modeBtn" aria-label="Switch between Jarvis (cyan) and Combat (red) mode" title="Switch mode (M)"><span class="ms-l">JARVIS</span><span class="ms-track"><i></i></span><span class="ms-r">COMBAT</span></button>
      <button class="ibtn" id="sndBtn" aria-pressed="false" title="Sound (S)">♪<span class="lbl"> <span id="sndLbl">Off</span></span></button>
      <button class="ibtn" id="menuBtn" aria-haspopup="dialog" title="All systems (G)">≡<span class="lbl"> Systems</span></button>
    </div></div><div class="nav-prog" id="navProg"></div>`);
  document.body.prepend(nav);

  const tiles = PAGES.map((p, i) => `<a class="systile ${p.id === pageId ? 'on' : ''}" href="${p.f}" style="--i:${i}" data-k="${(p.t + ' ' + p.s + ' ' + p.a.join(' ')).toLowerCase()}"><span class="n">SYS-${p.n}</span><h3>${p.t}</h3><p>${p.s}</p></a>`).join('');
  document.body.append(mk('div', 'sysmenu', `<div class="wrap"><div class="sysmenu-top"><div><div class="kick">All systems</div><h2 style="font-size:clamp(26px,4vw,42px);margin-top:10px">Systems index</h2></div>
    <div style="display:flex;gap:10px;align-items:center"><input id="sysQ" placeholder="search systems…" aria-label="Search systems" autocomplete="off"><button class="ibtn" id="sysX">✕ Close</button></div></div>
    <div class="sysgrid">${tiles}</div></div>`));
  $('.sysmenu').setAttribute('role', 'dialog'); $('.sysmenu').setAttribute('aria-label', 'All systems');

  document.body.append(mk('div', 'hudf', `<i class="k tl"></i><i class="k tr"></i><i class="k bl"></i><i class="k br"></i>
    <div class="hudbar"><span class="dot"></span><span>SYS NOMINAL</span><i>//</i><span>${cur.t.toUpperCase()}</span><i>//</i><span id="hudClock">--:--:--</span></div>`));
  $('.hudf').setAttribute('aria-hidden', 'true');

  const half = Math.ceil(PAGES.length / 2);
  const li = a => a.map(p => `<li><a href="${p.f}">${p.t}</a></li>`).join('');
  const foot = mk('footer', 'foot', `<div class="wrap"><div class="foot-g">
    <div><a class="brand" href="index.html" style="margin-bottom:16px"><img class="brand-logo" src="${logoSm}" alt="" width="40" height="40"><span class="brand-t"><b>UMBRYX</b><small>// STARK-GRADE GRIND</small></span></a>
      <p style="max-width:340px;font-size:16px">Developer, bot builder and part-time genius. Everything here is built with curiosity and a lot of cyan.</p></div>
    <div><h4>Systems</h4><ul class="cols2">${li(PAGES)}</ul></div>
    <div><h4>Links</h4><ul><li><a href="${CONFIG.invite}" target="_blank" rel="noopener">Add Zenvyx to Discord ↗</a></li><li><a href="${CONFIG.discord}">Discord</a></li><li><a href="${CONFIG.github}">GitHub</a></li><li><a href="#" id="ftMode">Switch mode</a></li></ul></div>
    </div><div class="fine"><span>© ${new Date().getFullYear()} UMBRYX · ALL SYSTEMS NOMINAL</span><span>Fan-made theme. Not affiliated with or endorsed by Marvel or Disney. "Umbryx Industries" is fictional.</span></div></div>`);
  document.body.append(foot);
}

function syncButtons() {
  const s = $('#sndBtn'); if (s) { s.setAttribute('aria-pressed', Snd.on); $('#sndLbl').textContent = Snd.on ? 'On' : 'Off'; }
  const v = $('#voiceBtn'); if (v) v.setAttribute('aria-pressed', Jv.on);
  $$('[data-sync=sound]').forEach(b => b.setAttribute('aria-pressed', Snd.on));
  $$('[data-sync=voice]').forEach(b => b.setAttribute('aria-pressed', Jv.on));
  $$('[data-sync=mode]').forEach(b => b.setAttribute('aria-pressed', mode === 'red'));
}

/* ================= JARVIS voice (optional) ================= */
const Jv = { on: L.get('ux-voice', '0') === '1',
  set(v) { this.on = v; L.set('ux-voice', v ? '1' : '0'); if (!v && window.speechSynthesis) speechSynthesis.cancel(); syncButtons(); },
  speak(t) { if (!this.on || !window.speechSynthesis) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.replace(/[•▸→]/g, ',')); const vs = speechSynthesis.getVoices();
    const v = vs.find(x => /en-GB/i.test(x.lang) && /male|daniel|google uk english male/i.test(x.name)) || vs.find(x => /en-GB/i.test(x.lang)) || vs.find(x => /^en/i.test(x.lang)); if (v) u.voice = v; u.rate = .95; u.pitch = .85; speechSynthesis.speak(u); } catch (e) {} } };

/* ================= NAV behaviours ================= */
function wireChrome() {
  $('#modeBtn').onclick = e => { const r = e.currentTarget.getBoundingClientRect(); toggleMode({ x: r.left + r.width / 2, y: r.top + r.height / 2 }); };
  $('#sndBtn').onclick = () => { Snd.set(!Snd.on); if (Snd.on) Snd.chime(); };
  const menu = $('.sysmenu'), q = $('#sysQ');
  const openM = () => { menu.classList.add('open'); document.body.style.overflow = 'hidden'; setTimeout(() => q.focus(), 200); Snd.click(); };
  const closeM = () => { menu.classList.remove('open'); document.body.style.overflow = ''; q.value = ''; filt(); };
  const filt = () => { const v = q.value.trim().toLowerCase(); $$('.systile', menu).forEach(t => t.classList.toggle('hide', v && !t.dataset.k.includes(v))); };
  q.oninput = filt; q.onkeydown = e => { if (e.key === 'Enter') { const t = $('.systile:not(.hide)', menu); if (t) t.click(); } };
  $('#menuBtn').onclick = () => menu.classList.contains('open') ? closeM() : openM();
  $('#sysX').onclick = closeM; menu.addEventListener('click', e => { if (e.target === menu || e.target.classList.contains('wrap')) closeM(); });
  const fm = $('#ftMode'); if (fm) fm.onclick = e => { e.preventDefault(); toggleMode(); };
  UX.openMenu = openM; UX.closeMenu = closeM;

  addEventListener('scroll', () => { $('#navProg').style.transform = `scaleX(${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`; }, { passive: true });
  const clk = () => { const d = new Date(); $('#hudClock').textContent = d.toTimeString().slice(0, 8); }; clk(); setInterval(clk, 1000);

  /* page transitions */
  const wipe = mk('div', 'wipe'); wipe.innerHTML = Array.from({ length: 6 }, (_, i) => `<i style="--n:${i}"></i>`).join(''); wipe.setAttribute('aria-hidden', 'true'); document.body.append(wipe);
  addEventListener('pageshow', e => { wipe.classList.remove('go'); });
  document.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a || e.defaultPrevented) return;
    const h = a.getAttribute('href'); if (!h || h[0] === '#' || a.target === '_blank' || a.hasAttribute('download') || /^(https?:|mailto:|tel:|javascript:)/i.test(h) || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    if (reduce) return; e.preventDefault(); Snd.whoosh(); wipe.classList.add('go'); setTimeout(() => { location.href = a.href; }, 420);
  });
  UX.go = f => { Snd.whoosh(); if (reduce) { location.href = f; return; } wipe.classList.add('go'); setTimeout(() => { location.href = f; }, 420); };

  /* shortcuts */
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeM(); UX.dock && UX.dock.close(); return; }
    if (e.metaKey || e.ctrlKey || e.altKey || isTyping() || $('#boot')) return;
    const k = e.key.toLowerCase();
    if (k === 'm') toggleMode(); else if (k === 's') { Snd.set(!Snd.on); if (Snd.on) Snd.chime(); } else if (k === 'j') { e.preventDefault(); UX.dock.toggle(); }
    else if (k === 'g') { menu.classList.contains('open') ? closeM() : openM(); } else if (k === 'b') UX.replayBoot();
  });
  /* konami */
  const KON = ['arrowup','arrowup','arrowdown','arrowdown','arrowleft','arrowright','arrowleft','arrowright','b','a']; let ki = 0;
  addEventListener('keydown', e => { if (isTyping()) return; ki = e.key.toLowerCase() === KON[ki] ? ki + 1 : (e.key.toLowerCase() === KON[0] ? 1 : 0); if (ki === KON.length) { ki = 0; UX.party(); UX.dock.say('Konami code accepted, sir. Initiating the house party protocol.'); } });
}

/* ================= PARTY MODE (easter egg) ================= */
let partying = false;
function party() {
  if (partying) return; partying = true; let h = 180; const base = root.getAttribute('data-mode');
  Snd.chime(); setTimeout(() => Snd.chime(), 400);
  const id = setInterval(() => { h = (h + 14) % 360; root.style.setProperty('--c', `hsl(${h} 100% 58%)`); root.style.setProperty('--c3', `hsl(${(h + 40) % 360} 90% 40%)`); document.dispatchEvent(new CustomEvent('ux:mode')); }, 90);
  setTimeout(() => { clearInterval(id); root.style.removeProperty('--c'); root.style.removeProperty('--c3'); partying = false; document.dispatchEvent(new CustomEvent('ux:mode')); }, 7000);
}

/* ================= BACKGROUND CANVAS ================= */
function startBg() {
  const c = $('#bg'), x = c.getContext('2d'); let W, H, dpr, col = '#19e3ff', fr = 0, sy = -1, mx = 0, my = 0;
  const P = Array.from({ length: innerWidth < 700 ? 38 : 80 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(.6, 2.2), v: rnd(.01, .05), a: rnd(.2, .8), d: rnd(.2, 1) }));
  const size = () => { dpr = Math.min(devicePixelRatio || 1, 1.5); W = c.width = innerWidth * dpr; H = c.height = innerHeight * dpr; };
  const readCol = () => { col = getComputedStyle(root).getPropertyValue('--c').trim() || '#19e3ff'; };
  size(); readCol(); addEventListener('resize', size); document.addEventListener('ux:mode', readCol);
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; const g = $('#glow'); if (g) g.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }, { passive: true });
  function frame() {
    if (document.hidden) { requestAnimationFrame(frame); return; }
    fr++; if (fr % 40 === 0) readCol();
    x.clearRect(0, 0, W, H); x.strokeStyle = col; x.fillStyle = col;
    const g = 90 * dpr, off = (scrollY * .25 * dpr) % g; x.globalAlpha = .05; x.lineWidth = 1; x.beginPath();
    for (let i = -1; i < W / g + 1; i++) { const px = i * g - mx * 12 * dpr; x.moveTo(px, 0); x.lineTo(px, H); }
    for (let j = -1; j < H / g + 1; j++) { const py = j * g - off; x.moveTo(0, py); x.lineTo(W, py); } x.stroke();
    x.globalAlpha = .14; x.beginPath(); for (let i = 0; i < W / g + 1; i++) for (let j = 0; j < H / g + 1; j++) { const px = i * g - mx * 12 * dpr, py = j * g - off; x.moveTo(px - 4 * dpr, py); x.lineTo(px + 4 * dpr, py); x.moveTo(px, py - 4 * dpr); x.lineTo(px, py + 4 * dpr); } x.stroke();
    for (const p of P) { if (!reduce) p.y -= p.v / 400; if (p.y < -.02) { p.y = 1.02; p.x = Math.random(); }
      const px = p.x * W - mx * 24 * p.d * dpr, py = ((p.y * H - scrollY * .15 * p.d * dpr) % H + H) % H; x.globalAlpha = p.a * (.5 + .5 * Math.sin(fr / 40 + p.x * 20)); x.fillRect(px, py, p.r * dpr, p.r * dpr); }
    if (!reduce) { if (sy < 0 && Math.random() < .004) sy = 0; if (sy >= 0) { sy += 6 * dpr; const gr = x.createLinearGradient(0, sy - 120 * dpr, 0, sy); gr.addColorStop(0, 'transparent'); gr.addColorStop(1, col); x.globalAlpha = .07; x.fillStyle = gr; x.fillRect(0, sy - 120 * dpr, W, 120 * dpr); x.fillStyle = col; if (sy > H + 120 * dpr) sy = -1; } }
    x.globalAlpha = 1; requestAnimationFrame(frame);
  }
  frame();
}

/* ================= helpers: reveal, count, type, scramble ================= */
function startFx() {
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const t = e.target; t.classList.add('in'); io.unobserve(t);
    $$('[data-w]', t).forEach(b => b.style.width = b.dataset.w + '%'); if (t.matches('[data-w]')) t.style.width = t.dataset.w + '%';
    $$('.ring[data-p]', t).forEach(r => r.style.setProperty('--p', r.dataset.p)); if (t.matches('.ring[data-p]')) t.style.setProperty('--p', t.dataset.p);
    $$('[data-count]', t).forEach(countUp); if (t.matches('[data-count]')) countUp(t); }), { threshold: .12 });
  $$('.rv,[data-w],.ring[data-p],[data-count]').forEach((e, i) => { if (e.classList.contains('rv') && e.dataset.d == null && e.parentElement) { const sib = [...e.parentElement.children].filter(s => s.classList.contains('rv')); e.style.setProperty('--d', Math.min(sib.indexOf(e), 6) * 90 + 'ms'); } io.observe(e); });
  UX.observe = el => io.observe(el);
  $$('.holo[data-holo]').forEach(h => holoMount(h, h.dataset.holo));
  $$('.panel').forEach(p => { if (!p.querySelector(':scope>.spot')) p.prepend(mk('i', 'spot')); p.addEventListener('pointermove', e => { const r = p.getBoundingClientRect(); p.style.setProperty('--mx', e.clientX - r.left + 'px'); p.style.setProperty('--my', e.clientY - r.top + 'px'); }); });
}
function countUp(el) { if (el.dataset.done) return; el.dataset.done = 1; const to = +el.dataset.count, suf = el.dataset.suffix || '', dec = +(el.dataset.dec || 0); if (reduce) { el.textContent = to.toFixed(dec) + suf; return; }
  const t0 = performance.now(), d = 1500; (function f(t) { const k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 3); el.textContent = (to * e).toFixed(dec) + suf; if (k < 1) requestAnimationFrame(f); })(t0); }
function scramble(el, final, ms = 900) { if (reduce) { el.textContent = final; return Promise.resolve(); } const ch = '▓▒░#@%&*+/<>01'; const t0 = performance.now();
  return new Promise(res => (function f(t) { const k = Math.min(1, (t - t0) / ms); el.textContent = [...final].map((c, i) => (c === ' ' || i < k * final.length) ? c : ch[Math.random() * ch.length | 0]).join(''); k < 1 ? requestAnimationFrame(f) : res(); })(t0)); }
function typer(el, list, o = {}) { let i = 0, n = 0, del = false; (function tick() { const w = list[i]; n += del ? -1 : 1; el.textContent = w.slice(0, n); let d = del ? 28 : 65;
  if (!del && n === w.length) { del = true; d = o.hold || 1500; } else if (del && n === 0) { del = false; i = (i + 1) % list.length; d = 300; } setTimeout(tick, reduce ? 1e9 : d); })(); }
async function typeInto(el, text, sp = 22, beep = false) { if (reduce) { el.textContent = text; return; } el.textContent = ''; for (let i = 0; i < text.length; i++) { el.textContent += text[i]; if (beep && i % 3 === 0 && text[i] !== ' ') Snd.beep(); await sleep(sp); } }


/* ================= HOLOGRAM ================= */
function holoObj(type) {
  if (type === 'none') return '';
  const img = `<img src="assets/img/zenvyx-logo.gif" alt="" draggable="false">`;
  if (type === 'ai') { let h = ''; for (let i = 0; i < 6; i++) h += `<i class="mer" style="--i:${i}"></i>`;
    [-60, -30, 0, 30, 60].forEach(a => { const k = Math.cos(a * Math.PI / 180), y = Math.sin(a * Math.PI / 180); h += `<i class="lat" style="--k:${k.toFixed(3)};--y:${(y * -50).toFixed(1)}%"></i>`; });
    for (let i = 0; i < 16; i++) { const t = Math.acos(1 - 2 * (i + .5) / 16), ph = Math.PI * (1 + Math.sqrt(5)) * i, x = Math.sin(t) * Math.cos(ph) * .5, y = Math.cos(t) * .5, z = Math.sin(t) * Math.sin(ph) * .5;
      h += `<i class="nd" style="transform:translate3d(calc(var(--hs)*${x.toFixed(3)}),calc(var(--hs)*${y.toFixed(3)}),calc(var(--hs)*${z.toFixed(3)}));animation-delay:${(i * .23).toFixed(2)}s"></i>`; }
    return `<div class="spin">${h}<i class="hcore"></i></div>`; }
  if (type === 'cube') { const f = c => [0, 1, 2, 3, 4, 5].map(i => `<i class="f ${c}" style="--n:${i}"></i>`).join('');
    return `<div class="spin"><div class="cube">${f('')}</div><div class="cube sm">${f('')}</div><i class="hcore"></i></div>`; }
  return `<div class="spin sway"><div class="r3d"></div><div class="r3d b"></div><div class="lgl" style="--z:-22px;opacity:.28">${img}</div><div class="lgl" style="--z:0px">${img}</div><div class="lgl" style="--z:22px;opacity:.32">${img}</div></div>`;
}
function holoMount(el, type) {
  if (!el.dataset.ready) { el.dataset.ready = 1;
    el.innerHTML = `<div class="beam"></div><div class="base"><i></i><i></i><i></i></div><div class="obj"></div><div class="pts">${Array.from({ length: 14 }, () => `<i style="left:${rnd(22, 78) | 0}%;animation-delay:${rnd(0, 5).toFixed(1)}s;animation-duration:${rnd(3, 6).toFixed(1)}s"></i>`).join('')}</div>`;
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); el.style.setProperty('--ry', ((e.clientX - r.left) / r.width * 2 - 1) * 28 + 'deg'); el.style.setProperty('--rx', ((e.clientY - r.top) / r.height * 2 - 1) * -12 + 'deg'); });
    el.addEventListener('pointerleave', () => { el.style.setProperty('--ry', '0deg'); el.style.setProperty('--rx', '0deg'); });
    el.addEventListener('click', () => { el.classList.remove('glitch'); void el.offsetWidth; el.classList.add('glitch'); Snd.beep(); }); }
  const o = $('.obj', el); o.classList.remove('boot'); void o.offsetWidth; o.innerHTML = holoObj(type); o.classList.add('boot'); el.dataset.holo = type;
}

/* ================= JARVIS DOCK ================= */
function buildDock() {
  const btn = mk('button', 'dock-btn', `<img src="${logoSm}" alt="Open J.A.R.V.I.S. assistant">`); btn.setAttribute('aria-label', 'Open J.A.R.V.I.S. assistant (J)');
  const toast = mk('div', 'dock-toast', '<b>J.A.R.V.I.S.</b><span></span>');
  const panel = mk('div', 'dock-panel', `<div class="dock-h"><img src="${logoSm}" alt=""><div><b>J.A.R.V.I.S.</b><small>● LINK ACTIVE</small></div>
    <div class="sp"><button class="ibtn" id="voiceBtn" aria-pressed="false" title="Speak replies aloud" style="height:30px;padding:0 9px">Voice</button><button class="ibtn" id="dockX" aria-label="Close" style="height:30px;min-width:30px;padding:0">✕</button></div></div>
    <div class="dock-log" id="dockLog" aria-live="polite"></div>
    <div class="dock-chips">${['help', 'projects', 'zenvyx', 'suit up', 'joke'].map(c => `<button data-c="${c}">${c}</button>`).join('')}</div>
    <form class="dock-in" id="dockForm"><span>&gt;</span><input id="dockIn" placeholder="talk to jarvis…" autocomplete="off" spellcheck="false" aria-label="Message J.A.R.V.I.S."></form>`);
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'J.A.R.V.I.S. assistant');
  document.body.append(toast, panel, btn);
  const log = $('#dockLog'); let opened = false, busy = false;
  const hr = new Date().getHours(), greet = hr < 5 ? 'It is rather late' : hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  async function say(t, instant) { const m = mk('div', 'msg j'); log.append(m); Jv.speak(t); if (instant || reduce) m.textContent = t; else { for (let i = 0; i < t.length; i += 2) { m.textContent = t.slice(0, i + 2); log.scrollTop = 1e6; if (i % 6 === 0) Snd.beep(); await sleep(12); } m.textContent = t; } log.scrollTop = 1e6; }
  const user = t => { const m = mk('div', 'msg u'); m.textContent = t; log.append(m); log.scrollTop = 1e6; };
  function open() { panel.classList.add('open'); toast.classList.remove('show'); Snd.click(); if (!opened) { opened = true; say(`${greet}, sir. I'm J.A.R.V.I.S., the assistant of this site. Type "help" to see what I can do.`); } setTimeout(() => $('#dockIn').focus(), 250); }
  const close = () => panel.classList.remove('open');
  const toggle = () => panel.classList.contains('open') ? close() : open();
  btn.onclick = toggle; $('#dockX').onclick = close; $('#voiceBtn').onclick = () => { Jv.set(!Jv.on); if (Jv.on) say('Voice output enabled, sir.', true); };
  $$('.dock-chips button', panel).forEach(b => b.onclick = () => run(b.dataset.c));
  $('#dockForm').onsubmit = e => { e.preventDefault(); const v = $('#dockIn').value.trim(); $('#dockIn').value = ''; if (v) run(v); };
  const jokes = ['Why do programmers prefer dark mode? Because light attracts bugs.', 'There are 10 kinds of people: those who understand binary and those who do not.', 'A SQL query walks into a bar, approaches two tables and asks: may I join you?', 'I would tell you a UDP joke, but you might not get it.', 'My code never has bugs. It just develops random unexpected features.'];
  const lost = ['I do not have a protocol for that yet, sir. Try "help".', 'Unable to process that request. I am, regrettably, only mostly omniscient.', 'Noted, sir. Not understood, but noted.', 'That is outside my current parameters. Shall I search the web? (I cannot.)'];
  function nav(f, label) { say(`Opening ${label}, sir.`); setTimeout(() => UX.go(f), 900); }
  async function run(raw) {
    user(raw); const t = raw.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(); Snd.click();
    if (/^(help|\?|commands)$/.test(t)) return say('Protocols available, sir:\n• go <page>  (about, projects, zenvyx, jarvis, skills, lab, marks, log, industries, status, protocols, holo, services, contact)\n• suit up / stand down\n• mode red / mode cyan\n• sound on|off · voice on|off\n• time · status · joke · invite\n• house party · boot · clear');
    if (/^(hi|hello|hey|yo|sup|good (morning|evening|afternoon))/.test(t)) return say(`${greet}, sir. How may I be of service?`);
    if (/(suit up|combat|red mode|mode red|red)$/.test(t) || t === 'suit up') { setMode('red'); return say('Engaging combat protocol. Do try not to destroy the website, sir.'); }
    if (/(stand down|cyan|mode cyan|jarvis mode|mode jarvis|calm)/.test(t)) { setMode('cyan'); return say('Standing down. Jarvis interface restored.'); }
    if (/^mode$/.test(t)) return say(`Current mode: ${mode === 'red' ? 'combat (red)' : 'Jarvis (cyan)'}.`);
    if (/sound on|sounds on/.test(t)) { Snd.set(true); Snd.chime(); return say('Audio enabled, sir.'); }
    if (/sound off|mute/.test(t)) { Snd.set(false); return say('Audio disabled. Back to silent running.'); }
    if (/voice on/.test(t)) { Jv.set(true); return say('Voice output enabled, sir.'); }
    if (/voice off/.test(t)) { Jv.set(false); return say('Voice output disabled.'); }
    if (/house party|party/.test(t)) { party(); return say('House party protocol engaged. All systems, lights on.'); }
    if (/^(boot|reboot|restart|replay)/.test(t)) { say('Rebooting all systems, sir.'); return setTimeout(() => UX.replayBoot(), 900); }
    if (t === 'clear' || t === 'cls') { log.innerHTML = ''; return; }
    if (/time|clock/.test(t)) return say(`Local time is ${new Date().toLocaleTimeString()}, sir.`);
    if (/status|diagnos|systems?$/.test(t)) return say('All systems nominal. Core 100%, gateway latency 42 ms, cogs loaded. (Figures are for show, sir. The real bot keeps its own books.)');
    if (/joke|funny/.test(t)) return say(pick(jokes));
    if (/thank/.test(t)) return say('Always a pleasure, sir.');
    if (/invite|add (the )?bot|add zenvyx/.test(t)) { say('Opening the Zenvyx invite in a new tab, sir.'); return setTimeout(() => window.open(CONFIG.invite, '_blank', 'noopener'), 700); }
    if (/who are you|what are you/.test(t)) return say("I am J.A.R.V.I.S., the interface of this site. Umbryx built me to guide visitors, mostly by showing off.");
    if (/who is umbryx|about umbryx|about/.test(t) && !/^go /.test(t)) { say('Umbryx: chill, a little introverted, happiest when grinding and leveling up. Builds Discord bots and AI assistants, learning Python, APIs and backend. Say "go about" for the full dossier.'); return; }
    if (/pric|service|hire|buy|order|payment|cost|how much/.test(t) && !/^go /.test(t)) return say('Services, sir:\n• Discord server setup: ₹100 basic, ₹1000 full\n• Bots: ₹100 basic, ₹1000 AI-integrated with lifetime support\n• Websites and anything else: custom quote\nSay "go services" for the full menu.');
    if (/project|build|armory/.test(t) && !/^go /.test(t)) return say('Three builds on record, sir:\n• Zenvyx — public all-in-one Discord bot\n• Zenvyx AI — private voice chatbot\n• Jarvis — private PC assistant\nSay "go projects" for details.');
    if (/zenvyx/.test(t) && !/^go /.test(t)) return say('Zenvyx: an all-in-one Discord bot with 600+ commands across moderation, music, fun and server management. Say "invite" to add it, or "go zenvyx".');
    const g = t.replace(/^(go to|go|open|show me|take me to|goto|visit)\s+/, ''); const hit = PAGES.find(p => p.a.includes(g) || p.id === g || p.t.toLowerCase() === g);
    if (hit) return nav(hit.f, hit.t);
    say(pick(lost));
  }
  UX.dock = { open, close, toggle, say, toast(msg, ms = 6500) { if (panel.classList.contains('open')) return; toast.lastChild.textContent = msg; toast.classList.add('show'); setTimeout(() => toast.classList.remove('show'), ms); } };
  let typed = ''; addEventListener('keydown', e => { if (isTyping() || e.key.length !== 1) return; typed = (typed + e.key.toLowerCase()).slice(-6); if (typed === 'jarvis') { open(); typed = ''; } });
  syncButtons();
}

/* ================= BOOT SEQUENCE ================= */
function bootText(m) {
  const hr = new Date().getHours(), g = hr < 5 ? 'It is rather late' : hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  if (m === 'red') return {
    checks: [['Combat override', 'ENGAGED'], ['Power reroute', '100%'], ['Targeting overlay', 'LOCKED'], ['Shield grid', 'ARMED'], ['Discord gateway', 'LINKED'], ['Zenvyx cogs', '600+ LOADED'], ['J.A.R.V.I.S.', 'COMBAT READY']],
    lines: ['Combat protocol engaged.', 'All weapons… figuratively speaking… online.', 'Ready when you are, sir.'], pl: 'WEAPONS GRID', hdr: 'COMBAT MODE' };
  return {
    checks: [['Neural link', 'SYNCED'], ['Core power', '100%'], ['HUD overlay', 'ONLINE'], ['Python runtime', 'READY'], ['Discord gateway', 'LINKED'], ['Zenvyx cogs', '600+ LOADED'], ['J.A.R.V.I.S.', 'ONLINE']],
    lines: [`${g}, sir. Initializing systems.`, 'All systems nominal.', 'Welcome back, sir.'], pl: 'CORE POWER', hdr: 'JARVIS MODE' };
}
const compass = Array.from({ length: 36 }, (_, i) => String(i * 10).padStart(3, '0')).join(' · ');
async function runBoot() {
  const m = mode, T = bootText(m);
  const el = mk('div', 'boot closed'); el.id = 'boot'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'System start-up');
  const ring = (r, da, w = 2, extra = '') => `<circle cx="100" cy="100" r="${r}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-dasharray="${da}" ${extra}/>`;
  el.innerHTML = `
  <div class="b-gate" id="bGate"><div class="gate-ring" id="bGo" role="button" tabindex="0" aria-label="Initialize with sound">
      <svg class="g1" viewBox="0 0 100 100">${ring(46, '18 6', 1.4).replace(/cx="100" cy="100"/, 'cx="50" cy="50"')}</svg><svg class="g2" viewBox="0 0 100 100">${ring(38, '2 5', 1.4).replace(/cx="100" cy="100"/, 'cx="50" cy="50"')}</svg></div>
    <div class="gate-t">Initialize J.A.R.V.I.S.</div>
    <div class="gate-s"><span>click the core for sound</span><button id="bSilent">silent start</button></div></div>
  <div class="visor" id="bVisor"><div class="grid"></div><div class="vig"></div>
    <div class="top"><div class="comp"><div>${compass} · ${compass}</div></div></div>
    <div class="corner tl">STARK-OS 7.7 // ${T.hdr}<br>USER: UMBRYX</div><div class="corner tr">LAT 28.61 · LON 77.20<br>ALT 000 · VEL 000</div>
    <div class="corner bl">ZENVYX LINK<br>PORT 443 · SECURE</div><div class="corner br">BUILD ${new Date().getFullYear()}.${String(new Date().getMonth() + 1).padStart(2, '0')}<br>ALL SYSTEMS ${m === 'red' ? 'ARMED' : 'GO'}</div>
    <div class="col l"><h5>SYSTEM CHECK</h5><div id="bChecks">${T.checks.map(c => `<div class="chk"><span>${c[0]}</span><b>${c[1]}</b></div>`).join('')}</div></div>
    <div class="col r"><h5>TELEMETRY</h5>${['PWR', 'TEMP', 'LINK', 'CPU'].map(k => `<div class="tel" data-k="${k}"><div>${k}<span>--</span></div><i style="--v:10%"></i></div>`).join('')}</div>
    <div class="center">
      <svg class="r4" viewBox="0 0 200 200" style="inset:-8%;width:116%;height:116%">${ring(99, '1 7', 1.5)}</svg>
      <svg class="r1" viewBox="0 0 200 200">${ring(96, '46 10', 5)}${ring(90, '1 5', 1.5)}</svg>
      <svg class="r2" viewBox="0 0 200 200" style="inset:9%;width:82%;height:82%">${ring(96, '70 30 20 40', 3)}</svg>
      <svg class="r3" viewBox="0 0 200 200" style="inset:14%;width:72%;height:72%">${ring(98, '2 3', 1)}</svg>
      <svg viewBox="0 0 200 200"><circle class="prog" cx="100" cy="100" r="104" fill="none" stroke="var(--w)" stroke-width="2" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg>
      <div class="blogo"><img src="${logoSm}" alt=""></div>
      <div class="pct"><span id="bPct">0</span>%<small>${T.pl}</small></div></div>
    <div class="sub" id="bSub"></div></div>
  <div class="seam" id="bSeam"></div>
  <div class="plate t"><i></i></div><div class="plate b"><i></i></div><div class="flash" id="bFlash"></div>
  <button class="b-skip" id="bSkip" aria-label="Skip intro">SKIP ▸▸</button>`;
  document.body.append(el);
  const $b = s => $(s, el); let skipped = false, go;
  const skipP = new Promise(r => go = r);
  const wait = async ms => { await Promise.race([sleep(ms), skipP]); if (skipped) throw 'skip'; };
  const skip = () => { if (skipped) return; skipped = true; go(); };
  $b('#bSkip').onclick = skip;
  const keySkip = e => { if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') { if (e.target.id === 'bGo') return; e.preventDefault(); skip(); } };
  addEventListener('keydown', keySkip);

  /* gate: wait for choice (auto-start silent after 7s) */
  let withSound = false;
  await Promise.race([new Promise(r => { $b('#bGo').onclick = () => { withSound = true; r(); }; $b('#bGo').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { withSound = true; r(); } }; $b('#bSilent').onclick = r; setTimeout(r, 7000); }), skipP]);
  if (withSound) { Snd.set(true); } Snd.init();
  const visor = $b('#bVisor'), seam = $b('#bSeam'), pctEl = $b('#bPct'), prog = $b('.prog'), sub = $b('#bSub');
  let telTimer;
  try {
    if (skipped) throw 'skip';
    $b('#bGate').classList.add('hide'); Snd.hum(7.2);
    await wait(400); el.classList.remove('closed'); seam.classList.add('on'); Snd.beep();
    await wait(900); Snd.clank(); seam.classList.add('off'); el.classList.add('slit'); visor.classList.add('on'); visor.classList.add('flick');
    await wait(1500); el.classList.add('open'); visor.classList.add('hud'); Snd.whoosh();
    telTimer = setInterval(() => $$('.tel', el).forEach(t => { const v = rnd(35, 98) | 0, k = t.dataset.k; t.querySelector('span').textContent = k === 'TEMP' ? (v / 2 | 0) + '°C' : k === 'LINK' ? v + '%' : v + '%'; t.querySelector('i').style.setProperty('--v', v + '%'); }), 380);
    await wait(900); visor.classList.add('logo'); Snd.chime();
    await wait(500); typeInto(sub, T.lines[0], 28, true);
    await wait(900);
    const rows = $$('.chk', el), N = rows.length;
    for (let i = 0; i < N; i++) { rows[i].classList.add('show'); Snd.beep(); const p = Math.round((i + 1) / N * 100); pctEl.textContent = p; prog.style.strokeDashoffset = 100 - p; await wait(i === 1 ? 460 : 340); if (i === 3) typeInto(sub, T.lines[1], 22); }
    clearInterval(telTimer); $$('.tel', el).forEach(t => { t.querySelector('i').style.setProperty('--v', '100%'); });
    await wait(500); typeInto(sub, T.lines[2], 30, true); Snd.chime();
    await wait(1500);
    $b('#bFlash').classList.add('go'); Snd.whoosh(); await wait(260);
  } catch (e) { /* skipped */ }
  clearInterval(telTimer); removeEventListener('keydown', keySkip);
  if (skipped) { el.style.transition = 'opacity .35s'; }
  finishBoot(el);
}
function finishBoot(el) {
  S.set('ux-booted', '1'); root.classList.remove('booting'); el.classList.add('out'); readyRes();
  setTimeout(() => el.remove(), 1000);
}
const UX = window.UX = { holoMount, PAGES, CONFIG, Snd, Jv, ready, setMode, toggleMode, party, countUp, scramble, typer, typeInto, sleep, rnd, pick, mk, $, $$, store: L, reduce,
  get mode() { return mode; },
  replayBoot() { S.set('ux-booted', ''); location.reload(); },
  onMode(fn) { document.addEventListener('ux:mode', () => fn(mode)); } };

/* ================= INIT ================= */
function init() {
  buildChrome(); applyMode(mode); wireChrome(); startBg(); startFx(); buildDock(); syncButtons();
  const show = !S.get('ux-booted', '') && !reduce && !/[?&]noboot/.test(location.search);
  if (show) runBoot(); else { root.classList.remove('booting'); readyRes(); }
  ready.then(() => { if (pageId === 'home') setTimeout(() => UX.dock.toast('Good to see you, sir. Tap me, or press J, for a guided tour.'), 2500); });
}
init(); /* script sits at the end of <body>, so the page markup is already parsed */
})();
