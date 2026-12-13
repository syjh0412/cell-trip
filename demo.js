// 프레파라트 만들기 — 단계별 움직이는 그림 (SVG + CSS 애니메이션)
(function () {
  const DEFS = `<defs>
    <linearGradient id="dBench" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2740"/><stop offset=".55" stop-color="#27344f"/><stop offset=".56" stop-color="#3a4a66"/><stop offset="1" stop-color="#2b3852"/></linearGradient>
    <linearGradient id="dGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eaf6ff" stop-opacity=".55"/><stop offset=".5" stop-color="#cfe8f7" stop-opacity=".28"/><stop offset="1" stop-color="#eaf6ff" stop-opacity=".45"/></linearGradient>
    <linearGradient id="dCover" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".75"/><stop offset="1" stop-color="#d8efff" stop-opacity=".45"/></linearGradient>
    <radialGradient id="dBlue" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#6aa5ff"/><stop offset="1" stop-color="#1b4fc4"/></radialGradient>
    <linearGradient id="dMetal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f4f8"/><stop offset="1" stop-color="#8d98a8"/></linearGradient>
    <linearGradient id="dPaper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffdf5"/><stop offset="1" stop-color="#e9e2cf"/></linearGradient>
    <radialGradient id="dCotton" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfd6e2"/></radialGradient>
    <linearGradient id="dBody" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e9edf3"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#b9c2cf"/></linearGradient>
    <linearGradient id="dLeaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7ed06a"/><stop offset="1" stop-color="#2f8f3a"/></linearGradient>
    <filter id="dSoft"><feGaussianBlur stdDeviation="5"/></filter>
    <filter id="dBlur"><feGaussianBlur stdDeviation="7"/></filter>
    <clipPath id="dScr"><rect x="452" y="52" width="296" height="216" rx="14"/></clipPath>
  </defs>`;
  const wrap = (T, inner, k = '') => `<svg class="dm ${k}" viewBox="0 0 800 360" style="--T:${T}s" role="img">${DEFS}<rect width="800" height="360" fill="url(#dBench)"/>${inner}</svg>`;
  const slide = () => `<ellipse cx="425" cy="276" rx="250" ry="16" fill="#000" opacity=".28" filter="url(#dSoft)"/>
    <path d="M190 262L590 262L650 222L250 222Z" fill="url(#dGlass)" stroke="#e6f5ff" stroke-width="2"/>
    <path d="M190 262L590 262L590 269L190 269Z" fill="#bfe0f5" opacity=".75"/><path d="M590 262L650 222L650 229L590 269Z" fill="#8fbcd8" opacity=".75"/>
    <path d="M214 256L420 256" stroke="#fff" stroke-width="3" opacity=".4" stroke-linecap="round"/>`;
  const label = (cls, t, x = 400, y = 44) => `<g class="a ${cls}"><rect x="${x - t.length * 12.5 - 18}" y="${y - 27}" width="${t.length * 25 + 36}" height="38" rx="19" fill="#ffd43b"/><text class="dl" x="${x}" y="${y}" text-anchor="middle" fill="#1b1f3b">${t}</text></g>`;
  const tweezers = () => `<g><path d="M0 0L150 -92L156 -82Z" fill="url(#dMetal)" stroke="#5d6878" stroke-width="1.5"/><path d="M0 0L158 -72L160 -84Z" fill="url(#dMetal)" stroke="#5d6878" stroke-width="1.5"/></g>`;
  const pipette = () => `<g><path d="M413 40L427 40L424 112L420 126L416 112Z" fill="#eaf6ff" fill-opacity=".5" stroke="#e6f5ff" stroke-width="2"/><path d="M415.5 70L424.5 70L423 110L420 122L417 110Z" fill="#2a5fd0"/>
    <ellipse class="a p-bulb" cx="420" cy="20" rx="19" ry="27" fill="#8a2f3a"/><rect x="410" y="36" width="20" height="9" rx="3" fill="#5c1f27"/></g>`;
  const bottle = (x) => `<g transform="translate(${x} 150)"><rect x="-34" y="20" width="68" height="92" rx="12" fill="#6b3d1f"/><rect x="-34" y="20" width="68" height="92" rx="12" fill="#fff" opacity=".08"/><rect x="-16" y="0" width="32" height="24" rx="5" fill="#3d2311"/><rect x="-27" y="50" width="54" height="40" rx="4" fill="#f4efe2"/><text x="0" y="68" text-anchor="middle" font-size="13" font-weight="700" fill="#1b1f3b" font-family="Noto Sans KR,sans-serif">메틸렌</text><text x="0" y="84" text-anchor="middle" font-size="13" font-weight="700" fill="#1b1f3b" font-family="Noto Sans KR,sans-serif">블루</text></g>`;
  const clock = (cls, min) => `<g class="a ${cls}"><circle cx="680" cy="110" r="46" fill="#fff" stroke="#1b1f3b" stroke-width="5"/><path class="a p-hand" d="M680 110V76" stroke="#c2185b" stroke-width="6" stroke-linecap="round"/><circle cx="680" cy="110" r="5" fill="#1b1f3b"/><text class="dl" x="680" y="190" text-anchor="middle">${min}분 기다리기</text></g>`;
  const leafShape = (x, y, r, extra = '') => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-30 0C-16 -11 16 -11 30 0C16 11 -16 11 -30 0Z" fill="url(#dLeaf)" stroke="#256b2c" stroke-width="1.5"/><path d="M-26 0H26" stroke="#bfe9a8" stroke-width="1.5"/>${extra}</g>`;
  const smear = () => `<g><ellipse cx="420" cy="242" rx="34" ry="11" fill="#fff" opacity=".35"/>${[[-18, -3], [-6, 3], [8, -4], [16, 4], [0, -1], [-12, 5], [22, -1]].map(p => `<circle cx="${420 + p[0]}" cy="${242 + p[1]}" r="2.2" fill="#fff" opacity=".8"/>`).join('')}</g>`;

  /* 화면 속 세포 */
  function cellsView(plant) {
    let h = `<rect x="340" y="-20" width="520" height="380" fill="${plant ? '#e7f5df' : '#eef4fb'}"/>`;
    if (plant) { for (let r = -1; r < 7; r++) for (let c = -2; c < 7; c++) { const x = 440 + c * 72 + (r % 2 ? 36 : 0), y = 44 + r * 50; h += `<rect x="${x}" y="${y}" width="68" height="46" rx="5" fill="#d3efc4" stroke="#3f8f3a" stroke-width="4"/><circle cx="${x + 20}" cy="${y + 24}" r="7" fill="#2a5fd0"/>${[[40, 12], [54, 24], [40, 34], [30, 12]].map(p => `<ellipse cx="${x + p[0]}" cy="${y + p[1]}" rx="6" ry="4" fill="#2f9a33"/>`).join('')}`; } }
    else { let k = 0; for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) { k++; const j = (n) => (Math.sin(k * 12.9898 + n * 78.233) * 43758.5453) % 1, rr = 34 + Math.abs(j(1)) * 14, cx = 370 + c * 92 + (r % 2 ? 46 : 0) + j(2) * 16, cy = 20 + r * 80 + j(3) * 14;
        h += `<path d="M${cx - rr} ${cy}C${cx - rr} ${cy - rr * .8} ${cx - rr * .2} ${cy - rr * .9} ${cx + rr * .4} ${cy - rr * .7}C${cx + rr} ${cy - rr * .4} ${cx + rr * 1.1} ${cy + rr * .5} ${cx + rr * .3} ${cy + rr * .8}C${cx - rr * .5} ${cy + rr} ${cx - rr} ${cy + rr * .6} ${cx - rr} ${cy}Z" fill="#cfe0f7" stroke="#7fa3d6" stroke-width="2.5" opacity=".92"/><circle cx="${cx + 4}" cy="${cy + 2}" r="${rr * .19}" fill="#1f4fc0"/>`; } }
    return h;
  }

  const SC = {
    /* A1 면봉 */
    swab() { return wrap(9, `
      <g><rect x="52" y="74" width="190" height="130" rx="40" fill="#f3a7a0"/><rect x="52" y="74" width="190" height="130" rx="40" fill="#fff" opacity=".12"/><text class="dl" x="147" y="232" text-anchor="middle">입 안쪽 볼</text></g>
      ${slide()}<g class="a k-smear">${smear()}</g>
      <g class="a k-swab"><path d="M4 -4L128 -150" stroke="#f7f3e8" stroke-width="9" stroke-linecap="round"/><ellipse cx="0" cy="0" rx="13" ry="19" fill="url(#dCotton)" transform="rotate(40)"/></g>
      ${label('k-l1', '입 안쪽을 가볍게 문지르기')}${label('k-l2', '받침 유리에 톡톡, 1분 말리기')}`, 'dm-swab'); },
    /* A2 염색액 한 방울 */
    drop(o) { return wrap(8, `${bottle(120)}${slide()}${o.plant ? leafShape(420, 242, -8) : smear()}
      <ellipse class="a k-pud" cx="420" cy="242" rx="50" ry="17" fill="url(#dBlue)" opacity=".8"/>
      <circle class="a k-drop" cx="420" cy="132" r="9" fill="url(#dBlue)"/>
      <g class="a k-pip">${pipette()}</g>
      ${label('k-l1', '스포이트 끝이 닿지 않게')}${label('k-l2', '딱 한 방울')}${clock('k-clock', o.min)}`, 'dm-drop'); },
    /* A3·B3 덮개 유리 + 거름종이 */
    cover(o) { return wrap(12, `${slide()}${o.plant ? leafShape(420, 244, -8) : ''}
      <ellipse class="a k-cpud" cx="430" cy="246" rx="52" ry="12" fill="${o.plant ? '#bfe3ff' : 'url(#dBlue)'}" opacity="${o.plant ? .6 : .7}"/>
      <g class="a k-cglass"><path d="M362 256L470 256L500 236L392 236Z" fill="url(#dCover)" stroke="#fff" stroke-width="2.5"/><path d="M372 251L440 251" stroke="#fff" stroke-width="2.5" opacity=".8" stroke-linecap="round"/>
        <g class="a k-ctwz" transform="translate(486 246)">${tweezers()}</g></g>
      <g class="a k-carc"><path d="M452 256A90 90 0 0 0 434 202" fill="none" stroke="#ffd43b" stroke-width="4" stroke-dasharray="7 6"/><path d="M362 256H470" stroke="#ffd43b" stroke-width="3" stroke-dasharray="7 6"/></g>
      <g class="a k-paper"><path d="M312 270L528 270L572 222L356 222Z" fill="url(#dPaper)" stroke="#cfc6ad" stroke-width="2"/>
        <g class="a k-stain"><ellipse cx="400" cy="246" rx="34" ry="9" fill="${o.plant ? '#9fd0f5' : '#2a5fd0'}" opacity=".55"/><ellipse cx="478" cy="240" rx="26" ry="7" fill="${o.plant ? '#9fd0f5' : '#2a5fd0'}" opacity=".45"/></g></g>
      <g class="a k-finger"><rect x="412" y="92" width="52" height="150" rx="26" fill="#7db7ea"/><rect x="420" y="100" width="12" height="120" rx="6" fill="#fff" opacity=".3"/></g>
      ${label('k-l1', '한쪽 끝부터 대고 비스듬히, 천천히')}${label('k-l2', o.plant ? '거름종이로 지그시 눌러 물기 빼기' : '거름종이로 지그시 눌러 남는 염색액 빼기')}
      <text class="dl a k-l1" x="640" y="320" text-anchor="middle" style="font-size:20px" fill="#cfe6ff">공기 방울이 덜 생겨요</text>
      <text class="dl a k-l2" x="640" y="320" text-anchor="middle" style="font-size:20px" fill="#cfe6ff">문지르지 말고 누르기만</text>`, 'dm-cover'); },
    /* A4·B4 현미경 */
    scope(o) { return wrap(12, `
      <ellipse cx="210" cy="322" rx="170" ry="14" fill="#000" opacity=".3" filter="url(#dSoft)"/>
      <rect x="90" y="292" width="250" height="30" rx="12" fill="url(#dBody)" stroke="#6b7686" stroke-width="2"/>
      <path d="M290 292V150C290 110 262 96 232 96H150V132H226C244 132 252 140 252 156V292Z" fill="url(#dBody)" stroke="#6b7686" stroke-width="2"/>
      <rect x="96" y="56" width="124" height="84" rx="10" fill="#1b1f3b" stroke="#6b7686" stroke-width="3"/><rect x="104" y="64" width="108" height="68" rx="5" fill="${o.plant ? '#cfeebd' : '#dbe8fa'}"/>
      <rect x="150" y="140" width="52" height="26" rx="6" fill="#4a5362"/>
      <rect class="a k-obj1" x="166" y="166" width="20" height="26" rx="3" fill="#c7a23a" stroke="#6b5a1f" stroke-width="2"/>
      <rect class="a k-obj2" x="164" y="166" width="24" height="44" rx="3" fill="#c7a23a" stroke="#6b5a1f" stroke-width="2"/>
      <rect x="100" y="222" width="170" height="14" rx="4" fill="#3a4250"/><rect x="170" y="236" width="14" height="56" fill="#3a4250"/>
      <g class="a k-sslide"><rect x="126" y="215" width="100" height="7" rx="2" fill="#eaf6ff" stroke="#fff" stroke-width="1"/><rect x="166" y="213" width="20" height="4" fill="${o.plant ? '#4fae4a' : '#2a5fd0'}"/></g>
      <g class="a k-knob"><circle cx="308" cy="232" r="22" fill="#4a5362" stroke="#262c36" stroke-width="3"/><path d="M308 214V232" stroke="#ffd43b" stroke-width="5" stroke-linecap="round"/></g>
      <path d="M220 98L452 60M220 132L452 262" stroke="#ffd43b" stroke-width="2" stroke-dasharray="6 6" opacity=".7"/>
      <g clip-path="url(#dScr)"><g class="a k-zoom"><g class="a k-sharp">${cellsView(o.plant)}</g><g class="a k-blurry" filter="url(#dBlur)">${cellsView(o.plant)}</g></g><rect class="a k-flash" x="452" y="52" width="296" height="216" fill="#fff"/></g>
      <rect x="452" y="52" width="296" height="216" rx="14" fill="none" stroke="#1b1f3b" stroke-width="8"/><rect x="452" y="52" width="296" height="216" rx="14" fill="none" stroke="#6b7686" stroke-width="2"/>
      <text class="dl" x="600" y="300" text-anchor="middle" style="font-size:20px" fill="#cfe6ff">현미경 화면</text>
      ${label('k-l1', '가장 낮은 배율에서 초점 맞춰 찾기', 400, 36)}${label('k-l2', '가운데로 옮기고 배율 올리기', 400, 36)}
      <g class="a k-snap"><rect x="556" y="306" width="88" height="38" rx="19" fill="#c2185b"/><text class="dl" x="600" y="333" text-anchor="middle">찰칵!</text></g>`, 'dm-scope'); },
    /* B1 잎 떼기 + 염색 */
    leaf(o) { const L = []; for (let i = 0; i < 6; i++) { const t = i / 5, x = 80 + t * 130, y = 300 - t * 150; [-1, 1].forEach(s => L.push(leafShape(x + s * 22, y - s * 14 - 6, s > 0 ? 20 : -75))); }
      return wrap(11, `<path d="M70 312L222 136" stroke="#3f8f3a" stroke-width="7" stroke-linecap="round"/>${L.join('')}
      <text class="dl" x="120" y="346" text-anchor="middle" style="font-size:20px" fill="#cfe6ff">검정말</text>
      ${slide()}<g class="a k-lpick">${leafShape(222, 150, 20)}</g>
      <ellipse class="a k-lpud" cx="420" cy="242" rx="50" ry="17" fill="url(#dBlue)" opacity=".75"/>
      <circle class="a k-ldrop" cx="420" cy="132" r="9" fill="url(#dBlue)"/>
      <g class="a k-ltwz">${tweezers()}</g><g class="a k-lpip">${pipette()}</g>
      ${label('k-ll1', '핀셋으로 잎 1개만 떼기')}${label('k-ll2', '염색액 한 방울')}${clock('k-lclock', o.min)}`); },
    /* B2 물에 흔들어 씻기 */
    rinse() { return wrap(8, `
      <ellipse cx="400" cy="262" rx="250" ry="24" fill="#000" opacity=".3" filter="url(#dSoft)"/>
      <ellipse cx="400" cy="236" rx="240" ry="74" fill="#cfe9ff" fill-opacity=".18" stroke="#e6f5ff" stroke-width="4"/>
      <ellipse cx="400" cy="240" rx="222" ry="62" fill="#8fcbff" opacity=".35"/>
      ${[[340, 240], [430, 252], [470, 232]].map((p, i) => `<ellipse class="a k-wisp fb" style="animation-delay:calc(var(--T) * ${i * .08})" cx="${p[0]}" cy="${p[1]}" rx="46" ry="14" fill="#2a5fd0"/>`).join('')}
      <g class="a k-swish"><g transform="translate(400 240)">${leafShape(0, 0, -6, '<path class="a k-lblue" d="M-30 0C-16 -11 16 -11 30 0C16 11 -16 11 -30 0Z" fill="#1f4fc0"/>')}<g transform="translate(24 -2)">${tweezers()}</g></g></g>
      <path d="M176 248A240 74 0 0 0 624 248" fill="none" stroke="#e6f5ff" stroke-width="4" opacity=".9"/>
      ${label('k-l0', '물에 넣고 살살 흔들기')}
      <text class="dl" x="400" y="340" text-anchor="middle" style="font-size:20px" fill="#cfe6ff">남는 염색액이 물에 풀려 나가요</text>`); }
  };
  window.DEMO = function (name, opt) { return SC[name] ? SC[name](opt || {}) : ''; };
})();
