// =====================================================
//  HAPPY ANNIVERSARY — the page
// =====================================================
let ANNIV = null;            // filled in once the vault is unlocked
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => 1 - Math.pow(1 - clamp(t), 3);
const easeIO = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const pad2 = n => String(n).padStart(2, "0");
const REDUCED = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
const GLYPHS = (LANG === "el" ? "ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ" : "ABCDEFGHIJKLMNOPQRSTUVWXYZ") + "0123456789♥·";

function toast(text) {
  const t = document.createElement("div");
  t.className = "toast"; t.textContent = text; t.setAttribute("role", "status");
  $("#toasts").appendChild(t);
  requestAnimationFrame(() => t.classList.add("show"));
  setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 400); }, 3000);
}

// ---------- sound kit (all synthesised in the browser) ----------
const Snd = (() => {
  let ctx = null, out = null, noiseBuf = null, muted = false;
  try { muted = localStorage.getItem("annivMute") === "1"; } catch (e) {}
  let probe = null, probeBuf = null, voices = 0;
  // master chain: gain → soft clip → speakers. No stateful compressor, so one bad
  // sample can never latch the whole output into silence.
  const chain = () => {
    try { if (out) out.disconnect(); } catch (e) {}
    out = ctx.createGain(); out.gain.value = .5;
    const clip = ctx.createWaveShaper(), n = 1024, curve = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; curve[i] = Math.tanh(x * 1.4) / Math.tanh(1.4); }
    clip.curve = curve;
    probe = ctx.createAnalyser(); probe.fftSize = 256; probeBuf = new Float32Array(probe.fftSize);
    out.connect(clip); clip.connect(ctx.destination); clip.connect(probe);
  };
  const init = () => {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    if (ctx && ctx.state === "closed") ctx = null;
    if (!ctx) {
      ctx = new AC(); chain();
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      // watchdog: if the output ever turns to garbage, rebuild it
      setInterval(() => {
        if (!probe) return;
        probe.getFloatTimeDomainData(probeBuf);
        for (let i = 0; i < probeBuf.length; i++) if (!Number.isFinite(probeBuf[i])) { chain(); break; }
        if (ctx.state !== "running" && !document.hidden) ctx.resume().catch(() => {});
      }, 1500);
      document.addEventListener("visibilitychange", () => { if (!document.hidden && ctx) ctx.resume().catch(() => {}); });
    }
    if (ctx.state !== "running") ctx.resume().catch(() => {});
  };
  // too many overlapping sounds at once is what chokes phones; cap them
  const on = () => { if (!ctx || muted) return false; if (ctx.state !== "running") ctx.resume().catch(() => {}); return voices < 48; };
  const track = (node, end) => { voices++; node.onended = () => { voices--; }; };
  const tone = (f, t, len, vol = .2, type = "sine", f2) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + len);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g).connect(out); track(o); o.start(t); o.stop(t + len + .05);
  };
  const noise = (t, len, { type = "bandpass", f = 2000, f2, q = 1, vol = .3, attack = .005 } = {}) => {
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; s.loop = true;
    fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + len);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    s.connect(fl).connect(g).connect(out); track(s); s.start(t, Math.random()); s.stop(t + len + .05);
  };
  const T = () => ctx.currentTime;
  return {
    init,
    get muted() { return muted; },
    toggle() { muted = !muted; try { localStorage.setItem("annivMute", muted ? "1" : "0"); } catch (e) {} return muted; },
    chime() { if (!on()) return; const t = T(); [659, 784, 988, 1319].forEach((f, i) => tone(f, t + i * .09, 1.6, .12)); },
    fanfare() { if (!on()) return; const t = T(); [523, 659, 784, 1047, 1319].forEach((f, i) => { tone(f, t + i * .11, .9, .12, "triangle"); tone(f * 2, t + i * .11, .5, .03); }); tone(1047, t + .6, 1.8, .1); tone(1568, t + .6, 1.8, .06); },
    pop() { if (!on()) return; const t = T(); tone(180, t, .25, .25, "triangle"); tone(90, t, .3, .2); },
    click() { if (!on()) return; const t = T(); tone(900, t, .06, .12, "triangle", 500); noise(t, .025, { type: "highpass", f: 3500, vol: .12 }); },
    bubble() { if (!on()) return; const t = T(); tone(380 + Math.random() * 200, t, .14, .12, "sine", 900 + Math.random() * 400); },
    paper() { if (!on()) return; const t = T(); noise(t, .45, { f: 2600, q: .7, vol: .28, attack: .03 }); noise(t + .12, .3, { f: 4200, q: 1, vol: .14 }); },
    whoosh() { if (!on()) return; const t = T(); noise(t, .7, { f: 250, f2: 3200, q: .9, vol: .35, attack: .3 }); },
    swoosh() { if (!on()) return; const t = T(); noise(t, .5, { f: 3500, f2: 300, q: .9, vol: .3, attack: .12 }); },
    shutter() { if (!on()) return; const t = T(); noise(t, .04, { type: "highpass", f: 2500, vol: .5 }); noise(t + .08, .07, { type: "highpass", f: 1800, vol: .45 }); tone(2200, t, .05, .04, "square"); },
    tick() { if (!on()) return; const t = T(); noise(t, .035, { type: "highpass", f: 4000, vol: .22 }); tone(1800, t, .03, .03, "square"); },
    sparkle() { if (!on()) return; const t = T(); for (let i = 0; i < 7; i++) tone(1600 + Math.random() * 2600, t + i * .045, .3, .05); },
    boom() { if (!on()) return; const t = T(); tone(140, t, 1.3, .55, "sine", 38); noise(t, .5, { type: "lowpass", f: 500, f2: 80, vol: .35, attack: .01 }); },
    crack() { if (!on()) return; const t = T(); noise(t, .09, { type: "highpass", f: 1400, vol: .55 }); noise(t + .05, .12, { f: 900, q: 2, vol: .3 }); tone(260, t, .12, .2, "triangle", 70); },
    heartbeat() { if (!on()) return; const t = T(); tone(72, t, .2, .7, "sine", 42); tone(66, t + .26, .22, .55, "sine", 40); },
    scribble() { if (!on()) return; const t = T(); for (let i = 0; i < 7; i++) noise(t + i * .09 + Math.random() * .04, .07, { f: 3000 + Math.random() * 1500, q: 3, vol: .09 }); },
    firework() {
      if (!on()) return; const t = T();
      noise(t, .55, { f: 800, f2: 3000, q: 2, vol: .12, attack: .4 });
      tone(110, t + .55, .9, .4, "sine", 40); noise(t + .55, .6, { type: "lowpass", f: 1200, f2: 200, vol: .35 });
      for (let i = 0; i < 6; i++) noise(t + .75 + Math.random() * .8, .03, { type: "highpass", f: 3000, vol: .12 });
    }
  };
})();

// ---------- golden glow particles ----------
const Glow = (() => {
  const c = $("#glow"), g = c.getContext("2d");
  let W, H, dpr, parts = [], boost = 0;
  const resize = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  const spawn = (y) => ({ x: Math.random() * W, y: y ?? H + 20, r: 1 + Math.random() * 3.5, s: .2 + Math.random() * .6, a: .15 + Math.random() * .5, w: Math.random() * Math.PI * 2, hue: Math.random() < .35 ? "232,162,155" : "255,216,74" });
  function loop() {
    g.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.y -= p.s * (1 + boost * 3); p.w += .02; p.x += Math.sin(p.w) * .3;
      if (p.y < -20) Object.assign(p, spawn());
      const grd = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 6);
      grd.addColorStop(0, `rgba(${p.hue},${p.a})`); grd.addColorStop(1, `rgba(${p.hue},0)`);
      g.fillStyle = grd; g.beginPath(); g.arc(p.x, p.y, p.r * 6, 0, Math.PI * 2); g.fill();
    }
    boost *= .96;
    requestAnimationFrame(loop);
  }
  return {
    start() { resize(); addEventListener("resize", resize); const n = REDUCED ? 0 : innerWidth < 600 ? 40 : 70; for (let i = 0; i < n; i++) parts.push(spawn(Math.random() * H)); loop(); },
    burst() { boost = 1; }
  };
})();

// ---------- text decode ----------
function decode(el, dur = 1000) {
  const text = el.dataset.text || el.textContent; el.dataset.text = text;
  if (REDUCED) { el.textContent = text; return; }
  const t0 = performance.now();
  const step = now => {
    const p = Math.min(1, (now - t0) / dur), n = Math.floor(p * text.length);
    let s = text.slice(0, n);
    for (let i = n; i < text.length; i++) s += text[i] === " " ? " " : GLYPHS[(Math.random() * GLYPHS.length) | 0];
    el.textContent = s; if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ---------- scroll engine ----------
const Scroll = (() => {
  const items = [];
  (function loop() {
    const vh = innerHeight;
    for (const it of items) {
      const r = it.el.getBoundingClientRect();
      const p = clamp(it.pin ? -r.top / Math.max(1, r.height - vh) : (vh - r.top) / (vh + r.height));
      if (Math.abs(p - it.last) > .0005) { it.last = p; it.fn(p); }
    }
    requestAnimationFrame(loop);
  })();
  return { add: (el, fn, pin = false) => items.push({ el, fn, pin, last: -1 }) };
})();

// ---------- photos (folder files or uploaded on this phone) ----------
const Photos = (() => {
  const mem = {}; let dbp = null;
  const db = () => dbp || (dbp = new Promise((res, rej) => {
    if (!window.indexedDB) return rej(new Error("no db"));
    const r = indexedDB.open("annivPhotos", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("p");
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const tx = (mode, fn) => db().then(d => new Promise((res, rej) => { const t = d.transaction("p", mode); fn(t.objectStore("p")); t.oncomplete = res; t.onerror = () => rej(t.error); }));
  return {
    async load() { try { await tx("readonly", st => { const q = st.openCursor(); q.onsuccess = () => { const c = q.result; if (c) { mem[c.key] = c.value; c.continue(); } }; }); } catch (e) {} },
    get: i => mem[i] || null,
    async set(i, v) { mem[i] = v; try { await tx("readwrite", st => st.put(v, i)); return true; } catch (e) { return false; } },
    async remove(i) { delete mem[i]; try { await tx("readwrite", st => st.delete(i)); } catch (e) {} }
  };
})();
function shrink(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1600 / Math.max(img.width, img.height));
      const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); res(c.toDataURL("image/jpeg", .86));
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("bad image")); };
    img.src = url;
  });
}
const secretUrl = {};
const photoUrl = i => Photos.get(i) || secretUrl[i] || "";
const phHTML = i => `<div class="ph" data-i="${i}"><img alt="${(ANNIV.photos[i].caption || "").replace(/"/g, "&quot;")}"><div class="ph-empty"><b>${pad2(i + 1)}</b>${t("addPhoto")}<br>private/photos/${ANNIV.photos[i].file || pad2(i + 1)}.jpg</div></div>`;
const photoOk = {};
function hydratePhotos() {
  $$(".ph[data-i]").forEach(ph => {
    const i = +ph.dataset.i, img = $("img", ph), src = photoUrl(i);
    if (!src) { ph.classList.remove("has-photo"); img.hidden = true; img.removeAttribute("src"); photoOk[i] = false; return; }
    img.hidden = false;
    img.onload = () => { ph.classList.add("has-photo"); photoOk[i] = true; };
    img.onerror = () => { ph.classList.remove("has-photo"); img.hidden = true; photoOk[i] = false; };
    img.src = src;
  });
  // the giant US uses photo 10
  const us = $("#usWord"), probe = new Image();
  probe.onload = () => { us.style.backgroundImage = `url("${probe.src}")`; };
  probe.onerror = () => { us.style.backgroundImage = "linear-gradient(135deg, #e8a29b, #ffd84a 60%, #b9625b)"; };
  if (photoUrl(9)) probe.src = photoUrl(9); else probe.onerror();
}

// ---------- vault: everything personal is encrypted with the code ----------
const Vault = (() => {
  let key = null;
  const b64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
  const norm = t => String(t).toLowerCase().replace(/[^a-z0-9]/g, "");
  // locked files are small scripts (vault/*.js), so this also works from file://
  const load = src => new Promise((res, rej) => {
    const id = src.replace(/^vault\//, "");
    if (window.__vault && window.__vault[id]) return res(window.__vault[id]);
    const s = document.createElement("script");
    s.src = src + "?v=" + Date.now();
    s.onload = () => { s.remove(); const d = window.__vault && window.__vault[id]; d ? res(d) : rej(Object.assign(new Error("empty " + src), { missing: true })); };
    s.onerror = () => { s.remove(); rej(Object.assign(new Error("missing " + src), { missing: true })); };
    document.head.appendChild(s);
  });
  const dec = async src => {
    const buf = b64(await load(src));
    return crypto.subtle.decrypt({ name: "AES-GCM", iv: buf.slice(0, 12) }, key, buf.slice(12));
  };
  return {
    norm,
    async open(code) {
      if (!window.crypto || !crypto.subtle) throw Object.assign(new Error("insecure"), { insecure: true });
      await load("vault/data.js");
      const meta = window.__vault.meta;
      const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(norm(code)), "PBKDF2", false, ["deriveKey"]);
      key = await crypto.subtle.deriveKey({ name: "PBKDF2", salt: b64(meta.salt), iterations: meta.iter, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
      try { return JSON.parse(new TextDecoder().decode(await dec("vault/data.js"))); }
      catch (e) { key = null; throw e; }
    },
    async url(path, type) { return URL.createObjectURL(new Blob([await dec(path)], { type })); }
  };
})();

// ---------- gate ----------
function unlock() {
  return new Promise(res => {
    const form = $("#codeForm"), err = $("#codeErr"), btn = $("button", form), input = $("#codeInput");
    decode($("#gDate"), 1400);
    const tryCode = async (code, silent) => {
      btn.disabled = true; btn.textContent = "…"; btn.removeAttribute("data-l");
      try {
        const data = await Vault.open(code);
        try { localStorage.setItem("annivCode", Vault.norm(code)); } catch (x) {}
        form.hidden = true; $("#openBtn").hidden = false;
        res(data); return true;
      } catch (e) {
        if (!silent) {
          err.dataset.l = e.insecure ? "errInsecure" : e.missing ? "errMissing" : e.name === "OperationError" ? "errWrong" : "errOther"; err.textContent = t(err.dataset.l);
          input.value = ""; form.classList.remove("nope"); void form.offsetWidth; form.classList.add("nope");
        }
        form.hidden = false; document.documentElement.classList.remove("resuming"); return false;
      } finally { btn.disabled = false; btn.dataset.l = "open"; btn.textContent = t("open"); }
    };
    form.onsubmit = e => { e.preventDefault(); tryCode(input.value, false); };
    let saved = null;
    try { saved = localStorage.getItem("annivCode"); } catch (x) {}
    if (saved) tryCode(saved, true); else { form.hidden = false; document.documentElement.classList.remove("resuming"); }
  });
}
function waitOpen() {
  return new Promise(res => {
    const open = $("#openBtn");
    open.onclick = () => {
      Snd.init(); Snd.heartbeat(); setTimeout(() => Snd.chime(), 450); setTimeout(() => Snd.whoosh(), 250); Glow.burst();
      entered = true; startSong();
      const r = open.getBoundingClientRect();
      hearts(r.left + r.width / 2, r.top + r.height / 2, 24, { spread: 260, size: [16, 40] });
      $("#gate").classList.add("leave");
      document.body.classList.remove("locked");
      document.body.classList.add("go");
      setTimeout(() => ($("#gate").hidden = true), 1550);
      res();
    };
  });
}
// ---------- language switch ----------
// Before the vault opens only the gate is on screen, so it just re-labels.
// Afterwards the page is rebuilt by reloading; it skips the gate and
// comes back to the same spot.
let built = false;
function setLang(code) {
  if (!I18N[code] || code === LANG) return;
  try { localStorage.setItem("annivLang", code); } catch (e) {}
  if (!built) { LANG = code; applyLang(); return; }
  try { sessionStorage.setItem("annivResume", JSON.stringify({ y: scrollY, entered })); } catch (e) {}
  location.reload();
}
function takeResume() {
  let r = null;
  try { r = JSON.parse(sessionStorage.getItem("annivResume")); sessionStorage.removeItem("annivResume"); } catch (e) {}
  return r;
}
function enterNow(y) {
  entered = true;
  $("#gate").hidden = true;
  document.body.classList.remove("locked");
  document.body.classList.add("go");
  document.documentElement.classList.remove("resuming");
  // the browser wants a tap before music plays again
  addEventListener("pointerdown", () => { if (!song || song.paused) startSong(); }, { once: true });
  const go = () => (lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y));
  requestAnimationFrame(() => { go(); setTimeout(go, 400); });
}
function fillText() {
  $$("[data-t]").forEach(el => {
    const t = (ANNIV.text || {})[el.dataset.t] || "";
    el.textContent = el.closest(".mq") ? t + " " : t;
  });
}
async function loadSecrets() {
  await Promise.allSettled(ANNIV.photos.map(async (p, i) => {
    if (!p.enc) return;
    secretUrl[i] = await Vault.url(p.enc, p.type || "image/jpeg");
    hydratePhotos();
  }));
  if (ANNIV.song) {
    try { songUrl = await Vault.url(ANNIV.song, ANNIV.songType || "audio/mpeg"); $("#songBtn").hidden = false; if (entered) startSong(); } catch (e) {}
  }
}

// ---------- song ----------
let song = null, songUrl = "", entered = false;
function startSong() {
  if (!songUrl) return;
  if (!song) { song = new Audio(songUrl); song.loop = true; song.volume = .6; song.muted = Snd.muted; }
  song.play().then(() => setSongBtn(true)).catch(() => setSongBtn(false));
}
function setSongBtn(on) { const b = $("#songBtn"); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }

// ---------- together counter ----------
function together() {
  const start = new Date(ANNIV.since);
  const set = (id, v) => { const el = $(id), s = String(v); if (el.textContent !== s) { el.textContent = s; el.classList.remove("tick"); void el.offsetWidth; el.classList.add("tick"); } };
  const tick = () => {
    const now = new Date();
    let y = now.getFullYear() - start.getFullYear(), m = now.getMonth() - start.getMonth(), d = now.getDate() - start.getDate();
    let anchor = new Date(start); anchor.setFullYear(start.getFullYear() + y); anchor.setMonth(start.getMonth() + m);
    if (d < 0 || (d === 0 && now < anchor)) { m--; }
    if (m < 0) { y--; m += 12; }
    anchor = new Date(start); anchor.setFullYear(start.getFullYear() + y); anchor.setMonth(start.getMonth() + m);
    let rest = Math.max(0, now - anchor);
    const D = Math.floor(rest / 864e5); rest -= D * 864e5;
    const H = Math.floor(rest / 36e5); rest -= H * 36e5;
    const Mi = Math.floor(rest / 6e4); rest -= Mi * 6e4;
    const S = Math.floor(rest / 1e3);
    set("#cY", y); set("#cM", m); set("#cD", D); set("#cH", H); set("#cMi", Mi); set("#cS", S);
    const days = Math.floor((now - start) / 864e5);
    $("#cTotal").textContent = t("total", { d: days.toLocaleString(LANG), h: Math.floor((now - start) / 36e5).toLocaleString(LANG) });
  };
  tick(); setInterval(tick, 1000);
}

// ---------- polaroid stack ----------
function buildPile() {
  const pile = $("#pile");
  const rnd = (a, b) => a + Math.random() * (b - a);
  const cards = [0, 1, 2, 3, 4].map(i => {
    const el = document.createElement("figure");
    el.className = "polaroid";
    el.innerHTML = `<span class="tape"></span>${phHTML(i)}<figcaption class="cap">${ANNIV.photos[i].caption || ""}</figcaption>`;
    pile.appendChild(el);
    const side = i % 2 ? 1 : -1;
    return { el, from: { x: side * rnd(70, 120), y: rnd(-80, 80), r: rnd(-70, 70) }, to: { x: rnd(-6, 6), y: rnd(-5, 5) - i * 1.2, r: rnd(-9, 9) }, landed: false };
  });
  const lines = $$(".sl");
  Scroll.add($(".stack"), p => {
    cards.forEach((c, i) => {
      const a = i * .16, t = easeIO((p - a) / .2);
      const x = c.from.x + (c.to.x - c.from.x) * t, y = c.from.y + (c.to.y - c.from.y) * t, r = c.from.r + (c.to.r - c.from.r) * t;
      c.el.style.transform = `translate(${x}vw, ${y}vh) rotate(${r}deg) scale(${1.15 - .15 * t})`;
      c.el.style.opacity = t > 0 ? 1 : 0;
      if (t >= 1 && !c.landed) { c.landed = true; Snd.shutter(); setTimeout(() => Snd.pop(), 90); flash(); const b = c.el.getBoundingClientRect(); hearts(b.left + b.width / 2, b.top + b.height * .2, 5, { spread: 90 }); }
      if (t < .9) c.landed = false;
    });
    lines.forEach((l, k) => l.classList.toggle("on", p >= +l.dataset.at && (k === lines.length - 1 || p < +lines[k + 1].dataset.at)));
  }, true);
}

// ---------- film strip ----------
let filmBest = -1;
function buildFilm() {
  const track = $("#filmTrack");
  track.innerHTML = [5, 6, 7, 8].map(i => `
    <figure class="frame">
      <span class="frame-y">${ANNIV.photos[i].date || ""}</span>
      ${phHTML(i)}
      <figcaption class="frame-cap">${ANNIV.photos[i].caption || ""}</figcaption>
    </figure>`).join("");
  const frames = $$(".frame", track);
  Scroll.add($(".film"), p => {
    const max = track.scrollWidth - innerWidth * .5 - frames[frames.length - 1].offsetWidth / 2;
    track.style.transform = `translateX(${-easeIO(p) * max - frames[0].offsetWidth / 2}px)`;
    const mid = innerWidth / 2;
    let best = 0, bd = 1e9;
    frames.forEach((f, k) => { const r = f.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - mid); if (d < bd) { bd = d; best = k; } });
    frames.forEach((f, k) => {
      f.classList.toggle("active", k === best);
      const r = f.getBoundingClientRect(), d = clamp((r.left + r.width / 2 - mid) / (innerWidth * .6), -1, 1);
      f.style.transform = `perspective(900px) rotateY(${-d * 34}deg) scale(${1 - Math.abs(d) * .12})`;
    });
    if (best !== filmBest) { if (filmBest !== -1) Snd.tick(); filmBest = best; }
  }, true);
}

// ---------- US ----------
let usHit = false;
function buildUs() {
  const w = $("#usWord"), cap = $("#usCap");
  Scroll.add($(".us"), p => {
    const t = ease(clamp(p / .75));
    w.style.transform = `scale(${9 - t * 8})`;
    cap.classList.toggle("on", p > .72);
    if (p > .72 && !usHit) { usHit = true; Snd.boom(); setTimeout(() => Snd.sparkle(), 200); Glow.burst(); hearts(innerWidth / 2, innerHeight / 2, 26, { spread: Math.min(innerWidth, 520) * .6, size: [18, 46] }); }
    if (p < .5) usHit = false;
  }, true);
}

// ---------- letter ----------
function buildLetter() {
  $("#letterTo").textContent = ANNIV.letterTo;
  $("#letterFrom").textContent = ANNIV.letterFrom;
  $("#letterBody").innerHTML = ANNIV.letter.map(t => `<p class="wline">${t}</p>`).join("");
  const paper = $("#paper");
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    paper.classList.add("open"); Snd.paper();
    const seq = [$("#letterTo"), ...$$(".wline"), $("#letterFrom")];
    seq.forEach((el, k) => setTimeout(() => { el.classList.add("on"); Snd.scribble(); if (k === seq.length - 1) { Snd.chime(); Glow.burst(); const b = el.getBoundingClientRect(); hearts(b.right - 40, b.top, 12, { spread: 120 }); } }, 900 + k * 1100));
  }, { threshold: .25 });
  io.observe(paper);
}

// ---------- envelope with the two tickets ----------
function fitTickets() {
  $$(".tk").forEach(tk => { $(".tk-scale", tk).style.transform = `scale(${tk.clientWidth / 900})`; });
}
function buildEnvelope() {
  const env = $("#envelope"), stage = $("#envStage"), hint = $("#envHint"), closeBtn = $("#envClose");
  $$(".tk").forEach(tk => ($(".tk-scale", tk).innerHTML = ticketHTML(tk.dataset.kind)));
  fitTickets(); addEventListener("resize", fitTickets);
  const tks = [$(".tk-guest"), $(".tk-host")];
  const finals = [{ y: -205, r: -5, x: -3 }, { y: -100, r: 4, x: 3 }];
  const lift = f => `translateY(${f.y * .55 - 70}%)`;
  const spot = f => `translate(${f.x}%, ${f.y}%) rotate(${f.r}deg)`;
  let state = "closed";

  const open = async () => {
    if (state !== "closed") return;
    state = "busy"; Snd.init();
    env.classList.add("shake"); Snd.heartbeat();
    await sleep(380);
    env.classList.remove("shake"); env.classList.add("cracked", "open"); Snd.crack();
    const r = env.getBoundingClientRect();
    hearts(r.left + r.width / 2, r.top + r.height * .52, 14, { spread: 140 });
    await sleep(350);
    env.classList.add("flap"); Snd.paper();
    await sleep(650);
    stage.classList.add("out");
    for (let k = 0; k < tks.length; k++) {
      const tk = tks[k], f = finals[k];
      Snd.whoosh();
      await tk.animate([{ transform: "translateY(0)" }, { transform: lift(f) }], { duration: 650, easing: "cubic-bezier(.5,0,.2,1)", fill: "forwards" }).finished;
      tk.classList.add("outside");
      const b = tk.getBoundingClientRect();
      hearts(b.left + b.width / 2, b.top + b.height / 2, 10, { spread: 180, chars: ["✦", "♥", "★"] });
      Snd.sparkle();
      tk.animate([{ transform: lift(f) }, { transform: `translate(${f.x}%, ${f.y}%) rotate(${f.r * 1.6}deg) scale(1.06)`, offset: .6 }, { transform: spot(f) }], { duration: 900, easing: "cubic-bezier(.34,1.4,.64,1)", fill: "forwards" });
      await sleep(420);
    }
    await sleep(450);
    Snd.fanfare(); Glow.burst(); confetti();
    hint.textContent = t("tapTicket");
    closeBtn.hidden = false;
    state = "open";
  };

  const close = async () => {
    if (state !== "open") return;
    state = "busy"; Snd.init();
    closeBtn.hidden = true; hint.textContent = t("sealing");
    // tickets go back in, the back one first
    for (const k of [1, 0]) {
      const tk = tks[k], f = finals[k];
      Snd.swoosh();
      tk.getAnimations().forEach(a => a.cancel());
      await tk.animate([{ transform: spot(f) }, { transform: `translate(0, ${f.y * .55 - 90}%) rotate(0deg) scale(1.03)`, offset: .45 }, { transform: lift(f) }], { duration: 620, easing: "cubic-bezier(.5,0,.3,1)", fill: "forwards" }).finished;
      tk.classList.remove("outside");
      tk.getAnimations().forEach(a => a.cancel());
      await tk.animate([{ transform: lift(f) }, { transform: "translateY(0)" }], { duration: 520, easing: "cubic-bezier(.6,0,.4,1)", fill: "forwards" }).finished;
      tk.getAnimations().forEach(a => a.cancel());
      Snd.paper();
    }
    stage.classList.remove("out");
    await sleep(350);
    // flap folds shut
    env.classList.remove("flap"); Snd.paper();
    await sleep(820);
    // the seal stamps back on
    env.classList.remove("cracked"); env.classList.add("stamp", "squash");
    Snd.boom(); setTimeout(() => Snd.heartbeat(), 120);
    const r = env.getBoundingClientRect();
    hearts(r.left + r.width / 2, r.top + r.height * .52, 18, { spread: 160, chars: ["♥", "✦"] });
    await sleep(720);
    env.classList.remove("stamp", "squash", "open");
    Snd.chime();
    hint.textContent = t("tapEnvelope");
    state = "closed";
  };

  env.addEventListener("click", e => {
    const tk = e.target.closest(".tk.outside");
    if (tk) return openTicket(tk.dataset.kind);
    if (state === "closed") open();
  });
  env.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  closeBtn.addEventListener("click", close);
}
function openTicket(kind) {
  Snd.whoosh(); setTimeout(() => Snd.sparkle(), 350);
  const v = document.createElement("div");
  v.className = "tk-view";
  v.innerHTML = `<button class="btn small tk-close" type="button">${t("close")}</button><div class="tk-big">${ticketHTML(kind)}<span class="tk-holo"></span><span class="tk-shine"></span></div><p class="tk-tip">${t("tilt")}</p>`;
  document.body.appendChild(v);
  const big = $(".tk-big", v);
  let base = "", tx = 0, ty = 0;
  const fit = () => {
    const W = innerWidth - 24, H = innerHeight - 140, rot = H > W;
    const s = rot ? Math.min(W / 340, H / 900) : Math.min(W / 900, H / 340);
    base = `scale(${s.toFixed(3)}) ${rot ? "rotate(90deg)" : ""}`;
    apply();
  };
  const apply = () => (big.style.transform = `${base} rotateX(${ty}deg) rotateY(${tx}deg)`);
  fit(); addEventListener("resize", fit);
  big.animate([{ transform: `${base} rotateY(-200deg) scale(.2)`, opacity: 0 }, { transform: `${base} rotateY(15deg) scale(1.05)`, opacity: 1, offset: .7 }, { transform: base, opacity: 1 }], { duration: 1100, easing: "cubic-bezier(.2,.8,.2,1)" });
  requestAnimationFrame(() => v.classList.add("show"));
  const move = e => {
    const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
    tx = nx * 26; ty = -ny * 20; apply();
    big.style.setProperty("--hx", `${(nx + .5) * 100}%`); big.style.setProperty("--hy", `${(ny + .5) * 100}%`);
    $(".tk-holo", big).style.setProperty("--hx", `${(nx + .5) * 100}%`); $(".tk-holo", big).style.setProperty("--hy", `${(ny + .5) * 100}%`);
  };
  v.addEventListener("pointermove", move);
  const close = () => {
    Snd.swoosh(); removeEventListener("resize", fit);
    big.animate([{ transform: base, opacity: 1 }, { transform: `${base} rotateY(120deg) scale(.3)`, opacity: 0 }], { duration: 500, easing: "ease-in", fill: "forwards" });
    v.classList.remove("show"); setTimeout(() => v.remove(), 520);
  };
  $(".tk-close", v).onclick = close;
  v.addEventListener("click", e => { if (e.target === v) close(); });
  addEventListener("keydown", function esc(e) { if (e.key === "Escape") { close(); removeEventListener("keydown", esc); } });
}

// ---------- particles: hearts, confetti, camera flash ----------
const HEART_COLS = ["#e8a29b", "#ffd84a", "#f6ecdf", "#c8283a", "#ff8fa3"];
function hearts(x, y, n = 8, { spread = 120, chars = ["♥"], size = [14, 30], up = 1 } = {}) {
  if (REDUCED) return;
  const fx = $("#fx");
  for (let i = 0; i < n; i++) {
    const el = document.createElement("span"); el.className = "fx-p";
    el.textContent = chars[(Math.random() * chars.length) | 0];
    el.style.color = HEART_COLS[(Math.random() * HEART_COLS.length) | 0];
    el.style.fontSize = `${size[0] + Math.random() * (size[1] - size[0])}px`;
    fx.appendChild(el);
    const a = Math.random() * Math.PI * 2, d = spread * (.4 + Math.random() * .6);
    const dx = Math.cos(a) * d, dy = Math.sin(a) * d - spread * .5 * up, rot = (Math.random() - .5) * 120;
    el.animate([
      { transform: `translate(${x}px, ${y}px) translate(-50%,-50%) scale(.2)`, opacity: 1 },
      { transform: `translate(${x + dx * .7}px, ${y + dy * .7}px) translate(-50%,-50%) rotate(${rot * .7}deg) scale(1.1)`, opacity: 1, offset: .55 },
      { transform: `translate(${x + dx}px, ${y + dy + 60}px) translate(-50%,-50%) rotate(${rot}deg) scale(.6)`, opacity: 0 }
    ], { duration: 900 + Math.random() * 600, easing: "cubic-bezier(.2,.8,.3,1)" }).onfinish = () => el.remove();
  }
}
function confetti() {
  if (REDUCED) return;
  const fx = $("#fx");
  for (let i = 0; i < 70; i++) {
    const el = document.createElement("span"); el.className = "fx-p";
    const heart = Math.random() < .35;
    if (heart) { el.textContent = "♥"; el.style.fontSize = `${12 + Math.random() * 14}px`; el.style.color = HEART_COLS[i % HEART_COLS.length]; }
    else { el.style.width = "8px"; el.style.height = "14px"; el.style.background = HEART_COLS[i % HEART_COLS.length]; el.style.borderRadius = "2px"; }
    fx.appendChild(el);
    const x = Math.random() * innerWidth, drift = (Math.random() - .5) * 200, spin = (Math.random() - .5) * 1440;
    el.animate([
      { transform: `translate(${x}px, -30px) rotate(0deg)` },
      { transform: `translate(${x + drift}px, ${innerHeight + 40}px) rotate(${spin}deg)` }
    ], { duration: 2200 + Math.random() * 1800, delay: Math.random() * 500, easing: "cubic-bezier(.25,.1,.4,1)", fill: "backwards" }).onfinish = () => el.remove();
  }
}
function flash() {
  if (REDUCED) return;
  $("#flash").animate([{ opacity: .55 }, { opacity: 0 }], { duration: 380, easing: "ease-out" });
}

// ---------- heart fireworks ----------
const Fireworks = (() => {
  const c = $("#fw"), g = c.getContext("2d");
  let W, H, parts = [], rockets = [], running = false;
  const resize = () => { const dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  resize(); addEventListener("resize", resize);
  const cols = ["232,162,155", "255,216,74", "246,236,223", "255,143,163", "200,40,58"];
  function explode(x, y) {
    const col = cols[(Math.random() * cols.length) | 0], col2 = cols[(Math.random() * cols.length) | 0];
    const s = 2.2 + Math.random() * 1.2, n = 70;
    for (let i = 0; i < n; i++) {
      const t = i / n * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3), hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      parts.push({ x, y, vx: hx * s * .2, vy: hy * s * .2, life: 1, col: i % 3 ? col : col2, r: 2.2 });
    }
    for (let i = 0; i < 40; i++) { const a = Math.random() * Math.PI * 2, v = Math.random() * 5; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: .8, col: "255,216,74", r: 1.3 }); }
  }
  function loop() {
    g.globalCompositeOperation = "destination-out"; g.fillStyle = "rgba(0,0,0,.22)"; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "lighter";
    rockets = rockets.filter(r => {
      r.y += r.vy; r.vy += .12; r.x += r.vx;
      g.fillStyle = "rgba(255,230,180,.9)"; g.beginPath(); g.arc(r.x, r.y, 2.4, 0, 7); g.fill();
      if (r.vy >= -1) { explode(r.x, r.y); return false; }
      return true;
    });
    parts = parts.filter(p => {
      p.x += p.vx; p.y += p.vy; p.vx *= .965; p.vy = p.vy * .965 + .045; p.life -= .011;
      g.fillStyle = `rgba(${p.col},${Math.max(0, p.life)})`; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill();
      return p.life > 0;
    });
    if (rockets.length || parts.length) requestAnimationFrame(loop); else { running = false; g.clearRect(0, 0, W, H); }
  }
  return {
    launch(n = 5) {
      if (REDUCED) return;
      for (let i = 0; i < n; i++) setTimeout(() => {
        rockets.push({ x: W * (.15 + Math.random() * .7), y: H + 10, vx: (Math.random() - .5) * 1.5, vy: -(H * .018 + Math.random() * 4) });
        Snd.firework();
        if (!running) { running = true; loop(); }
      }, i * 420);
    }
  };
})();

// ---------- photos panel ----------
function buildPanel() {
  const panel = $("#photosPanel");
  const open = () => { document.body.classList.remove("menu-open"); panel.hidden = false; $("#ppPin").hidden = false; $("#ppList").hidden = true; $("#ppNote").hidden = true; $("#ppErr").textContent = ""; $("#ppPinInput").value = ""; setTimeout(() => $("#ppPinInput").focus(), 200); };
  const close = () => { panel.hidden = true; };
  $("#photosOpen").onclick = open;
  $("#ppDone").onclick = close;
  panel.addEventListener("click", e => { if (e.target === panel) close(); });
  $("#ppPin").onsubmit = e => {
    e.preventDefault();
    if ($("#ppPinInput").value.trim() !== ANNIV.curatorPin) { $("#ppErr").textContent = t("wrongPin"); $("#ppPinInput").value = ""; return; }
    $("#ppPin").hidden = true; $("#ppList").hidden = false; $("#ppNote").hidden = false; paint();
  };
  function paint() {
    const list = $("#ppList");
    list.innerHTML = ANNIV.photos.map((p, i) => {
      const up = Photos.get(i), src = up || (photoOk[i] ? secretUrl[i] : null);
      return `<div class="pp-row">
        <div class="pp-thumb">${src ? `<img src="${src}" alt="">` : pad2(i + 1)}</div>
        <div class="pp-info"><b>${pad2(i + 1)} · ${p.caption || t("photo")}</b>
          <small>${up ? t("upHere") : photoOk[i] ? t("fromFolder") : t("empty")}</small>
          <div class="pp-btns"><label class="btn small"><input type="file" accept="image/*" data-i="${i}" hidden>${up ? t("change") : t("choosePhoto")}</label>
          ${up ? `<button type="button" class="btn ghost small" data-save="${i}">${t("saveFile")}</button><button type="button" class="btn ghost small" data-rm="${i}">${t("remove")}</button>` : ""}</div></div></div>`;
    }).join("");
    $$("input[type=file]", list).forEach(inp => inp.onchange = async () => {
      const f = inp.files && inp.files[0]; if (!f) return;
      inp.closest(".pp-row").classList.add("busy");
      try { const ok = await Photos.set(+inp.dataset.i, await shrink(f)); toast(ok ? t("photoSaved") : t("cantKeep")); }
      catch (e) { toast(t("notPhoto")); }
      hydratePhotos(); paint();
    });
    $$("[data-rm]", list).forEach(b => b.onclick = async () => { await Photos.remove(+b.dataset.rm); hydratePhotos(); paint(); });
    // Photos chosen here stay on this phone. "Save file" downloads one as 01.jpg … 10.jpg:
    // put it in private/photos, run  node tools/lock.mjs  and push, and every phone sees it (encrypted).
    $$("[data-save]", list).forEach(b => b.onclick = () => {
      const i = +b.dataset.save, src = Photos.get(i); if (!src) return;
      const name = `${ANNIV.photos[i].file || pad2(i + 1)}.jpg`;
      const a = document.createElement("a"); a.href = src; a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      toast(t("savedName", { name }));
    });
  }
}

// ---------- menu + reveals ----------
function buildMenu() {
  const b = $("#menuBtn");
  b.onclick = () => { Snd.init(); const on = !document.body.classList.contains("menu-open"); document.body.classList.toggle("menu-open", on); b.setAttribute("aria-expanded", on); on ? Snd.whoosh() : Snd.swoosh(); };
  $$(".menu nav a").forEach((a, i) => a.style.setProperty("--i", i));
  const sb = $("#sndBtn");
  const paintSnd = () => { sb.classList.toggle("muted", Snd.muted); sb.setAttribute("aria-pressed", !Snd.muted); sb.setAttribute("aria-label", Snd.muted ? t("soundOff") : t("soundOn")); };
  paintSnd();
  sb.onclick = () => { Snd.init(); Snd.toggle(); paintSnd(); if (!Snd.muted) Snd.bubble(); if (song) song.muted = Snd.muted; toast(Snd.muted ? t("soundOff") : t("soundOn")); };
  $$(".menu nav a").forEach(a => a.onclick = () => document.body.classList.remove("menu-open"));
  $("#songBtn").hidden = true;
  $("#songBtn").onclick = () => { if (!song) return startSong(); if (song.paused) song.play().then(() => setSongBtn(true)); else { song.pause(); setSongBtn(false); } };
  addEventListener("keydown", e => { if (e.key === "Escape") { document.body.classList.remove("menu-open"); $("#photosPanel").hidden = true; } });
}
function reveals() {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    if (e.target.hasAttribute("data-decode")) decode(e.target);
    io.unobserve(e.target);
  }), { threshold: .2 });
  $$("[data-decode],[data-reveal]").forEach(el => io.observe(el));
  $$(".polaroid, .frame").forEach(el => el.setAttribute("data-cursor", "♥"));
}


// ---------- motion layer: smooth scroll, cursor, curtain, rises, story, years ----------
let lenis = null;
function smoothScroll() {
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (!window.Lenis || REDUCED || !fine) return;
  try { lenis = new Lenis({ lerp: .09, smoothWheel: true }); const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); document.documentElement.style.scrollBehavior = "auto"; } catch (e) { lenis = null; }
}
function cursor() {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const c = $("#cursor"), lab = $(".cursor-label", c);
  document.body.classList.add("has-cursor");
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, lx = x, ly = y;
  addEventListener("pointermove", e => {
    x = e.clientX; y = e.clientY; c.classList.add("live");
    if (!REDUCED && Math.hypot(x - lx, y - ly) > 46) {
      lx = x; ly = y;
      const h = document.createElement("span"); h.className = "fx-trail"; h.textContent = "♥";
      h.style.color = HEART_COLS[(Math.random() * 3) | 0];
      $("#fx").appendChild(h);
      h.animate([{ transform: `translate(${x}px,${y}px) translate(-50%,-50%) scale(1)`, opacity: .9 }, { transform: `translate(${x + (Math.random() - .5) * 30}px,${y + 30}px) translate(-50%,-50%) scale(.2)`, opacity: 0 }], { duration: 800, easing: "ease-out" }).onfinish = () => h.remove();
    }
  });
  addEventListener("pointerdown", () => c.classList.add("down"));
  addEventListener("pointerup", () => c.classList.remove("down"));
  (function loop() { cx += (x - cx) * .25; cy += (y - cy) * .25; c.style.transform = `translate3d(${cx}px,${cy}px,0)`; requestAnimationFrame(loop); })();
  document.addEventListener("pointerover", e => {
    const tg = e.target.closest("[data-cursor], a, button, label, .envelope, .tk.outside");
    let text = tg ? (tg.dataset.cursor || "") : "";
    if (tg && tg.classList.contains("envelope")) text = tg.classList.contains("open") ? "" : t("open");
    if (tg && tg.classList.contains("tk")) text = t("cView");
    c.classList.toggle("hover", !!tg); c.classList.toggle("label", !!text); lab.textContent = text;
  });
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
let jumping = false;
async function curtainTo(id, label) {
  const target = document.getElementById(id);
  if (!target || jumping) return;
  if (REDUCED) { target.scrollIntoView(); return; }
  jumping = true;
  const c = $("#curtain"), bars = $$("i", c), mid = $(".curtain-mid", c), l = $(".curtain-label", c);
  l.removeAttribute("data-text"); l.textContent = label; c.hidden = false;
  Snd.whoosh();
  const ein = "cubic-bezier(.76,0,.24,1)";
  await Promise.all(bars.map((b, i) => b.animate([{ transform: "translateY(-101%)" }, { transform: "translateY(0)" }], { duration: 560, delay: i * 55, easing: ein, fill: "forwards" }).finished));
  mid.animate([{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "scale(1)" }], { duration: 380, easing: "cubic-bezier(.34,1.56,.64,1)", fill: "forwards" });
  Snd.heartbeat(); decode(l, 420);
  if (lenis) lenis.scrollTo(target, { immediate: true, force: true }); else { document.documentElement.style.scrollBehavior = "auto"; target.scrollIntoView(); document.documentElement.style.scrollBehavior = ""; }
  await sleep(560);
  mid.animate([{ opacity: 1 }, { opacity: 0, transform: "scale(1.3)" }], { duration: 260, fill: "forwards" });
  Snd.swoosh();
  await Promise.all(bars.map((b, i) => b.animate([{ transform: "translateY(0)" }, { transform: "translateY(101%)" }], { duration: 620, delay: (bars.length - 1 - i) * 55, easing: ein, fill: "forwards" }).finished));
  bars.forEach(b => b.getAnimations().forEach(a => a.cancel()));
  mid.getAnimations().forEach(a => a.cancel());
  c.hidden = true; jumping = false;
  const r = target.getBoundingClientRect();
  hearts(innerWidth / 2, Math.min(innerHeight * .4, Math.max(80, r.top + 80)), 10, { spread: 160 });
}
function wireJumps() {
  $$('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
    const id = a.getAttribute("href").slice(1); if (!id) return;
    e.preventDefault();
    document.body.classList.remove("menu-open");
    curtainTo(id, a.textContent.trim() && !a.classList.contains("badge") ? a.textContent.trim() : t("navTogether"));
    Snd.init();
  }));
}
function splitRise(el) {
  let k = 0;
  const walk = node => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
          const w = document.createElement("span"); w.className = "word";
          [...part].forEach(ch => { const s = document.createElement("span"); s.className = "ch"; s.style.setProperty("--k", k++); s.textContent = ch; w.appendChild(s); });
          frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
  };
  walk(el); el.classList.add("rise"); el.setAttribute("data-reveal", "");
}
function buildStory() {
  const el = $("#statement");
  el.innerHTML = ANNIV.story.split(" ").map(w => w.startsWith("*") ? `<b class="w">${w.replace(/\*/g, "")}</b>` : `<span class="w">${w.replace(/\*/g, "")}</span>`).join(" ");
  const ws = $$(".w", el);
  Scroll.add($(".statement"), p => { const lit = Math.floor(clamp((p - .15) / .5) * ws.length); ws.forEach((w, i) => w.classList.toggle("lit", i < lit)); });
}
function buildYears() {
  const cols = ["#e8a29b", "#ffd84a", "#f3e8d6", "#d9b48f", "#c98a82", "#f0c879", "#e8a29b"];
  const box = $("#years");
  box.innerHTML = ANNIV.years.map((y, i) => `
    <div class="yb ${i % 2 ? "from-r" : "from-l"}" style="--yc:${cols[i % cols.length]}">
      <span class="yb-bg"></span>
      <div class="yb-in"><span class="yb-year">${y.year}</span><span class="yb-line">${y.line}</span></div>
    </div>`).join("");
  $$(".yb", box).forEach(b => {
    const dir = b.classList.contains("from-r") ? 1 : -1, bg = $(".yb-bg", b), inner = $(".yb-in", b);
    Scroll.add(b, p => { const e = ease(clamp(p * 2.2)); bg.style.transform = `translateX(${dir * (1 - e) * 70}%)`; inner.style.transform = `translateX(${dir * (1 - e) * 30}%)`; inner.style.opacity = e; });
  });
}
function progressBar() {
  const bar = $("#progress");
  (function loop() { const h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`; requestAnimationFrame(loop); })();
}


// ---------- v2 fun layer ----------
function heroLetters() {
  let k = 0;
  $$(".hero-title > span").forEach(line => {
    const txt = line.textContent; line.textContent = "";
    [...txt].forEach(ch => { const s = document.createElement("span"); s.className = "ch"; s.textContent = ch; s.style.setProperty("--k", k); s.style.setProperty("--r", k % 2 ? 1 : -1); k++; line.appendChild(s); });
  });
  const inn = $(".hero-in"), six = $(".hero-six");
  Scroll.add($(".hero"), p => {
    const q = clamp((p - .5) * 2.2);
    inn.style.transform = `translateY(${-q * 140}px) scale(${1 - q * .18})`;
    inn.style.opacity = 1 - q * 1.1; inn.style.filter = q > .02 ? `blur(${q * 10}px)` : "";
    six.style.transform = `rotate(${q * 50}deg) scale(${1 + q * .7})`;
  });
}
const Vel = { v: 0 };
function velocity() {
  let last = scrollY;
  const tracks = $$(".mq").map(el => ({ el, x: 0, dir: el.classList.contains("rev") ? 1 : -1 }));
  (function loop() {
    const d = scrollY - last; last = scrollY;
    Vel.v += (d - Vel.v) * .18;
    if (!REDUCED) tracks.forEach(t => {
      const half = t.el.scrollWidth / 2 || 1;
      const sdir = Vel.v < -.3 ? -1 : 1;
      t.x += t.dir * sdir * (1.1 + Math.min(Math.abs(Vel.v), 60) * .55);
      if (t.x <= -half) t.x += half; if (t.x > 0) t.x -= half;
      t.el.style.transform = `translateX(${t.x}px) skewX(${clamp(-Vel.v * .35, -14, 14)}deg)`;
    });
    requestAnimationFrame(loop);
  })();
}
function tapHearts() {
  let lastT = 0;
  // stop double/triple clicks from selecting words and images from being dragged
  document.addEventListener("mousedown", e => { if (e.detail > 1 && !e.target.closest("input, textarea")) e.preventDefault(); });
  document.addEventListener("dragstart", e => e.preventDefault());
  document.addEventListener("selectstart", e => { if (!e.target.closest || !e.target.closest("input, textarea")) e.preventDefault(); });
  addEventListener("pointerdown", e => {
    if (e.target.closest("button, a, label, .tk.outside")) { Snd.click(); return; }
    if (document.body.classList.contains("locked")) return;
    if (e.target.closest("input, .panel, .tk-view, .envelope")) return;
    const now = performance.now(); if (now - lastT < 140) return; lastT = now;
    Snd.bubble();
    hearts(e.clientX, e.clientY, 7, { spread: 70, size: [12, 24] });
  });
}
function magnetic() {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches || REDUCED) return;
  document.addEventListener("pointermove", e => {
    $$(".btn").forEach(b => {
      const r = b.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, dx = e.clientX - cx, dy = e.clientY - cy;
      if (Math.hypot(dx, dy) < Math.max(r.width, 90)) b.style.transform = `translate(${dx * .25}px, ${dy * .3}px)`;
      else if (b.style.transform) b.style.transform = "";
    });
  });
}
function sectionSounds() {
  // the year blocks whoosh in, the keywords of the story sparkle
  $$(".yb").forEach(b => { let done = false; Scroll.add(b, p => { if (p > .3 && !done) { done = true; Snd.whoosh(); } if (p < .05) done = false; }); });
  let litKeys = 0;
  Scroll.add($(".statement"), () => {
    const n = $$(".statement-text b.w.lit").length;
    if (n > litKeys) { Snd.sparkle(); const el = $$(".statement-text b.w.lit")[n - 1].getBoundingClientRect(); hearts(el.left + el.width / 2, el.top, 5, { spread: 60, chars: ["✦"] }); }
    litKeys = n;
  });
  // together counter: heartbeat when it appears
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { Snd.heartbeat(); } }), { threshold: .5 });
  io.observe($("#clock"));
  // the finale
  let fired = false;
  const io2 = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting && !fired) { fired = true; Fireworks.launch(6); setTimeout(() => { Snd.fanfare(); confetti(); }, 900); }
    if (!e.isIntersecting) fired = false;
  }), { threshold: .45 });
  io2.observe($("#end"));
  $("#fwBtn").onclick = () => { Snd.init(); Fireworks.launch(5); };
}
function revealVariants() {
  $("#clock").setAttribute("data-reveal", "zoom");
  $("#cTotal").setAttribute("data-reveal", "clip");
  $("#envStage").setAttribute("data-reveal", "tilt");
  $(".end-small").setAttribute("data-reveal", "clip");
  $("#fwBtn").setAttribute("data-reveal", "zoom");
  $(".statement-text").setAttribute("data-reveal", "tilt");
}

// ---------- boot ----------
["pointerdown", "touchend", "keydown"].forEach(ev => addEventListener(ev, () => Snd.init(), { capture: true, passive: true }));
document.addEventListener("DOMContentLoaded", async () => {
  Glow.start();
  smoothScroll(); cursor(); progressBar();
  applyLang();
  document.addEventListener("click", e => { const b = e.target.closest(".lang [data-lang]"); if (b) setLang(b.dataset.lang); });
  const resume = takeResume();
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  if (!resume) document.documentElement.classList.remove("resuming");
  else setTimeout(() => document.documentElement.classList.remove("resuming"), 4000);
  const data = await unlock();
  ANNIV = localize(data.config);
  built = true;
  fillText();
  $$(".sec-title, .end-big").forEach(splitRise);
  heroLetters(); revealVariants();
  buildStory(); buildYears();
  buildPile(); buildFilm(); buildUs(); buildLetter(); buildEnvelope(); buildPanel(); buildMenu();
  velocity(); tapHearts(); magnetic(); sectionSounds();
  await Photos.load();
  hydratePhotos();
  together();
  loadSecrets();
  if (resume && resume.entered) enterNow(+resume.y || 0);
  else { document.documentElement.classList.remove("resuming"); await waitOpen(); }
  wireJumps();
  reveals();
  setTimeout(fitTickets, 300);
});
