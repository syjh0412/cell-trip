// 마이크로 탐사대 — 진행 엔진
const $ = s => document.querySelector(s);
const D = window.DATA, CFG = window.CONFIG || {};
const KEY = 'micro-tamsa.v1';
const main = $('#main');

/* ---------- 저장 ---------- */
const fresh = () => ({ name: '', cls: '', num: '', teacher: false, pts: 0, done: {}, got: {}, stamps: {}, pos: {}, ans: {}, tbl: {} });
let STU = fresh();
try { const r = JSON.parse(localStorage.getItem(KEY) || 'null'); if (r) STU = Object.assign(STU, r); } catch (e) {}
STU.teacher = false;
let S = STU;
/* 함장님(선생님) 기록은 저장하지 않는다: 장을 열 때마다 처음 상태로 시작 */
const TKEY = KEY + '.teacher';
/* 함장님은 장면을 열 때마다(이전으로 돌아와도) 처음 상태로 */
function teacherReset() { const t = fresh(); t.teacher = true; S = t; hud(); }
/* 학생 화면 미리보기: 선생님이 학생과 똑같은 화면을 보되 모든 장면이 열리고, 기록은 저장하지 않는다 */
function previewOn() { S = fresh(); S.preview = true; S.name = '미리보기'; try { sessionStorage.setItem(TKEY, 'preview'); } catch (e) {} }
function teacherOn() { S = fresh(); S.teacher = true; try { sessionStorage.setItem(TKEY, '1'); } catch (e) {} }
function teacherOff() { S = STU; try { sessionStorage.removeItem(TKEY); } catch (e) {} }
const save = () => { if (S.teacher || S.preview) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const cid = (ch, i) => ch.id + '-' + i;
const PTS = { story: 0, info: 0, predict: 1, choice: 3, explore: 3, lab: 4, table: 4, order: 3, zoom: 2, write: 4, stamp: 5 };
const MAX = D.CHAPTERS.reduce((a, ch) => a + ch.cards.reduce((b, c) => b + (PTS[c.t] || 0), 0), 0);
function award(id, n) { if (S.teacher || S.got[id] || !n) return; S.got[id] = n; S.pts += n; save(); hud(); toast('에너지 셀 +' + n); }
function finish(id) { if (!S.done[id]) { S.done[id] = 1; save(); } navState(); }
const rank = () => D.RANKS[Math.min(D.RANKS.length - 1, Math.floor(S.pts / MAX * (D.RANKS.length - .01)))];
let toastT; function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 1500); }
function hud() { const vb = $('#viewBtn'); vb.hidden = !(S.teacher || S.preview); vb.textContent = S.preview ? '함장 화면으로' : '학생 화면으로 보기'; $('#hName').textContent = S.teacher ? '함장님' : (S.name || '대원'); $('#hPts').textContent = '에너지 셀 ' + S.pts; $('#hSt').textContent = '도장 ' + Object.keys(S.stamps).length + '/3'; }

/* ---------- 배경 ---------- */
function rnd(seed) { let a = seed; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const svg = (inner) => `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
const BG = {
  home() { const r = rnd(3); let st = ''; for (let i = 0; i < 90; i++) st += `<circle class="${i % 5 ? '' : 'tw'}" cx="${r() * 1600}" cy="${r() * 900}" r="${.6 + r() * 1.8}" fill="#fff" opacity="${.3 + r() * .6}"/>`;
    let cells = ''; [[260, 640, 150, '#f0906a', '#7d50cf'], [1300, 250, 190, '#86b955', '#23872b'], [1180, 720, 90, '#f0906a', '#7d50cf'], [420, 200, 70, '#86b955', '#23872b']].forEach((c, i) => {
      cells += `<g class="${i % 2 ? 'float' : 'float2'}" opacity=".5" filter="url(#b6)"><circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" fill="${c[3]}" opacity=".35"/><circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" fill="none" stroke="${c[3]}" stroke-width="${c[2] * .06}"/><circle cx="${c[0] - c[2] * .2}" cy="${c[1] + c[2] * .1}" r="${c[2] * .36}" fill="${c[4]}"/></g>`; });
    return svg(`<defs><radialGradient id="hg" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#23346e"/><stop offset="1" stop-color="#070b1f"/></radialGradient><filter id="b6"><feGaussianBlur stdDeviation="6"/></filter></defs><rect width="1600" height="900" fill="url(#hg)"/>${st}${cells}`); },
  obs() { const r = rnd(7); let st = ''; for (let i = 0; i < 130; i++) st += `<circle class="${i % 6 ? '' : 'tw'}" cx="${r() * 1600}" cy="${r() * 560}" r="${.5 + r() * 1.7}" fill="#fff" opacity="${.35 + r() * .6}"/>`;
    return svg(`<defs><linearGradient id="og" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070b24"/><stop offset=".6" stop-color="#1c2c66"/><stop offset="1" stop-color="#3a4d8f"/></linearGradient>
      <radialGradient id="lamp" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".55"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient></defs>
      <rect width="1600" height="900" fill="url(#og)"/>${st}
      <circle cx="1280" cy="150" r="54" fill="#f6efd0"/><circle cx="1262" cy="140" r="54" fill="#111a44" opacity=".85"/>
      <path d="M0 640 Q200 560 420 620 T820 600 T1240 630 T1600 590 V900 H0Z" fill="#0c1436"/>
      <g fill="#0a1030"><path d="M260 640 v-120 a110 110 0 0 1 220 0 v120z"/><rect x="345" y="395" width="26" height="60" transform="rotate(-28 358 425)"/><rect x="230" y="630" width="280" height="24"/></g>
      <path d="M352 418 L250 250" stroke="#8fd3ff" stroke-width="3" class="sig" opacity=".7"/>
      <rect x="0" y="720" width="1600" height="180" fill="#070b1f"/>
      <g transform="translate(980 520)"><rect x="0" y="0" width="330" height="200" rx="14" fill="#0a1030" stroke="#3b4a86" stroke-width="6"/><path class="sig" d="M20 110 h50 l18 -60 l22 120 l20 -90 l16 50 h50 l14 -30 l14 30 h80" fill="none" stroke="#6bffb0" stroke-width="5"/><rect x="140" y="200" width="50" height="26" fill="#0a1030"/></g>
      <g transform="translate(700 560)" fill="#0a1030"><rect x="-70" y="150" width="190" height="20" rx="8"/><rect x="10" y="20" width="26" height="140" rx="8" transform="rotate(14 23 90)"/><rect x="-30" y="-10" width="46" height="110" rx="12" transform="rotate(-24 -7 45)"/><rect x="-55" y="96" width="120" height="12" rx="5"/><circle cx="60" cy="20" r="20"/></g>
      <circle cx="760" cy="640" r="240" fill="url(#lamp)"/>`); },
  cell() { const r = rnd(11); let bo = ''; for (let i = 0; i < 46; i++) bo += `<circle class="${i % 2 ? 'float' : 'float2'}" cx="${r() * 1600}" cy="${r() * 900}" r="${6 + r() * 34}" fill="#fff3e0" opacity="${.05 + r() * .12}"/>`;
    let mi = ''; [[250, 180, 20], [420, 700, -35], [1050, 760, 60], [760, 120, -10], [1420, 620, 30], [130, 520, 75]].forEach((m, i) => mi += `<rect class="${i % 2 ? 'float' : 'float2'}" x="${m[0] - 70}" y="${m[1] - 30}" width="140" height="60" rx="30" fill="#f2b631" opacity=".5" transform="rotate(${m[2]} ${m[0]} ${m[1]})"/>`);
    return svg(`<defs><radialGradient id="cg" cx="45%" cy="45%" r="80%"><stop offset="0" stop-color="#ffd9b0"/><stop offset=".55" stop-color="#e58a55"/><stop offset="1" stop-color="#6b2c18"/></radialGradient><filter id="b14"><feGaussianBlur stdDeviation="14"/></filter><filter id="b5"><feGaussianBlur stdDeviation="5"/></filter></defs>
      <rect width="1600" height="900" fill="url(#cg)"/>
      <g filter="url(#b14)"><circle class="float2" cx="1270" cy="330" r="270" fill="#7d50cf" opacity=".55"/><circle cx="1330" cy="290" r="90" fill="#3d2187" opacity=".5"/>${mi}</g>
      <path d="M-50 60 Q800 -90 1650 80" fill="none" stroke="#c9532c" stroke-width="70" opacity=".55" filter="url(#b5)"/>${bo}`); },
  plant() { const r = rnd(5); let ch = ''; for (let i = 0; i < 16; i++) { const x = r() * 1600, y = r() * 900; ch += `<ellipse class="${i % 2 ? 'float' : 'float2'}" cx="${x}" cy="${y}" rx="${70 + r() * 50}" ry="${36 + r() * 20}" fill="#1f7f28" opacity="${.3 + r() * .3}" transform="rotate(${r() * 180} ${x} ${y})"/>`; }
    return svg(`<defs><radialGradient id="pg" cx="50%" cy="45%" r="80%"><stop offset="0" stop-color="#eef7c4"/><stop offset=".55" stop-color="#8cc45a"/><stop offset="1" stop-color="#1d4a1c"/></radialGradient><filter id="pb"><feGaussianBlur stdDeviation="12"/></filter></defs>
      <rect width="1600" height="900" fill="url(#pg)"/><g filter="url(#pb)">${ch}</g>
      <rect x="30" y="30" width="1540" height="840" rx="60" fill="none" stroke="#3f7a2c" stroke-width="46" opacity=".5"/><rect x="72" y="72" width="1456" height="756" rx="40" fill="none" stroke="#d96f48" stroke-width="8" opacity=".5"/>`); },
  ret() { let rings = ''; for (let i = 0; i < 6; i++) rings += `<circle class="ring" style="animation-delay:${-i * 1.17}s" cx="800" cy="450" r="260" fill="none" stroke="#7fe3d6" stroke-width="3"/>`;
    const r = rnd(9); let dots = ''; for (let i = 0; i < 70; i++) dots += `<circle class="${i % 2 ? 'float' : 'float2'}" cx="${r() * 1600}" cy="${r() * 900}" r="${2 + r() * 9}" fill="#bff5ee" opacity="${.08 + r() * .2}"/>`;
    return svg(`<defs><radialGradient id="rg" cx="50%" cy="50%" r="75%"><stop offset="0" stop-color="#1e7c86"/><stop offset=".5" stop-color="#0a3d4a"/><stop offset="1" stop-color="#03141c"/></radialGradient></defs><rect width="1600" height="900" fill="url(#rg)"/>${rings}${dots}`); },
  yard() { return svg(`<defs><linearGradient id="yg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fc4ff"/><stop offset=".55" stop-color="#cfeaff"/><stop offset=".56" stop-color="#8fca6b"/><stop offset="1" stop-color="#5aa24a"/></linearGradient>
      <radialGradient id="sun" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff7c2"/><stop offset=".3" stop-color="#ffe680" stop-opacity=".8"/><stop offset="1" stop-color="#ffe680" stop-opacity="0"/></radialGradient></defs>
      <rect width="1600" height="900" fill="url(#yg)"/><circle cx="1280" cy="170" r="230" fill="url(#sun)"/>
      <g class="float" fill="#fff" opacity=".85"><ellipse cx="300" cy="150" rx="120" ry="34"/><ellipse cx="380" cy="130" rx="80" ry="30"/><ellipse cx="900" cy="100" rx="100" ry="26"/></g>
      <g fill="#d9dfe8"><rect x="120" y="330" width="560" height="170"/><rect x="330" y="290" width="140" height="210"/></g>
      <g fill="#8fb2d8">${Array.from({ length: 12 }, (_, i) => `<rect x="${140 + (i % 6) * 90 + (i % 6 > 2 ? 30 : 0)}" y="${350 + Math.floor(i / 6) * 70}" width="50" height="40"/>`).join('')}</g>
      <g fill="#3d8a3a"><circle cx="760" cy="440" r="70"/><circle cx="60" cy="450" r="60"/><circle cx="1500" cy="440" r="80"/></g><g fill="#6b4a2a"><rect x="752" y="470" width="16" height="50"/><rect x="1492" y="480" width="16" height="50"/></g>
      <ellipse cx="800" cy="740" rx="700" ry="200" fill="#c9603f"/><ellipse cx="800" cy="740" rx="700" ry="200" fill="none" stroke="#fff" stroke-width="5"/><ellipse cx="800" cy="740" rx="620" ry="165" fill="none" stroke="#fff" stroke-width="4"/><ellipse cx="800" cy="740" rx="540" ry="130" fill="#6fb257" stroke="#fff" stroke-width="4"/>`); }
};
let bgNow = null;
function setBg(k) { if (k === bgNow) return; bgNow = k; const box = $('#bg'); let el = box.querySelector('[data-k="' + k + '"]');
  if (!el) { el = document.createElement('div'); el.className = 'layer'; el.dataset.k = k; el.innerHTML = BG[k](); box.append(el); void el.offsetWidth; }
  box.querySelectorAll('.layer').forEach(l => l.classList.toggle('on', l === el)); }

/* ---------- 카드 속 그림 ---------- */
const ART = {
  hooke() { const r = rnd(2); let cells = ''; for (let y = 0; y < 7; y++) for (let x = 0; x < 9; x++) { const w = 52 + r() * 10, h = 40 + r() * 10; cells += `<rect x="${505 + x * 58 + (y % 2) * 26 + r() * 5}" y="${40 + y * 46 + r() * 4}" width="${w - 10}" height="${h - 8}" rx="9" fill="#2a1c10" stroke="#e9c58a" stroke-width="7"/>`; }
    return `<svg viewBox="0 0 1000 380"><defs><linearGradient id="ck" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d6a66b"/><stop offset="1" stop-color="#8a5c2c"/></linearGradient><clipPath id="lens"><circle cx="740" cy="190" r="170"/></clipPath><radialGradient id="vg" cx="50%" cy="50%" r="50%"><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></radialGradient></defs>
      <rect width="1000" height="380" fill="#111a33"/>
      <path d="M90 110 q0-22 30-22 h130 q30 0 30 22 l-16 190 q-2 22-28 22 h-102 q-26 0-28-22z" fill="url(#ck)"/>${Array.from({ length: 40 }, () => `<circle cx="${110 + r() * 150}" cy="${105 + r() * 200}" r="${1.5 + r() * 3}" fill="#6e4720" opacity=".6"/>`).join('')}
      <path d="M155 200 l80 -8 l-4 14 l-72 8z" fill="#f3dfb6" stroke="#6e4720" stroke-width="2"/>
      <path d="M290 200 C380 180 440 185 560 190" fill="none" stroke="#8fd3ff" stroke-width="4" stroke-dasharray="10 9"/>
      <g clip-path="url(#lens)"><rect x="560" y="10" width="360" height="360" fill="#e9c58a"/>${cells}</g><circle cx="740" cy="190" r="170" fill="url(#vg)"/><circle cx="740" cy="190" r="170" fill="none" stroke="#cfd8ea" stroke-width="12"/>
      <text x="185" y="356" text-anchor="middle" fill="#cfd8ea" font-size="22" font-family="Do Hyeon,sans-serif">코르크 마개</text><text x="740" y="30" text-anchor="middle" fill="#cfd8ea" font-size="0"> </text></svg>`; },
  microbes() { return `<svg viewBox="0 0 1000 340"><defs><radialGradient id="pm" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#d7f0c9"/><stop offset="1" stop-color="#6fae7c"/></radialGradient><linearGradient id="ec" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd0b0"/><stop offset="1" stop-color="#d9825c"/></linearGradient></defs>
      <rect width="1000" height="340" fill="#0f1a30"/><rect x="498" y="20" width="4" height="300" fill="#2c3b5e"/>
      <g transform="translate(140 150) rotate(-18)"><rect x="-80" y="-34" width="160" height="68" rx="34" fill="url(#ec)" stroke="#8f4426" stroke-width="5"/><path d="M-40 -8 q20 -18 38 0 t38 0" fill="none" stroke="#8f4426" stroke-width="4" opacity=".6"/><path d="M80 0 q40 -30 70 -6 M78 12 q46 10 60 50 M-80 4 q-40 20 -44 60" fill="none" stroke="#d9825c" stroke-width="4"/></g>
      <text x="140" y="290" text-anchor="middle" fill="#fff" font-size="24" font-family="Do Hyeon,sans-serif">대장균</text>
      <g transform="translate(370 150)"><path d="M-95 0 C-95 -50 -30 -62 30 -52 C90 -42 105 -10 95 20 C85 56 20 62 -40 52 C-80 44 -95 30 -95 0Z" fill="url(#pm)" stroke="#2f6b45" stroke-width="5"/>${Array.from({ length: 34 }, (_, i) => { const a = i / 34 * Math.PI * 2; return `<path d="M${Math.cos(a) * 96} ${Math.sin(a) * 56} l${Math.cos(a) * 12} ${Math.sin(a) * 12}" stroke="#2f6b45" stroke-width="3"/>`; }).join('')}<ellipse cx="-10" cy="-4" rx="30" ry="16" fill="#7d50cf" opacity=".8"/><circle cx="48" cy="12" r="12" fill="#fff" opacity=".6"/><circle cx="-55" cy="16" r="10" fill="#fff" opacity=".6"/></g>
      <text x="370" y="290" text-anchor="middle" fill="#fff" font-size="24" font-family="Do Hyeon,sans-serif">짚신벌레</text>
      <text x="250" y="42" text-anchor="middle" fill="#ffd43b" font-size="24" font-family="Do Hyeon,sans-serif">단세포 생물</text><text x="750" y="42" text-anchor="middle" fill="#ffd43b" font-size="24" font-family="Do Hyeon,sans-serif">다세포 생물의 여러 세포</text>
      <g transform="translate(540 70)">${[0, 1, 2].map(i => [0, 1].map(j => `<rect x="${i * 52 + (j ? 20 : 0)}" y="${j * 64}" width="48" height="60" rx="6" fill="#efe3f4" stroke="#8b5fa8" stroke-width="4"/><circle cx="${i * 52 + (j ? 20 : 0) + 30}" cy="${j * 64 + 38}" r="7" fill="#7d50cf"/>`).join('')).join('')}</g><text x="625" y="240" text-anchor="middle" fill="#fff" font-size="20" font-family="Do Hyeon,sans-serif">양파 표피세포</text>
      <g transform="translate(790 130)"><path d="M0 -62 C-46 -40 -46 40 0 62 C-14 30 -14 -30 0 -62Z" fill="#7cc76a" stroke="#2f6b2a" stroke-width="4"/><path d="M0 -62 C46 -40 46 40 0 62 C14 30 14 -30 0 -62Z" fill="#7cc76a" stroke="#2f6b2a" stroke-width="4"/>${[-28, 28].map(x => [-26, 0, 26].map(y => `<circle cx="${x}" cy="${y}" r="6" fill="#23872b"/>`).join('')).join('')}</g><text x="790" y="240" text-anchor="middle" fill="#fff" font-size="20" font-family="Do Hyeon,sans-serif">공변세포</text>
      <g transform="translate(905 132)">${[0, 1, 2].map(i => `<rect x="-24" y="${-58 + i * 40}" width="48" height="34" rx="14" fill="#f2a59a" stroke="#a8473c" stroke-width="4"/><ellipse cx="0" cy="${-41 + i * 40}" rx="9" ry="5" fill="#7d50cf"/>`).join('')}</g><text x="905" y="240" text-anchor="middle" fill="#fff" font-size="20" font-family="Do Hyeon,sans-serif">근육세포</text>
      <text x="750" y="300" text-anchor="middle" fill="#9fb0d6" font-size="18" font-family="Noto Sans KR,sans-serif">단순하게 그린 그림이에요. 크기 비율은 실제와 달라요.</text></svg>`; },
  bike() { const wheel = (x) => `<circle cx="${x}" cy="150" r="62" fill="none" stroke="#5ef0c9" stroke-width="10"/><circle cx="${x}" cy="150" r="8" fill="#5ef0c9"/>${Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2; return `<path d="M${x} 150 l${Math.cos(a) * 58} ${Math.sin(a) * 58}" stroke="#5ef0c9" stroke-width="2.5"/>`; }).join('')}`;
    return `<svg viewBox="0 0 1000 300"><rect width="1000" height="300" fill="#0f1a30"/>
      <g transform="translate(40 30) scale(.62)">${[[60, 80], [130, 150], [60, 220], [190, 70], [200, 210], [130, 40], [250, 140]].map((p, i) => `<g transform="translate(${p[0]} ${p[1]}) rotate(${i * 50})"><rect x="-22" y="-6" width="44" height="12" rx="6" fill="${['#5ef0c9', '#ffc857', '#ff7aa8', '#b49bff'][i % 4]}"/><circle r="9" fill="#0f1a30" stroke="${['#5ef0c9', '#ffc857', '#ff7aa8', '#b49bff'][i % 4]}" stroke-width="4"/></g>`).join('')}</g>
      <text x="130" y="250" text-anchor="middle" fill="#fff" font-size="26" font-family="Do Hyeon,sans-serif">부품</text>
      <path d="M250 150 h60 m0 0 l-16 -12 m16 12 l-16 12" stroke="#fff" stroke-width="5" fill="none"/>
      <g transform="translate(330 40) scale(.6)">${wheel(90)}<path d="M240 60 l-14 -50 m-34 -4 h70" stroke="#ff7aa8" stroke-width="12" stroke-linecap="round" fill="none"/><path d="M360 110 l-8 -40 m-40 -4 h84" stroke="#b49bff" stroke-width="14" stroke-linecap="round" fill="none"/></g>
      <text x="470" y="250" text-anchor="middle" fill="#fff" font-size="26" font-family="Do Hyeon,sans-serif">장치(핸들·바퀴·안장)</text>
      <path d="M630 150 h60 m0 0 l-16 -12 m16 12 l-16 12" stroke="#fff" stroke-width="5" fill="none"/>
      <g transform="translate(700 20) scale(.72)">${wheel(80)}${wheel(290)}<path d="M80 150 L160 50 L270 50 L190 150Z M270 50 L290 150 M160 50 L190 150" fill="none" stroke="#ffc857" stroke-width="10" stroke-linejoin="round"/><path d="M270 50 l-10 -40 m-30 -4 h56" stroke="#ff7aa8" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M160 50 l-6 -28 m-30 -4 h62" stroke="#b49bff" stroke-width="12" stroke-linecap="round" fill="none"/></g>
      <text x="835" y="250" text-anchor="middle" fill="#fff" font-size="26" font-family="Do Hyeon,sans-serif">자전거</text></svg>`; }
};

/* ---------- 3D ---------- */
let V = null, Vfail = false, holder = null;
async function view3d(el, model, opt = {}) {
  el.innerHTML = '<div class="hint">불러오는 중…</div>';
  if (!V && !Vfail) { try { const m = await import('./cell3d.js'); holder = document.createElement('div'); holder.style.cssText = 'position:absolute;inset:0'; V = m.mount(holder, {}); } catch (e) { console.warn(e); Vfail = true; } }
  if (!el.isConnected) return;
  if (Vfail) { el.innerHTML = '<div class="fail">이 기기에서는 3D 모형을 띄울 수 없어요.<br>선생님 화면을 함께 봐 주세요.</div>'; return; }
  el.innerHTML = ''; el.append(holder);
  el.insertAdjacentHTML('beforeend', (opt.tag ? `<div class="tag3d">${opt.tag}</div>` : '') + '<div class="hint">끌어서 돌려 보세요</div>');
  try { V.show(model); } catch (e) { console.warn(e); }
  V.st.onPick = opt.onPick || null; V.st.sel = opt.sel || null; V.start();
}
function stop3d() { if (V) V.stop(); }

/* ---------- 화면: 첫 화면 ---------- */
function login() { setBg('home'); $('#top').hidden = true; $('#nav').hidden = true; stop3d();
  main.innerHTML = `<div class="hero"><p>${CFG.SCHOOL || ''} 1학년 과학 · 생물의 구성</p><h1>마이크로 탐사대</h1><p>세포 속으로 떠나는 세 번의 탐사</p></div>
  <section class="card"><h2>대원 등록</h2><div class="form"><input id="fc" inputmode="numeric" placeholder="반" maxlength="2" autocomplete="off" value="${S.cls}"><input id="fn" inputmode="numeric" placeholder="번호" maxlength="2" autocomplete="off" value="${S.num}"><input id="fm" placeholder="이름" maxlength="10" autocomplete="off" value="${S.name}"></div>
  <p style="margin-top:14px"><button class="btn" id="go" type="button">탐사 시작</button></p><p class="tiny">기록은 이 기기에만 저장됩니다(사진전에 올린 것은 함께 봐요). 같은 기기에서 이어서 할 수 있어요.</p></section>
  <section class="card"><button class="btn ghost" id="tch" type="button">함장님(선생님)으로 입장</button><span id="tbox" hidden> <input id="tpw" type="password" placeholder="비밀번호" autocomplete="new-password" style="border:3px solid var(--ink);border-radius:12px;padding:8px 12px;width:140px"> <button class="btn" id="tgo" type="button">확인</button></span></section>`;
  $('#go').onclick = () => { const n = $('#fm').value.trim(); if (!n) { toast('이름을 써 주세요'); return; } teacherOff(); S.name = n; S.cls = $('#fc').value.trim(); S.num = $('#fn').value.trim(); save(); home(); };
  $('#tch').onclick = () => { $('#tbox').hidden = false; $('#tpw').focus(); };
  /* 비밀번호는 사이트 파일에 두지 않고 Apps Script(스크립트 속성 TEACHER_PW)에 물어본다 */
  $('#tgo').onclick = async () => { const b = $('#tgo'), pw = $('#tpw').value; if (!pw) return; b.disabled = true; b.textContent = '확인 중…';
    let r = null;
    try { r = await (await fetch(CFG.GALLERY_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'teacher', pw }) })).json(); } catch (e) {}
    if (!b.isConnected) return;
    if (r && r.ok) { teacherOn(); home(); return; }
    b.disabled = false; b.textContent = '확인';
    toast(!r ? '연결하지 못했어요' : r.error === 'pw' ? '비밀번호가 달라요' : r.error); };
  $('#tpw').onkeydown = e => { if (e.key === 'Enter' && !$('#tgo').disabled) $('#tgo').click(); };
}

/* ---------- 화면: 탐사 지도 ---------- */
function home() { cur = null; $('#jumpBtn').hidden = true; if (S.teacher) teacherReset(); setBg('home'); stop3d(); $('#top').hidden = false; $('#nav').hidden = true; hud(); scrollTo(0, 0);
  const pct = Math.round(S.pts / MAX * 100);
  main.innerHTML = `<section class="card"><div class="idcard"><div class="ava">${S.teacher ? '함' : (S.name[0] || '대')}</div><div style="flex:1;min-width:200px"><div class="rank">${S.teacher ? '함장님 (모든 장 열림)' : rank()}</div>
    <div>${S.teacher ? '선생님 화면에서는 잠금 없이 넘길 수 있고 점수가 쌓이지 않습니다.' : `${S.cls ? S.cls + '반 ' : ''}${S.num ? S.num + '번 ' : ''}${S.name} · 에너지 셀 ${S.pts} / ${MAX}`}</div><div class="bar"><i style="width:${pct}%"></i></div></div></div></section>
  ${D.CHAPTERS.map((ch, i) => { const n = ch.cards.length, d = ch.cards.filter((c, j) => S.done[cid(ch, j)]).length; return `<button class="chap" data-i="${i}" type="button"><div class="no">${ch.no}</div><div><h3>${ch.title}</h3><p>${ch.sub} · ${d}/${n}장</p></div><div class="st ${S.stamps[ch.stamp] ? 'got' : ''}">${ch.stamp}<br>도장</div></button>`; }).join('')}
  <section class="card"><button class="btn ghost" id="rep" type="button">내 탐사 보고서</button> <button class="btn ghost" id="out" type="button">대원 바꾸기</button></section>`;
  main.querySelectorAll('.chap').forEach(b => b.onclick = () => open(+b.dataset.i));
  $('#rep').onclick = report; $('#out').onclick = () => { teacherOff(); login(); };
}
function report() { $('#jumpBtn').hidden = true; stop3d(); $('#nav').hidden = true; scrollTo(0, 0);
  const W = []; D.CHAPTERS.forEach(ch => ch.cards.forEach(c => { if (c.t === 'write') W.push([ch, c]); }));
  main.innerHTML = `<section class="card rep"><h2>마이크로 탐사 보고서</h2><p>${S.cls ? S.cls + '반 ' : ''}${S.num ? S.num + '번 ' : ''}<b>${S.name}</b> · ${rank()} · 에너지 셀 ${S.pts}/${MAX} · 도장 ${Object.keys(S.stamps).join(', ') || '없음'}</p>
  ${W.map(([ch, c]) => `<h3>${ch.no}장 · ${c.q}</h3>` + (c.fields || [{ key: c.key }]).map(f => `${f.label ? `<p style="margin:8px 0 4px"><b>${f.label}</b></p>` : ''}<div class="ans">${(S.ans[f.key] || '(아직 쓰지 않았어요)').replace(/</g, '&lt;')}</div>`).join('')).join('')}
  <p class="noprint" style="margin-top:16px"><button class="btn" type="button" onclick="print()">인쇄하기</button> <button class="btn ghost" id="bk" type="button">탐사 지도로</button></p></section>`;
  $('#bk').onclick = home; }

/* ---------- 화면: 카드 ---------- */
let cur = null; // {ci, i}
function open(ci) { const ch = D.CHAPTERS[ci]; if (S.teacher) { const t = fresh(); t.teacher = true; S = t; } let i = S.teacher ? 0 : Math.min(S.pos[ch.id] || 0, ch.cards.length - 1); cur = { ci, i }; $('#nav').hidden = false; show(); }
function navState() { if (!cur) return; const ch = D.CHAPTERS[cur.ci], id = cid(ch, cur.i), ok = S.teacher || S.preview || S.done[id], nx = $('#next');
  nx.disabled = !ok; nx.textContent = cur.i === ch.cards.length - 1 ? '탐사 지도로 ▶' : '다음 ▶'; nx.classList.toggle('ready', !!ok && !S.teacher);
  $('#prev').disabled = cur.i === 0; $('#prog').innerHTML = `<i style="width:${(cur.i + 1) / ch.cards.length * 100}%"></i>`; }
$('#next').onclick = () => { const ch = D.CHAPTERS[cur.ci]; if (cur.i < ch.cards.length - 1) { cur.i++; if (!S.teacher) { S.pos[ch.id] = Math.max(S.pos[ch.id] || 0, cur.i); save(); } show(); } else home(); };
$('#prev').onclick = () => { if (cur.i > 0) { cur.i--; show(); } };
$('#homeBtn').onclick = () => (S.name || S.teacher) ? home() : login();

/* ---------- 장면 이동 ---------- */
/* 함장님은 모든 장면, 대원은 이미 열린 장면으로만 간다 */
const opened = (ch, i) => S.teacher || S.preview || i === 0 || !!S.done[cid(ch, i)] || !!S.done[cid(ch, i - 1)] || i <= (S.pos[ch.id] || 0);
const plain = s => String(s || '').replace(/<[^>]*>/g, '');
function closeJump() { $('#jump').hidden = true; document.body.style.overflow = ''; }
function openJump() { if (!cur) return; const box = $('#jump');
  box.innerHTML = `<div class="jbox"><div class="jhead"><h2>장면 이동</h2><button class="pill" id="jx" type="button">닫기</button></div><div class="jbody">
    <div class="jtop"><button class="btn ghost" data-go="home" type="button">탐사 지도</button><button class="btn ghost" data-go="report" type="button">탐사 보고서</button><button class="btn ghost" data-go="login" type="button">첫 화면</button></div>
    ${S.teacher || S.preview ? '' : '<p class="tiny">자물쇠가 있는 장면은 앞 장면을 마치면 열려요.</p>'}
    ${[cur.ci].map(ci => { const ch = D.CHAPTERS[ci]; return `<h3>${ch.no}장 · ${ch.title}</h3><ol>${ch.cards.map((c, i) => { const ok = opened(ch, i), here = cur && cur.ci === ci && cur.i === i;
      return `<li><button type="button" class="jitem${here ? ' here' : ''}" data-ci="${ci}" data-i="${i}" ${ok ? '' : 'disabled'} ${here ? 'aria-current="page"' : ''}><i>${i + 1}</i><span>${ok ? plain(c.title || c.q) : '🔒 아직 열리지 않은 장면'}</span></button></li>`; }).join('')}</ol>`; }).join('')}
  </div></div>`;
  box.hidden = false; document.body.style.overflow = 'hidden';
  $('#jx').onclick = closeJump;
  box.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { closeJump(); const g = b.dataset.go;
    if (g === 'home') home(); else if (g === 'report') { cur = null; report(); } else { cur = null; teacherOff(); login(); } });
  box.querySelectorAll('.jitem').forEach(b => b.onclick = () => { closeJump(); go(+b.dataset.ci, +b.dataset.i); });
  const here = box.querySelector('.here'); if (here) here.scrollIntoView({ block: 'center' });
  (here || $('#jx')).focus({ preventScroll: true }); }
function go(ci, i) { const ch = D.CHAPTERS[ci]; cur = { ci, i }; $('#nav').hidden = false; if (!S.teacher) { S.pos[ch.id] = Math.max(S.pos[ch.id] || 0, i); save(); } show(); }
$('#jumpBtn').onclick = openJump;
/* 보던 자리에서 함장 화면 ↔ 학생 화면 */
$('#viewBtn').onclick = () => { const toStudent = !S.preview; if (toStudent) previewOn(); else teacherOn(); hud();
  if (cur) show(); else home(); toast(toStudent ? '학생 화면: 모든 장면이 열려 있어요' : '함장 화면으로 돌아왔어요'); };
$('#jump').onclick = e => { if (e.target.id === 'jump') closeJump(); };

addEventListener('keydown', e => { if (!$('#jump').hidden) { if (e.key === 'Escape') closeJump(); return; } if (!cur || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return; if (e.key === 'ArrowRight' && !$('#next').disabled) $('#next').click(); if (e.key === 'ArrowLeft') $('#prev').click(); });

const WHO = { lupe: ['루', ''], sig: ['신호', 'sig'], cap: ['안내', 'cap'] };
function show() { $('#jumpBtn').hidden = false; const ch = D.CHAPTERS[cur.ci], c = ch.cards[cur.i], id = cid(ch, cur.i); if (S.teacher) teacherReset(); stop3d(); clearInterval(timerId); setBg(c.bg || ch.bg); scrollTo(0, 0);
  const art = c.art ? `<div class="art">${ART[c.art]()}</div>` : '', kick = c.kicker ? `<div class="kicker">${c.kicker}</div><br>` : '';
  const three = c.three ? `<div class="view3d" id="v3"></div>` : '';
  const R = {
    story() { const w = WHO[c.who] || WHO.lupe; main.innerHTML = `<article class="card"><div class="who ${w[1]}"><i>${w[0]}</i>${c.name || ''}</div><h2>${c.title}</h2><div>${c.lines.map(l => l.startsWith('<div') ? l : `<p class="line">${l}</p>`).join('')}</div></article>`; finish(id); },
    info() { main.innerHTML = `<article class="card">${kick}<h2>${c.title}</h2>${art}${three}${c.html}${c.gallery ? '<div id="gallery"></div>' : ''}</article>`;
      if (c.three) view3d($('#v3'), c.three.model, { sel: c.three.sel });
      if (c.gallery) window.GALLERY.mount($('#gallery'), { url: CFG.GALLERY_URL, preview: !!S.preview, toast, user: { cls: S.teacher ? '' : S.cls, name: S.teacher ? '함장님' : S.name } });
      finish(id); },
    choice() { main.innerHTML = `<article class="card">${kick}${three}<div class="q">${c.q}</div><div class="opts">${c.opts.map((o, i) => `<button class="opt" data-i="${i}" type="button">${o}</button>`).join('')}</div><div id="fb"></div></article>`;
      if (c.three) view3d($('#v3'), c.three.model); let miss = 0; const done = () => { main.querySelectorAll('.opt').forEach((b, i) => { b.disabled = true; if (i === c.a) b.classList.add('ok'); }); $('#fb').innerHTML = `<div class="fb ok">${c.why}</div>`; };
      if (S.done[id]) done();
      main.querySelectorAll('.opt').forEach(b => b.onclick = () => { if (+b.dataset.i === c.a) { done(); award(id, miss ? 1 : PTS.choice); finish(id); } else { miss++; b.classList.add('no'); b.disabled = true; $('#fb').innerHTML = '<div class="fb no">다시 생각해 보자. 앞 장의 내용을 떠올려 봐!</div>'; } }); },
    predict() { main.innerHTML = `<article class="card"><div class="kicker">먼저 예측하기</div><br>${three}<div id="v3b"></div><div class="q">${c.q}</div><div class="opts">${c.opts.map((o, i) => `<button class="opt" data-i="${i}" type="button">${o}</button>`).join('')}</div><div id="fb"></div></article>`;
      if (c.three) view3d($('#v3'), c.three.model);
      const rev = (pick) => { main.querySelectorAll('.opt').forEach((b, i) => { b.disabled = true; if (i === pick) b.classList.add('pick'); }); $('#fb').innerHTML = `<div class="fb info">${c.reveal}</div>`;
        if (c.revealThree) { $('#v3b').innerHTML = '<div class="view3d" id="v3"></div>'; view3d($('#v3'), c.revealThree); } };
      if (S.done[id]) rev(S.ans[id]);
      main.querySelectorAll('.opt').forEach(b => b.onclick = () => { S.ans[id] = +b.dataset.i; rev(+b.dataset.i); award(id, PTS.predict); finish(id); }); },
    explore() { const found = new Set(S.done[id] ? c.parts : []);
      main.innerHTML = `<article class="card">${kick}<h2>${c.title}</h2><p>${c.intro}</p><div class="view3d" id="v3"></div><div class="finds">${c.parts.map(p => `<span class="find" data-p="${p}">${D.PARTS[p].n}</span>`).join('')}</div><div id="fb"><div class="fb info">모형에서 궁금한 곳을 눌러 보세요.</div></div></article>`;
      const paint = (sel) => main.querySelectorAll('.find').forEach(f => { f.classList.toggle('got', found.has(f.dataset.p)); f.classList.toggle('sel', f.dataset.p === sel); });
      const pick = p => { const info = D.PARTS[p]; if (!info) return; if (V) V.st.sel = p; if (c.parts.includes(p)) found.add(p); paint(p);
        $('#fb').innerHTML = `<div class="fb ok"><b>${info.n}</b> ${info.d}</div>`; if (c.parts.every(x => found.has(x))) { award(id, PTS.explore); finish(id); } };
      paint(); view3d($('#v3'), c.model, { onPick: pick }); },
    lab() { const key = 'lab' + id, st = S.tbl[key] || []; let k = Math.max(0, c.steps.findIndex((_, i) => !st[i])); if (k < 0 || st.every(Boolean) && st.length === c.steps.length) k = 0;
      main.innerHTML = `<article class="card">${kick}<h2>${c.title}</h2><div class="stepnav" id="sn"></div><div class="demo" id="dm"></div><div class="stepcap" id="cap"></div>
      <p><button class="btn" id="did" type="button"></button></p>
      <div class="timer" id="tm"><div class="num">${fmt(c.timer)}</div><button class="btn" id="ts" type="button">${c.timerLabel} 시작</button><button class="btn ghost" id="tr" type="button">처음으로</button></div>
      ${c.note ? `<div class="key">${c.note}</div>` : ''}${c.warn ? `<div class="warn">${c.warn}</div>` : ''}<p class="tiny">번호를 누르면 그 단계의 움직이는 그림을 다시 볼 수 있어요. 네 단계를 모두 마치면 다음으로 갈 수 있어요.</p></article>`;
      const paint = () => { const p = c.steps[k];
        $('#sn').innerHTML = c.steps.map((_, i) => `<button class="sn ${st[i] ? 'done' : ''} ${i === k ? 'cur' : ''}" data-i="${i}" type="button" aria-label="${i + 1}단계">${st[i] ? '✓' : i + 1}</button>`).join('');
        $('#sn').querySelectorAll('.sn').forEach(b => b.onclick = () => { k = +b.dataset.i; paint(); });
        $('#dm').innerHTML = window.DEMO ? window.DEMO(p.demo, p.opt) : ''; $('#cap').innerHTML = `<i>${k + 1}</i><span>${p.s}</span>`;
        $('#tm').hidden = !(p.opt && p.opt.min);
        $('#did').textContent = st[k] ? (k < c.steps.length - 1 ? '다음 단계 보기 ▶' : '모두 마쳤어요 ✓') : `${k + 1}단계 했어요 ✓`; };
      $('#did').onclick = () => { if (!st[k]) { st[k] = true; S.tbl[key] = st; save(); if (c.steps.every((_, i) => st[i])) { award(id, PTS.lab); finish(id); } }
        if (k < c.steps.length - 1) k++; paint(); };
      paint(); timer(c.timer); },
    table() { const key = 'tb' + id, st = S.tbl[key] || c.rows.map(() => c.cols.map(() => -1));
      main.innerHTML = `<article class="card">${kick}<h2>${c.title}</h2><p>${c.intro}</p><table class="cmp"><tr><th></th>${c.cols.map(x => `<th>${x}</th>`).join('')}</tr>${c.rows.map((r, i) => `<tr><th>${r}</th>${c.cols.map((_, j) => `<td><button type="button" data-i="${i}" data-j="${j}"></button></td>`).join('')}</tr>`).join('')}</table><p style="margin-top:12px"><button class="btn" id="ck" type="button">검사 받기</button></p><div id="fb"></div></article>`;
      const paint = () => main.querySelectorAll('td button').forEach(b => { const v = st[b.dataset.i][b.dataset.j]; b.textContent = v === 1 ? '있음' : v === 0 ? '없음' : '?'; b.className = v === 1 ? 'y' : v === 0 ? 'n' : ''; });
      paint(); let miss = 0; main.querySelectorAll('td button').forEach(b => b.onclick = () => { const i = b.dataset.i, j = b.dataset.j; st[i][j] = st[i][j] === 1 ? 0 : 1; S.tbl[key] = st; save(); paint(); });
      const okAll = () => c.rows.every((_, i) => c.cols.every((_, j) => st[i][j] === c.ans[i][j]));
      if (S.done[id]) $('#fb').innerHTML = `<div class="fb ok">${c.why}</div>`;
      $('#ck').onclick = () => { if (okAll()) { $('#fb').innerHTML = `<div class="fb ok">${c.why}</div>`; award(id, miss ? 2 : PTS.table); finish(id); } else { miss++; main.querySelectorAll('td button').forEach(b => { if (st[b.dataset.i][b.dataset.j] !== c.ans[b.dataset.i][b.dataset.j]) { b.classList.remove('bad'); void b.offsetWidth; b.classList.add('bad'); } }); $('#fb').innerHTML = '<div class="fb no">흔들린 칸을 다시 확인해 보세요.</div>'; } }; },
    order() { const chain = S.done[id] ? c.items.slice() : []; const r = rnd(cur.i * 7 + 3), pool = c.items.map((x, i) => [r(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
      main.innerHTML = `<article class="card">${kick}<h2>${c.title}</h2><p>작은 단계부터 차례로 눌러 주세요.</p><div class="chain" id="ch"></div><div class="pool" id="pl"></div><div id="fb"></div></article>`;
      let miss = 0; const paint = () => { $('#ch').innerHTML = chain.map((x, i) => (i ? '<span class="ar">→</span>' : '') + `<span class="it">${x}</span>`).join('') || '<span class="tiny" style="margin:0">여기에 차례로 놓입니다</span>';
        $('#pl').innerHTML = pool.filter(x => !chain.includes(x)).map(x => `<button type="button">${x}</button>`).join('');
        $('#pl').querySelectorAll('button').forEach(b => b.onclick = () => { if (b.textContent === c.items[chain.length]) { chain.push(b.textContent); paint(); if (chain.length === c.items.length) { $('#fb').innerHTML = `<div class="fb ok">${c.why}</div>`; award(id, miss ? 1 : PTS.order); finish(id); } } else { miss++; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); } }); };
      paint(); if (S.done[id]) $('#fb').innerHTML = `<div class="fb ok">${c.why}</div>`; },
    zoom() { let k = S.done[id] ? c.levels.length - 1 : 0;
      main.innerHTML = `<article class="card">${kick}<h2>${c.title}</h2><div class="lv" id="lv"></div><div class="view3d" id="v3"></div><div id="fb"></div><p style="margin-top:12px"><button class="btn ghost" id="zb" type="button">◀ 작게</button> <button class="btn" id="zn" type="button">루페호 더 커지기 ▶</button></p></article>`;
      const paint = () => { const L = c.levels[k]; $('#lv').innerHTML = c.levels.map((l, i) => `<span class="${i <= k ? 'on' : ''}">${i <= k ? l.name : '?'}</span>`).join('');
        $('#fb').innerHTML = `<div class="fb info"><b>${L.name}</b> (${L.ex}) ${L.def}</div>`; view3d($('#v3'), L.model, { tag: L.ex }); $('#zb').disabled = k === 0; $('#zn').disabled = k === c.levels.length - 1;
        if (k === c.levels.length - 1) { award(id, PTS.zoom); finish(id); } };
      $('#zn').onclick = () => { k++; paint(); }; $('#zb').onclick = () => { k--; paint(); }; paint(); },
    write() { const F = c.fields || [{ key: c.key, label: '', min: c.min, ph: c.ph }], val = k => (S.ans[k] || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
      const one = (f, i, n) => f.short ? `<div class="fld ${f.chain ? 'cf' : ''}"><label for="tx${i}"><i style="background:${f.color || 'var(--ink)'}">${f.chain ? '' : n}</i>${f.label}</label><input class="sh" id="tx${i}" maxlength="40" placeholder="${f.ph || ''}" value="${val(f.key)}">${f.pick ? `<div class="picks">${f.pick.map(x => `<button type="button" data-i="${i}">${x}</button>`).join('')}</div>` : ''}</div>`
        : `<div class="fld">${f.label ? `<label for="tx${i}"><i style="background:${f.color || 'var(--ink)'}">${n}</i>${f.label}</label>` : ''}<textarea id="tx${i}" placeholder="${f.ph || ''}">${val(f.key)}</textarea><div class="cnt" id="cnt${i}"></div></div>`;
      let body = '', k = 0, n = 0; while (k < F.length) { n++; if (F[k].chain) { const g = []; while (k < F.length && F[k].chain) { g.push(one(F[k], k, n)); k++; } body += `<div class="fld"><label><i style="background:var(--ink)">${n}</i>작은 것부터 짝짓기</label></div><div class="chainin">${g.join('<span class="car">→</span>')}</div>`; } else { body += one(F[k], k, n); k++; } }
      main.innerHTML = `<article class="card"><div class="kicker">탐사 기록</div><div class="q">${c.q}</div>${body}<p><button class="btn" id="sv" type="button">기록 저장</button></p><div id="fb"></div></article>`;
      F.forEach((f, i) => { if (f.short) return; const tx = $('#tx' + i), upd = () => $('#cnt' + i).textContent = `${tx.value.trim().length}자 (${f.min}자 이상)`; upd(); tx.oninput = upd; });
      main.querySelectorAll('.picks button').forEach(b => b.onclick = () => { const t = $('#tx' + b.dataset.i); t.value = b.textContent; t.focus(); });
      $('#sv').onclick = () => { const v = F.map((f, i) => $('#tx' + i).value.trim()), bad = F.findIndex((f, i) => v[i].length < f.min);
        if (bad >= 0) { $('#fb').innerHTML = `<div class="fb no">${F[bad].label ? '「' + F[bad].label + '」 칸을 ' : ''}${F[bad].short ? '채워 주세요.' : `조금만 더 자세히 써 보세요. ${F[bad].min}자 이상이 필요해요.`}</div>`; $('#tx' + bad).focus(); return; }
        F.forEach((f, i) => S.ans[f.key] = v[i]); save(); $('#fb').innerHTML = '<div class="fb ok">저장했어요. 탐사 지도의 "내 탐사 보고서"에 모입니다.</div>'; award(id, PTS.write); finish(id); }; },
    stamp() { const first = !S.stamps[c.stamp]; main.innerHTML = `<article class="card"><div class="who"><i>루</i>루페</div><h2>${c.title}</h2><div class="stampbox"><div class="stamp"><div><small>마이크로 탐사대</small>${c.stamp}</div></div></div>${c.lines.map(l => `<p class="line">${l}</p>`).join('')}</article>`;
      if (!S.teacher && first) { S.stamps[c.stamp] = 1; save(); hud(); } award(id, PTS.stamp); finish(id); }
  };
  (R[c.t] || R.info)(); navState();
}
/* 타이머 */
let timerId = 0; const fmt = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
function timer(total) { let left = total; const box = $('#tm'), num = box.querySelector('.num'), b = $('#ts'), label = b.textContent;
  const stop = () => { clearInterval(timerId); timerId = 0; b.textContent = label; };
  b.onclick = () => { if (timerId) { stop(); return; } if (left <= 0) left = total; box.classList.remove('end'); b.textContent = '잠깐 멈춤'; timerId = setInterval(() => { left--; num.textContent = fmt(Math.max(0, left)); if (left <= 0) { stop(); box.classList.add('end'); } }, 1000); };
  $('#tr').onclick = () => { stop(); left = total; num.textContent = fmt(left); box.classList.remove('end'); }; }

/* ---------- 시작 ---------- */
window.__app = { get S() { return S; }, D, open, home, show, get cur() { return cur; }, get V() { return V; } };
(() => { let t = null; try { t = sessionStorage.getItem(TKEY); } catch (e) {} if (t === 'preview') previewOn(); else if (t) teacherOn(); })();
(S.name || S.teacher) ? home() : login();
