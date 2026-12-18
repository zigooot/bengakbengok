'use strict';
const C = window.CONFIG;
const W = 1080, H = 1920;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const $ = id => document.getElementById(id);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- penyimpanan lokal ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem('bb_' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('bb_' + k, JSON.stringify(v)); } catch {} }
};
const settings = Object.assign({ deviceId: '', hashtag: C.hashtag, shoutSeconds: C.shoutSeconds, clapOn: C.clap.enabled }, store.get('settings', {}));
function saveSettings() { store.set('settings', settings); }
const calKey = () => 'cal_' + (settings.deviceId || 'default');
const cal = { floor: C.defaultFloorDb, ceil: C.defaultCeilDb, clapDb: C.clap.minAbsDb };
function loadCal() { Object.assign(cal, { floor: C.defaultFloorDb, ceil: C.defaultCeilDb, clapDb: C.clap.minAbsDb }, store.get(calKey(), {})); }
function saveCal() { store.set(calKey(), cal); }

/* ---------- aset ---------- */
const imgs = {};
function loadImg(name, src) { return new Promise(res => { const i = new Image(); i.onload = () => { imgs[name] = i; res(); }; i.onerror = () => res(); i.src = src; }); }
const assetsReady = Promise.all([
  loadImg('title', 'img/logo-judul.webp'), loadImg('lokacita', 'img/logo-lokacita.webp'),
  loadImg('p0', 'img/pose-0.webp'), loadImg('p1', 'img/pose-1.webp'),
  loadImg('p2', 'img/pose-2.webp'), loadImg('p3', 'img/pose-3.webp'),
  document.fonts.load('700 100px Fredoka'), document.fonts.load('700 30px Nunito')
]);
function poseImg(b) { return imgs['p' + b] || imgs.p2 || imgs.p3; }

/* ---------- audio ---------- */
const mic = { ctx: null, stream: null, node: null, ok: false, err: '', settings: null, sr: 48000 };
const sig = { db: -100, level: 0, raw: 0, powEma: 0, frames: 0, clipped: 0, lastT: 0 };
const WORKLET = `class P extends AudioWorkletProcessor{constructor(){super();this.n=0;this.s=0;this.d=0;this.p=0;this.pk=0}
process(i){const x=i[0]&&i[0][0];if(!x)return true;for(let k=0;k<x.length;k++){const v=x[k];this.s+=v*v;const df=v-this.p;this.d+=df*df;this.p=v;const a=v<0?-v:v;if(a>this.pk)this.pk=a;this.n++;
if(this.n>=256){this.port.postMessage([this.s/this.n,this.d/this.n,this.pk,currentTime]);this.n=0;this.s=0;this.d=0;this.pk=0}}return true}}
registerProcessor('meter',P)`;

async function startMic() {
  stopMic();
  try {
    const audio = { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 };
    if (settings.deviceId) audio.deviceId = { exact: settings.deviceId };
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio }); }
    catch (e) { if (settings.deviceId) { settings.deviceId = ''; saveSettings(); delete audio.deviceId; stream = await navigator.mediaDevices.getUserMedia({ audio }); } else throw e; }
    const ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
    const url = URL.createObjectURL(new Blob([WORKLET], { type: 'application/javascript' }));
    await ac.audioWorklet.addModule(url);
    const src = ac.createMediaStreamSource(stream);
    const node = new AudioWorkletNode(ac, 'meter', { numberOfOutputs: 0 });
    node.port.onmessage = e => onFrame(e.data[0], e.data[1], e.data[2], e.data[3]);
    src.connect(node);
    Object.assign(mic, { ctx: ac, stream, node, ok: true, err: '', sr: ac.sampleRate });
    const tr = stream.getAudioTracks()[0];
    mic.settings = tr ? tr.getSettings() : null;
    if (tr && !settings.deviceId && mic.settings && mic.settings.deviceId) { settings.deviceId = mic.settings.deviceId; saveSettings(); }
    loadCal();
    if (ac.state !== 'running') ac.resume().catch(() => {});
    tr && tr.addEventListener('ended', () => { mic.ok = false; mic.err = 'Mikrofon terputus'; });
    await refreshDevices();
  } catch (e) {
    mic.ok = false; mic.err = (e && e.name === 'NotAllowedError') ? 'Izin mikrofon ditolak' : 'Mikrofon tidak tersedia';
  }
}
function stopMic() {
  try { mic.node && mic.node.disconnect(); } catch {}
  try { mic.stream && mic.stream.getTracks().forEach(t => t.stop()); } catch {}
  try { mic.ctx && mic.ctx.close(); } catch {}
  mic.ok = false;
}
['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, () => { if (mic.ctx && mic.ctx.state === 'suspended') mic.ctx.resume(); }));

/* ---------- per-frame: level + pemicu tepuk ---------- */
const clap = { bg: 1e-4, prev: 0, cand: null, claps: [], pendingAt: 0, lastOnset: -9, refractory: 0, lit: 0, litAt: 0, dbg: '' };
const calib = { mode: null, until: 0, vals: [], peaks: [], prev: 0 };
function toIndex(db) {
  // Skala bertingkat: tiap pita (0-25, 25-50, 50-75, 75-100) butuh bagian rentang dB yang makin besar.
  const fl = cal.floor + C.floorOffsetDb, ce = cal.ceil + C.ceilOffsetDb;
  const x = Math.max(0, Math.min(1, (db - fl) / Math.max(6, ce - fl)));
  const f = C.bandFractions;                      // contoh [0, .30, .55, .78, 1]
  for (let i = 1; i < f.length; i++) {
    if (x <= f[i]) return 100 * ((i - 1) + (x - f[i - 1]) / (f[i] - f[i - 1])) / (f.length - 1);
  }
  return 100;
}
let onClapPair = () => {};
function onFrame(pow, dpow, peak, t) {
  const dt = 256 / mic.sr;
  const rms = Math.sqrt(pow);
  const hf = Math.min(1.5, Math.sqrt(dpow / (2 * pow + 1e-14)));
  if (peak > 0.985) sig.clipped = t;
  // level: rata-rata daya ~30 ms, lalu atak/lepas
  sig.powEma += (pow - sig.powEma) * (1 - Math.exp(-dt / 0.03));
  sig.db = 10 * Math.log10(sig.powEma + 1e-12);
  sig.raw = toIndex(sig.db);
  const tau = (sig.raw > sig.level ? C.attackMs : C.releaseMs) / 1000;
  sig.level += (sig.raw - sig.level) * (1 - Math.exp(-dt / tau));
  sig.frames++; sig.lastT = performance.now();
  // kalibrasi
  if (calib.mode) calibFrame(rms, hf, t);
  clapFrame(rms, hf, t, dt);
}
function clapFrame(rms, hf, t, dt) {
  const k = C.clap;
  const absThr = Math.pow(10, cal.clapDb / 20);
  const thr = Math.max(absThr, clap.bg * k.bgRatio);
  if (!clap.cand) {
    if (rms > thr && rms > clap.prev * k.jumpRatio && hf > k.minHF && t - clap.lastOnset > 0.1) {
      clap.cand = { t0: t, peak: rms, hf }; clap.lastOnset = t;
    } else if (rms < thr) clap.bg += (rms - clap.bg) * (1 - Math.exp(-dt / 1.0));
  } else {
    const c = clap.cand;
    c.peak = Math.max(c.peak, rms); c.hf = Math.max(c.hf, hf);
    if ((t - c.t0) * 1000 >= k.decayCheckMs) {
      const ok = rms < c.peak * k.decayRatio && c.hf > k.minHF;
      clap.dbg = (ok ? 'tepukan ' : 'ditolak ') + (20 * Math.log10(c.peak + 1e-9)).toFixed(0) + ' dB, HF ' + c.hf.toFixed(2);
      if (ok) registerClap(c.t0);
      clap.cand = null;
    }
  }
  clap.prev = rms;
  if (clap.pendingAt && t >= clap.pendingAt && !clap.cand) { clap.pendingAt = 0; clap.claps = []; clap.lit = 0; clap.refractory = t + k.refractoryMs / 1000; if (armed()) onClapPair(); }
  if (clap.lit && performance.now() - clap.litAt > 1100 && !clap.pendingAt) { clap.lit = 0; clap.claps = []; }
}
function armed() { return settings.clapOn && mic.ok && state === 'idle' || (settings.clapOn && mic.ok && state === 'result' && stateT() > C.resultLockout); }
function registerClap(t0) {
  const k = C.clap;
  if (!settings.clapOn || t0 < clap.refractory) return;
  if (clap.pendingAt) { clap.pendingAt = 0; clap.claps = []; clap.lit = 0; clap.refractory = t0 + 1; return; } // tepukan ketiga: keramaian
  clap.claps.push(t0);
  clap.lit = clap.claps.length; clap.litAt = performance.now();
  if (clap.claps.length >= 2) {
    const n = clap.claps.length, gap = (clap.claps[n - 1] - clap.claps[n - 2]) * 1000;
    if (gap >= k.gapMinMs && gap <= k.gapMaxMs) { clap.pendingAt = clap.claps[n - 1] + k.quietAfterMs / 1000; clap.lit = 2; }
    else { clap.claps = [t0]; clap.lit = 1; }
  }
}
function calibFrame(rms, hf, t) {
  if (performance.now() > calib.until) { finishCalib(); return; }
  if (calib.mode === 'floor' || calib.mode === 'ceil') calib.vals.push(sig.db);
  else if (calib.mode === 'clap') {
    if (rms > calib.prev * 2.2 && hf > 0.3 && rms > 0.003 && (!calib.last || t - calib.last > 0.25)) { calib.last = t; calib.peaks.push(20 * Math.log10(rms)); }
  }
  calib.prev = rms;
}
function startCalib(mode, secs) { Object.assign(calib, { mode, until: performance.now() + secs * 1000, vals: [], peaks: [], last: 0 }); $('calmsg').textContent = mode === 'floor' ? 'Mengukur lantai... diam.' : mode === 'ceil' ? 'Teriak sekeras mungkin sekarang!' : 'Tepuk tangan 4 kali dengan jarak jeda...'; }
function finishCalib() {
  const m = calib.mode; calib.mode = null;
  if (m === 'floor' && calib.vals.length) { const v = calib.vals.slice().sort((a, b) => a - b); cal.floor = Math.round(v[Math.floor(v.length * 0.9)] + 3); $('calmsg').textContent = 'Lantai disetel ' + cal.floor + ' dBFS'; }
  else if (m === 'ceil' && calib.vals.length) { cal.ceil = Math.round(Math.max(...calib.vals) - 1); $('calmsg').textContent = 'Puncak disetel ' + cal.ceil + ' dBFS'; }
  else if (m === 'clap') {
    if (calib.peaks.length >= 2) { cal.clapDb = Math.round(Math.min(...calib.peaks) - 3); $('calmsg').textContent = 'Tepukan terdeteksi ' + calib.peaks.length + 'x, ambang ' + cal.clapDb + ' dBFS'; }
    else $('calmsg').textContent = 'Tepukan terdeteksi kurang dari 2x. Ulangi, tepuk lebih dekat ke mikrofon.';
  } else $('calmsg').textContent = 'Tidak ada data. Mikrofon aktif?';
  if (cal.ceil <= cal.floor + 6) $('calmsg').textContent += ' PERINGATAN: rentang lantai dan puncak sempit.';
  saveCal(); syncPanel();
}

/* ---------- papan skor ---------- */
const dayKey = () => new Date().toISOString().slice(0, 10);
function board() { const b = store.get('board2', null); return (b && b.day === dayKey()) ? b : { day: dayKey(), n: 0, list: [] }; }
function addScore(lvl, best) {
  const b = board(); b.n++; const entry = { n: b.n, l: lvl, s: best };
  b.list.push(entry); b.list.sort((a, z) => z.l - a.l || z.s - a.s || a.n - z.n);
  const rank = b.list.findIndex(e => e === entry) + 1;
  b.list = b.list.slice(0, 50); store.set('board2', b);
  return { rank, n: b.n };
}

/* ---------- state machine ---------- */
let state = 'boot', stateStart = performance.now(), shout = { peak: 0 }, result = null;
const stateT = () => (performance.now() - stateStart) / 1000;
function go(s) { state = s; stateStart = performance.now(); }
function tierOf(score) { let t = C.tiers[0]; for (const x of C.tiers) if (score >= x.from) t = x; return t; }
function beginRound() {
  if (!mic.ok) return;
  shout = { peak: 0 }; sig.level = 0; clap.claps = []; clap.pendingAt = 0; clap.lit = 0;
  go('ready');
}
onClapPair = () => { if (state === 'idle' || state === 'result') beginRound(); };
function update() {
  const t = stateT();
  if (state === 'boot') { if (mic.ok) go('idle'); }
  else if (state === 'idle' && !mic.ok) go('boot');
  else if (state === 'ready' && t >= C.countdownSeconds) { shout = { peak: 0 }; go('shout'); }
  else if (state === 'shout') {
    shout.peak = Math.max(shout.peak, sig.level);
    if (t >= settings.shoutSeconds) { shout.final = Math.min(100, Math.round(shout.peak)); go('lock'); }
  }
  else if (state === 'lock' && t >= C.lockSeconds) {
    result = Object.assign({ score: shout.final, tier: tierOf(shout.final) }, addScore(0, shout.final)); go('result');
  }
  else if (state === 'result' && t >= C.resultSeconds) go('idle');
}

/* ---------- pose ---------- */
const pose = { band: 0, since: 0, bounce: 0 };
function bandFor(level, cur) {
  const b = C.poseBands; let idx = 0;
  for (let i = 0; i < b.length; i++) {
    const lo = b[i] + (i > cur ? C.poseHysteresis : i < cur ? -C.poseHysteresis : 0);
    if (level >= lo) idx = i;
  }
  return idx;
}
function updatePose(level) {
  const nb = bandFor(level, pose.band), now = performance.now();
  if (nb !== pose.band && now - pose.since > C.poseMinDwellMs) { pose.band = nb; pose.since = now; pose.bounce = reduceMotion ? 0 : 1; }
  pose.bounce *= 0.9;
}

/* ---------- gambar ---------- */
const GOLD = '#FFDA00', GOLD_L = '#FFF38A', GOLD_S = '#E6A500', BLUE = '#0877F5', BLUE_D = '#073B92', INK = '#21120F', CREAM = '#FFF7E7';
function txt(s, x, y, size, o = {}) {
  ctx.save();
  ctx.font = `${o.weight || 700} ${size}px ${o.font || 'Fredoka'}, sans-serif`;
  ctx.textAlign = o.align || 'center'; ctx.textBaseline = o.base || 'middle';
  if (o.stroke) { ctx.lineJoin = 'round'; ctx.lineWidth = o.stroke; ctx.strokeStyle = INK; ctx.strokeText(s, x, y); }
  ctx.fillStyle = o.color || CREAM; ctx.fillText(s, x, y);
  ctx.restore();
}
function wrap(s, x, y, maxW, size, lh, o) {
  ctx.save(); ctx.font = `${o.weight || 700} ${size}px ${o.font || 'Nunito'}, sans-serif`;
  const words = s.split(' '); let line = '', lines = [];
  for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
  lines.push(line); ctx.restore();
  lines.forEach((l, i) => txt(l, x, y + i * lh, size, o));
  return lines.length;
}
function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function drawBg(tm) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, BLUE); g.addColorStop(1, BLUE_D); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(W / 2, 900); ctx.rotate(reduceMotion ? 0 : tm * 0.02);
  for (let i = 0; i < 16; i++) { ctx.rotate(Math.PI / 8); ctx.fillStyle = 'rgba(255,243,138,0.06)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-170, -1800); ctx.lineTo(170, -1800); ctx.fill(); }
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  for (const [cx, r] of [[120, 260], [420, 300], [760, 280], [1020, 250]]) { ctx.beginPath(); ctx.arc(cx, H + 70, r, 0, Math.PI * 2); ctx.fill(); }
}
function drawMeter(level, x, y, h) {
  const segs = 24, w = 70, gap = 6, sh = (h - gap * (segs - 1)) / segs;
  ctx.save(); rrect(x - 14, y - 14, w + 28, h + 28, 50); ctx.fillStyle = BLUE_D; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  const lit = Math.round(level / 100 * segs);
  for (let i = 0; i < segs; i++) {
    const sy = y + h - (i + 1) * sh - i * gap;
    rrect(x, sy, w, sh, sh / 2);
    ctx.fillStyle = i < lit ? (i > segs - 4 ? GOLD_L : GOLD) : 'rgba(255,255,255,0.12)'; ctx.fill();
  }
  ctx.restore();
}
function drawHanoman(cx, cy, size, extra = 0) {
  const im = poseImg(pose.band); if (!im) return;
  const s = size * (1 + pose.bounce * 0.12 + extra);
  ctx.save(); ctx.translate(cx, cy);
  if (!reduceMotion && state === 'shout') ctx.rotate(Math.sin(performance.now() / 60) * 0.02 * (sig.level / 100));
  ctx.drawImage(im, -s / 2, -s / 2, s, s); ctx.restore();
}
function drawClapHint(cx, cy) {
  const lit = clap.lit;
  for (let i = 0; i < 2; i++) {
    const x = cx + (i ? 70 : -70), on = lit > i;
    ctx.beginPath(); ctx.arc(x, cy, 46, 0, Math.PI * 2); ctx.fillStyle = on ? GOLD : 'rgba(255,255,255,0.15)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    txt(String(i + 1), x, cy + 2, 54, { color: on ? INK : CREAM });
  }
}
const btn = { x: 340, y: 1560, w: 400, h: 120 };
function drawButton(label) {
  ctx.save(); rrect(btn.x, btn.y + 10, btn.w, btn.h, 60); ctx.fillStyle = GOLD_S; ctx.fill();
  rrect(btn.x, btn.y, btn.w, btn.h, 60); const g = ctx.createLinearGradient(0, btn.y, 0, btn.y + btn.h); g.addColorStop(0, GOLD_L); g.addColorStop(1, GOLD); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
  txt(label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 4, 64, { color: INK });
}
function drawTitle(y, w) { const im = imgs.title; if (!im) { txt('BengakBengok', W / 2, y + 100, 120, { color: GOLD, stroke: 18 }); return 220; } const h = w * im.height / im.width; ctx.drawImage(im, (W - w) / 2, y, w, h); return h; }

function draw() {
  const tm = performance.now() / 1000;
  drawBg(tm);
  const SAFE = 108; // sisi aman 80%
  const lv = state === 'shout' ? sig.level : state === 'result' ? (result ? result.score : 0) : state === 'lock' ? (shout.final || 0) : 0;
  updatePose(state === 'shout' ? sig.level : state === 'result' || state === 'lock' ? lv : 0);

  if (state === 'boot') {
    drawTitle(260, 760);
    drawHanoman(W / 2, 1050, 560);
    txt(mic.err || 'Mikrofon belum aktif', W / 2, 1420, 56, { stroke: 10 });
    drawButton('AKTIFKAN');
    txt('Tekan Spasi atau klik tombol', W / 2, 1740, 38, { font: 'Nunito', weight: 800 });
  }
  else if (state === 'idle') {
    drawTitle(200, 760);
    drawHanoman(W / 2, 1020, 560 + Math.sin(tm * 2.2) * 14);
    const pulse = reduceMotion ? 0 : (Math.sin(tm * 4) + 1) / 2;
    txt('TEPUK 2X UNTUK MULAI', W / 2, 1360, 76, { color: GOLD, stroke: 14 });
    if (settings.clapOn) drawClapHint(W / 2, 1460); else txt('Tekan tombol untuk mulai', W / 2, 1460, 44, { font: 'Nunito', weight: 800 });
    ctx.globalAlpha = 0.6 + pulse * 0.4; drawButton('MULAI'); ctx.globalAlpha = 1;
    const b = board();
    if (b.list.length) {
      const e = b.list[0];
      txt('Tertinggi hari ini', W / 2, 1745, 36, { font: 'Nunito', weight: 800, color: INK });
      txt(e.s + '  ·  Penantang #' + e.n, W / 2, 1795, 54, { color: GOLD, stroke: 9 });
    }
  }
  else if (state === 'ready') {
    const t = stateT(), n = Math.max(1, Math.ceil(C.countdownSeconds - t));
    drawTitle(160, 520);
    drawHanoman(W / 2, 760, 420);
    const frac = (C.countdownSeconds - t) % 1, sc = 1 + frac * 0.25;
    ctx.save(); ctx.translate(W / 2, 1250); ctx.scale(sc, sc); txt(String(n), 0, 0, 520, { color: GOLD, stroke: 34 }); ctx.restore();
    txt('Siap-siap teriak!', W / 2, 1620, 66, { stroke: 12 });
  }
  else if (state === 'shout') {
    const t = stateT(), left = Math.max(0, settings.shoutSeconds - t);
    drawTitle(120, 440);
    drawHanoman(W / 2 - 70, 690, 500 + sig.level * 1.2);
    drawMeter(sig.level, 880, 330, 1250);
    { ctx.save(); for (const sc of [25, 50, 75]) { const ty = 330 + 1250 * (1 - sc / 100); ctx.strokeStyle = CREAM; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(845, ty); ctx.lineTo(1000, ty); ctx.stroke(); txt(String(sc), 800, ty, 40, { stroke: 8 }); } ctx.restore(); }
    txt(String(Math.round(sig.level)), W / 2 - 70, 1340, 560, { color: CREAM, stroke: 36 });
    txt('TERIAK!', W / 2 - 70, 1665, 96, { color: GOLD, stroke: 16 });
    rrect(180, 1760, 640, 26, 13); ctx.fillStyle = BLUE_D; ctx.fill();
    rrect(180, 1760, Math.max(26, 640 * left / settings.shoutSeconds), 26, 13); ctx.fillStyle = GOLD; ctx.fill();
    txt('Puncak: ' + Math.round(shout.peak), W / 2 - 70, 1830, 40, { font: 'Nunito', weight: 800, color: INK });
  }
  else if (state === 'lock' || state === 'result') {
    const score = state === 'lock' ? shout.final : result.score, t = stateT();
    const shake = (!reduceMotion && state === 'lock') ? (Math.random() - 0.5) * 16 : 0;
    drawTitle(120, 440);
    drawHanoman(W / 2, 700, 460, state === 'lock' ? 0.08 : 0.02);
    const pop = (state === 'result' && !reduceMotion) ? 1 + Math.max(0, 0.25 - t * 0.5) : 1;
    ctx.save(); ctx.translate(W / 2 + shake, 1150); ctx.scale(pop, pop); txt(String(score), 0, 0, 600, { color: GOLD, stroke: 40 }); ctx.restore();
    if (state === 'result') {
      const tr = result.tier;
      txt(tr.name.toUpperCase(), W / 2, 1450, 62, { color: CREAM, stroke: 14 });
      wrap(tr.line, W / 2, 1540, 820, 46, 58, { font: 'Nunito', weight: 800 });
      txt('Peringkat hari ini: #' + result.rank + ' dari ' + result.n, W / 2, 1690, 46, { color: GOLD, stroke: 8 });
      if (settings.hashtag) txt(settings.hashtag, W / 2, 1770, 54, { color: CREAM, stroke: 9 });
      const rem = Math.max(0, C.resultSeconds - t);
      txt(settings.clapOn && t > C.resultLockout ? 'Tepuk 2x untuk main lagi' : '', W / 2, 1840, 36, { font: 'Nunito', weight: 800, color: INK });
      rrect(240, 1880, 600 * rem / C.resultSeconds, 8, 4); ctx.fillStyle = BLUE_D; ctx.fill();
    }
  }
  // lencana kecil seri LOKACITA
  if (imgs.lokacita && (state === 'idle' || state === 'boot')) { const s = 200; ctx.globalAlpha = 0.95; ctx.drawImage(imgs.lokacita, SAFE - 20, 20, s, s * imgs.lokacita.height / imgs.lokacita.width); ctx.globalAlpha = 1; }
  if (mic.ok && performance.now() - sig.lastT > 1500) { txt('Tidak ada sinyal dari mikrofon', W / 2, 150, 40, { color: '#FF2445', stroke: 8 }); }
}

/* ---------- loop ---------- */
function loop() { update(); draw(); if (panelOpen) refreshPanel(); requestAnimationFrame(loop); }

/* ---------- input ---------- */
function fitCanvas() { const s = Math.min(innerWidth / W, innerHeight / H); cv.style.width = W * s + 'px'; cv.style.height = H * s + 'px'; }
addEventListener('resize', fitCanvas); fitCanvas();
async function startRound() { if (!mic.ok) { await startMic(); return; } if (state === 'idle' || (state === 'result' && stateT() > 0.8)) beginRound(); }
addEventListener('keydown', e => {
  if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && e.key !== 'Escape') return;
  if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); startRound(); }
  else if (e.key === 'o' || e.key === 'O') togglePanel();
  else if (e.key === 'f' || e.key === 'F') toggleFS();
  else if (e.key === 'Escape' && panelOpen) togglePanel();
});
cv.addEventListener('pointerdown', e => {
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
  if (x > btn.x && x < btn.x + btn.w && y > btn.y && y < btn.y + btn.h && (state === 'idle' || state === 'boot')) startRound();
});
function toggleFS() { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); }

/* ---------- panel operator ---------- */
let panelOpen = false;
function togglePanel() { panelOpen = !panelOpen; $('op').style.display = panelOpen ? 'block' : 'none'; document.body.classList.toggle('op', panelOpen); if (panelOpen) { refreshDevices(); syncPanel(); } }
async function refreshDevices() {
  try {
    const d = (await navigator.mediaDevices.enumerateDevices()).filter(x => x.kind === 'audioinput');
    const sel = $('dev'); sel.innerHTML = '';
    d.forEach((x, i) => { const o = document.createElement('option'); o.value = x.deviceId; o.textContent = x.label || 'Mikrofon ' + (i + 1); if (x.deviceId === settings.deviceId) o.selected = true; sel.appendChild(o); });
  } catch {}
}
function syncPanel() {
  $('floor').value = cal.floor; $('ceil').value = cal.ceil; $('clapDb').value = cal.clapDb;
  $('clapOn').checked = settings.clapOn; $('tag').value = settings.hashtag || ''; $('dur').value = settings.shoutSeconds;
}
function refreshPanel() {
  $('lv').textContent = sig.db.toFixed(1) + ' dBFS, indeks ' + Math.round(sig.raw);
  $('lvbar').style.width = Math.round(sig.level) + '%';
  const s = mic.settings || {}, w = [];
  $('devinfo').textContent = mic.ok ? 'Sample rate ' + mic.sr + ' Hz. Echo ' + (s.echoCancellation ? 'AKTIF' : 'mati') + ', noise suppression ' + (s.noiseSuppression ? 'AKTIF' : 'mati') + ', AGC ' + (s.autoGainControl ? 'AKTIF' : 'mati') : (mic.err || 'Mikrofon belum aktif');
  if (s.echoCancellation || s.noiseSuppression || s.autoGainControl) w.push('Perangkat ini tidak bisa mematikan pemrosesan otomatis. Skor kurang adil.');
  if (mic.ctx && sig.clipped && mic.ctx.currentTime - sig.clipped < 2) w.push('Sinyal clipping. Turunkan gain mikrofon di Windows.');
  if (mic.ok && sig.db < -75) w.push('Sinyal sangat kecil. Naikkan gain mikrofon.');
  if (cal.ceil <= cal.floor + 6) w.push('Rentang lantai dan puncak terlalu sempit.');
  $('warn').textContent = w.join(' ');
  $('clapdbg').textContent = 'Tepukan terakhir: ' + (clap.dbg || '-') + ' | latar ' + (20 * Math.log10(clap.bg + 1e-9)).toFixed(0) + ' dB';
}
$('dev').onchange = e => { settings.deviceId = e.target.value; saveSettings(); startMic(); };
$('floor').onchange = e => { cal.floor = +e.target.value; saveCal(); };
$('ceil').onchange = e => { cal.ceil = +e.target.value; saveCal(); };
$('clapDb').onchange = e => { cal.clapDb = +e.target.value; saveCal(); };
$('clapOn').onchange = e => { settings.clapOn = e.target.checked; saveSettings(); };
$('tag').onchange = e => { settings.hashtag = e.target.value.trim(); saveSettings(); };
$('dur').onchange = e => { settings.shoutSeconds = Math.max(2, Math.min(15, +e.target.value || 5)); saveSettings(); };
$('calFloor').onclick = () => startCalib('floor', 3);
$('calCeil').onclick = () => startCalib('ceil', 5);
$('calClap').onclick = () => startCalib('clap', 7);
$('fs').onclick = toggleFS;
$('clr').onclick = () => { if (confirm('Hapus semua skor hari ini?')) { store.set('board', { day: dayKey(), n: 0, list: [] }); } };

/* ---------- mulai ---------- */
assetsReady.then(async () => { loadCal(); requestAnimationFrame(loop); await startMic(); });
if (navigator.mediaDevices) navigator.mediaDevices.addEventListener('devicechange', refreshDevices);

/* ---------- uji mandiri (buka http://localhost:8765/#selftest atau #demo-result-73) ---------- */
if (location.hash === '#selftest') assetsReady.then(() => setTimeout(() => {
  stopMic(); mic.ok = true; mic.sr = 48000; state = 'idle'; settings.clapOn = true; loadCal();
  let T = 100, fired = 0; const dt = 256 / 48000; onClapPair = () => { fired++; };
  const feed = (rms, hf) => { const p = rms * rms; onFrame(p, p * 2 * hf * hf, rms * 1.4, T); T += dt; };
  const quiet = s => { for (let i = 0; i < s / dt; i++) feed(0.002, 0.3); };
  const clapAt = (peak) => { feed(peak, 0.7); let r = peak; for (let i = 0; i < 40; i++) { r *= 0.6; feed(Math.max(r, 0.002), 0.5); } };
  const res = {};
  quiet(2); clapAt(0.2); quiet(0.3); clapAt(0.2); quiet(1.2); res.twoClaps = fired; fired = 0;
  quiet(2); clapAt(0.2); quiet(0.3); clapAt(0.2); quiet(0.05); clapAt(0.2); quiet(1.5); res.threeClaps = fired; fired = 0;
  quiet(2); for (let i = 0; i < 80; i++) feed(0.1, 0.2); quiet(0.3); for (let i = 0; i < 80; i++) feed(0.1, 0.2); quiet(1.5); res.voice = fired; fired = 0;
  quiet(2); clapAt(0.2); quiet(1.5); res.singleClap = fired; fired = 0;
  quiet(2); clapAt(0.01); quiet(0.3); clapAt(0.01); quiet(1.5); res.weakClaps = fired; fired = 0;
  quiet(2); for (let i = 0; i < 60; i++) feed(0.2 * Math.pow(0.97, i), 0.05); quiet(0.3); for (let i = 0; i < 60; i++) feed(0.2 * Math.pow(0.97, i), 0.05); quiet(1.5); res.lowKnock = fired;
  document.title = 'SELFTEST ' + JSON.stringify(res);
}, 500));
const demo = /^#demo-(shout|result|ready|lock)-?(\d+)?/.exec(location.hash);
if (demo) assetsReady.then(() => setTimeout(() => {
  stopMic(); mic.ok = true; const sc = +demo[2] || 73; sig.level = sc; shout = { peak: sc, final: sc };
  if (demo[1] === 'result') result = { score: sc, tier: tierOf(sc), rank: 3, n: 14 };
  state = demo[1]; stateStart = performance.now() - (demo[1] === 'result' ? 3000 : 0);
}, 300));
