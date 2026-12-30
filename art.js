// 그림: 친구 얼굴 셋, 손과 단소, 곡마다 다른 짝꿍. 전부 SVG 코드로 그린다
(function () {
  'use strict';
  const K = '#3a2b3f', st = (w = 4) => `stroke="${K}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
  const FUR = { tiger: '#ffb347', rabbit: '#ffffff', bear: '#cf9a6b' }, CUFF = { tiger: ['#3fb6a8', '#ffd84a'], rabbit: ['#ff8fa8', '#fff'], bear: ['#5b9bf0', '#ffd84a'] };
  const KIND = [['tiger', '호랑이'], ['rabbit', '토끼'], ['bear', '곰']];
  // mood: blow 살살 · hard 세게 · happy · hmm. 가운데가 (0,0), 반지름 60쯤
  function head(k, mood) {
    const F = FUR[k], hard = mood === 'hard', s = st(); let ear, mark = '';
    if (k === 'tiger') { ear = [-1, 1].map(d => `<circle cx="${d * 44}" cy="-44" r="19" fill="${F}" ${s}/><circle cx="${d * 44}" cy="-43" r="9" fill="#ff9aa8"/>`).join(''); mark = `<path d="M0 -57v17M-15 -55l3 13M15 -55l-3 13M-61 -8l14 3M-60 8l13 -1M61 -8l-14 3M60 8l-13 -1" fill="none" stroke="${K}" stroke-width="6" stroke-linecap="round"/>`; }
    if (k === 'rabbit') ear = [-1, 1].map(d => `<g transform="rotate(${d * 14} ${d * 26} -40)"><rect x="${d * 26 - 15}" y="-104" width="30" height="74" rx="15" fill="${F}" ${s}/><rect x="${d * 26 - 6}" y="-92" width="12" height="46" rx="6" fill="#ffb3c4"/></g>`).join('');
    if (k === 'bear') ear = [-1, 1].map(d => `<circle cx="${d * 42}" cy="-42" r="20" fill="${F}" ${s}/><circle cx="${d * 42}" cy="-42" r="10" fill="#f3d3b3"/>`).join('');
    const w = hard ? 72 : 63, face = `<path d="M0 -57C38 -57 ${w} -34 ${w} 4C${w} 40 34 56 0 56C-34 56 -${w} 40 -${w} 4C-${w} -34 -38 -57 0 -57Z" fill="${F}" ${s}/>`;
    const eye = mood === 'happy' ? `<path d="M-36 0q9 -13 18 0M18 0q9 -13 18 0" fill="none" ${st(5)}/>` : hard ? `<path d="M-37 -10l14 8l-14 8M37 -10l-14 8l14 8" fill="none" ${st(5)}/>` : [-1, 1].map(d => `<ellipse cx="${d * 27}" cy="-3" rx="7.5" ry="9.5" fill="${K}"/><circle cx="${d * 27 + 2.5}" cy="-7" r="3" fill="#fff"/>`).join('') + (mood === 'hmm' ? `<path d="M-38 -21l16 -5M20 -18h15" fill="none" ${st(4)}/>` : '');
    const ck = [-1, 1].map(d => `<ellipse cx="${d * (hard ? 50 : 43)}" cy="20" rx="${hard ? 17 : 11}" ry="${hard ? 15 : 8}" fill="#ff8f9c" opacity="${hard ? 0.95 : 0.7}"/>`).join('');
    const mz = k === 'rabbit' ? '' : `<ellipse cx="0" cy="27" rx="27" ry="19" fill="${k === 'tiger' ? '#fff' : '#f3d3b3'}"/>`;
    const nose = `<path d="M-7 13h14l-7 8z" fill="${k === 'rabbit' ? '#ff8fa8' : K}" stroke="${k === 'rabbit' ? '#ff8fa8' : K}" stroke-width="3" stroke-linejoin="round"/>`;
    const mouth = mood === 'happy' ? `<path d="M-14 27q14 22 28 0z" fill="#e2566b" ${s}/>` : `<ellipse cx="0" cy="34" rx="${hard ? 6 : 8}" ry="6" fill="#e2566b" ${st(3.5)}/>`;
    return ear + face + mark + mz + ck + eye + nose + mouth;
  }
  // 정면에서 본 연주 모습. 화면 왼쪽 = 내 왼손(거울 보듯). 뒤 구멍은 대에 가려 점선, 엄지는 대 뒤로 들어간다
  const Y = [262, 318, 376, 456, 536], NAME = ['엄지', '검지', '중지', '중지', '약지'];
  function hold(k, f, col, mood) {
    const cx = 170, F = FUR[k], s = st();
    // 손 하나 = 손등 + 손가락. 테두리를 먼저 다 긋고 속을 칠해야 한 덩어리로 보인다
    const fg = i => { const v = f[i], d = i > 2 ? -1 : 1; return { v, d, y: Y[i] - (v ? 0 : 11), root: i > 2 ? 278 : 62, tip: cx + d * (v === 1 ? 4 : v ? -19 : -50) }; };
    const line = (i, c, w) => { const q = fg(i); return `<path d="M${q.root} ${q.y}H${q.tip}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; };
    const nail = i => { const q = fg(i); return q.v ? `<ellipse cx="${q.tip + q.d * 5}" cy="${q.y}" rx="9" ry="10.5" fill="${col}" stroke="${K}" stroke-width="2.5"/>` : ''; };
    const back = (x, y0, y1, c, g) => `<rect x="${x - 26 - g}" y="${y0 - g}" width="${52 + 2 * g}" height="${y1 - y0 + 2 * g}" rx="${26 + g}" fill="${c}"/>`;
    const hand = (ids, x, y0, y1) => back(x, y0, y1, K, 4) + ids.map(i => line(i, K, 41)).join('') + back(x, y0, y1, F, 0) + ids.map(i => line(i, F, 33) + nail(i)).join('');
    const lab = i => { const R = i > 2, d = R ? -1 : 1, v = f[i]; return `<text x="${cx - d * (v ? 56 : 72)}" y="${Y[i] - (v ? 0 : 11) + 7}" text-anchor="middle" font-size="21" fill="${K}" opacity="${v ? 1 : 0.62}">${NAME[i]}</text>`; };
    const cuff = (x, y0, y1, d) => `<rect x="${d > 0 ? x - 62 : x + 18}" y="${y0 + 14}" width="44" height="${y1 - y0 - 28}" rx="12" fill="${CUFF[k][0]}" ${s}/><rect x="${d > 0 ? x - 34 : x + 18}" y="${y0 + 16}" width="16" height="${y1 - y0 - 32}" fill="${CUFF[k][1]}"/>`;
    const hole = (y, b) => b ? `<circle cx="${cx}" cy="${y}" r="11" fill="${f[0] ? col : 'none'}" stroke="${K}" stroke-width="3" stroke-dasharray="${f[0] ? '' : '5 4'}"/>` : `<circle cx="${cx}" cy="${y}" r="11" fill="${K}"/>`;
    const puff = mood === 'hard' ? `<path d="M226 126q22 -5 36 7M224 143q18 2 28 14" fill="none" stroke="#4aa8e8" stroke-width="5" stroke-linecap="round"/><path d="M114 126q-22 -5 -36 7M116 143q-18 2 -28 14" fill="none" stroke="#4aa8e8" stroke-width="5" stroke-linecap="round"/>` : '';
    const tip = NAME.map((n, i) => (i > 2 ? '오른손 ' : '왼손 ') + n + (f[i] === 1 ? ' 막기' : f[i] ? ' 반만 막기' : ' 떼기')).join(', ');
    return `<svg viewBox="8 0 324 652" role="img" aria-label="${tip}"><g class="hd" transform="translate(170 ${k === 'rabbit' ? 104 : 84}) scale(${k === 'rabbit' ? 0.86 : 1})">${head(k, mood)}</g>${puff}`
      + cuff(62, 232, 410, 1) + cuff(278, 422, 572, -1) + line(0, K, 41) + line(0, F, 33)
      + `<rect x="143" y="126" width="54" height="518" rx="12" fill="#f8d983" ${s}/><path d="M154 128v8a16 14 0 0 0 32 0v-8z" fill="${K}"/><path d="M185 160v470" stroke="#fff3c6" stroke-width="6" stroke-linecap="round"/>` + [206, 416, 496, 592].map(y => `<path d="M145 ${y}q25 6 50 0" fill="none" stroke="#cf9f3e" stroke-width="4"/>`).join('')
      + hole(Y[0], 1) + [1, 2, 3, 4].map(i => hole(Y[i])).join('') + hand([1, 2], 58, 240, 402) + line(0, F, 33).replace(/H[\d.]+/, 'H96') + hand([3, 4], 282, 430, 562) + [0, 1, 2, 3, 4].map(lab).join('')
      + `<text x="206" y="${Y[0] + 7}" font-size="19" fill="${K}">뒤 구멍</text>${f[2] === 0.5 ? `<text x="206" y="${Y[2] + 7}" font-size="19" fill="${K}">반만</text>` : ''}<text x="66" y="230" text-anchor="middle" font-size="20" fill="${K}">왼손</text><text x="274" y="416" text-anchor="middle" font-size="20" fill="${K}">오른손</text></svg>`;
  }
  // 곡 짝꿍 (100×100)
  const s = st(4), eye = (x, y, r = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${K}"/>`, smile = (x, y, w = 6) => `<path d="M${x - w} ${y}q${w} ${w} ${w * 2} 0" fill="none" ${st(3)}/>`, blush = (a, b, y) => `<circle cx="${a}" cy="${y}" r="5" fill="#ff8f9c" opacity=".75"/><circle cx="${b}" cy="${y}" r="5" fill="#ff8f9c" opacity=".75"/>`;
  const face = (x, y, g = 11) => eye(x - g, y) + eye(x + g, y) + smile(x, y + 5) + blush(x - g - 8, x + g + 8, y + 8);
  const star = (cx, cy, R, r) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; return (cx + q * Math.cos(a)).toFixed(1) + ' ' + (cy + q * Math.sin(a)).toFixed(1); }).join('L');
  const ICON = {
    tae: `<path d="M24 72a18 18 0 0 1 0 -36a24 24 0 0 1 45 -4a20 20 0 0 1 8 40z" fill="#fff" ${s}/>${face(49, 50)}`,
    hwang: `<path d="M50 10C62 32 78 46 78 64a28 28 0 0 1 -56 0C22 46 38 32 50 10Z" fill="#7cc8ff" ${s}/>${face(50, 60)}`,
    mu: `<path d="M50 58V36" fill="none" ${st(6)}/><path d="M50 38C48 18 32 12 16 16C18 34 32 42 50 38Z" fill="#7ed67f" ${s}/><path d="M50 38C52 18 68 12 84 16C82 34 68 42 50 38Z" fill="#a4e58c" ${s}/><path d="M22 88a28 32 0 0 1 56 0z" fill="#d69a62" ${s}/>${face(50, 74, 9)}`,
five: `<path d="M5 78a45 45 0 0 1 90 0z" fill="#ff8a7a" ${s}/>` + [['#ffc04d', 35], ['#86d98a', 27], ['#7cc0ff', 19]].map(([c, r]) => `<path d="M${50 - r} 76a${r} ${r} 0 0 1 ${2 * r} 0z" fill="${c}"/>`).join('') + `<path d="M22 88a12 12 0 0 1 -4 -23a17 17 0 0 1 32 -3a17 17 0 0 1 32 3a12 12 0 0 1 -4 23z" fill="#fff" ${s}/>${face(50, 71, 9)}`,
    high: `<path d="M50 8C70 26 72 50 66 72H34C28 50 30 26 50 8Z" fill="#fff" ${s}/><path d="M50 8C59 16 64 25 66 34H34C36 25 41 16 50 8Z" fill="#ff7f7f" ${s}/><path d="M33 52L18 74l17 -2M67 52l15 22l-17 -2" fill="#ffc04d" ${s}/><path d="M40 74q10 26 20 0z" fill="#ffa53d" ${s}/>${eye(42, 48)}${eye(58, 48)}${smile(50, 54)}`,
    air: `<path d="M42 40L30 14h12l24 26z" fill="#ffd84a" ${s}/><path d="M12 28l8 0l12 14h40q18 2 18 14q0 12 -20 12H34Q16 66 12 28Z" fill="#ff8a7a" ${s}/><path d="M42 58L24 84h14l28 -26z" fill="#ffd84a" ${s}/>${eye(72, 52)}${eye(82, 52, 3)}<path d="M72 60q5 4 10 0" fill="none" ${st(3)}/>`,
    saeya: `<path d="M20 58L4 46l4 22z" fill="#3d86d8" ${s}/><path d="M16 58C16 34 34 22 54 22C74 22 86 36 86 52C86 72 70 82 50 82C30 82 16 74 16 58Z" fill="#62b2f7" ${s}/><path d="M34 54q18 -8 22 8q-12 14 -26 4z" fill="#3d86d8" ${s}/><path d="M85 46l13 6l-13 7z" fill="#ffc04d" ${s}/>${eye(70, 44, 5)}<circle cx="62" cy="56" r="5" fill="#ff8f9c"/><path d="M42 82v10M56 82v10" ${s}/>`,
    arirang: `<path d="M42 86L66 44q5 -6 10 0L98 86Z" fill="#5fb878" ${s}/><path d="M4 86L36 26q6 -8 12 0L82 86Z" fill="#86d08a" ${s}/><path d="M30 38q12 9 23 -3L48 26q-6 -8 -12 0z" fill="#fff" ${s}/>${face(42, 60, 9)}`,
    doraji: `<path d="M50 62V94M50 82q-16 -2 -18 -12q14 0 18 12" fill="#7ed67f" ${st(5)}/><path d="${'M' + star(50, 42, 38, 20)}Z" fill="#a78bf0" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="42" r="16" fill="#fff"/>${eye(44, 40, 3)}${eye(56, 40, 3)}${smile(50, 45, 4)}`,
    gang: `<circle cx="50" cy="50" r="40" fill="#ffe27a" ${s}/><circle cx="28" cy="34" r="6" fill="#f3c94e"/><circle cx="68" cy="26" r="5" fill="#f3c94e"/><circle cx="72" cy="74" r="7" fill="#f3c94e"/>${face(50, 50, 14)}`,
    nabi: `<path d="M50 50C36 10 6 14 10 38C12 54 32 58 50 50C30 56 20 80 36 84C48 86 50 66 50 50Z" fill="#ffc04d" ${s}/><path d="M50 50C64 10 94 14 90 38C88 54 68 58 50 50C70 56 80 80 64 84C52 86 50 66 50 50Z" fill="#ffd97a" ${s}/><path d="M46 28Q42 14 34 12M54 28Q58 14 66 12" fill="none" ${s}/><rect x="43" y="26" width="14" height="52" rx="7" fill="#8a6bd1" ${s}/>${eye(47, 35, 2.2)}${eye(53, 35, 2.2)}`,
    star: `<path d="${'M' + star(50, 53, 45, 25)}Z" fill="#ffd84a" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>${face(50, 50, 10)}`,
    miryang: `<g ${st(6)}><path d="M50 4v10M50 86v10M4 50h10M86 50h10M17 17l8 8M75 75l8 8M83 17l-8 8M25 75l-8 8"/></g><circle cx="50" cy="50" r="29" fill="#ff9b57" ${s}/>${face(50, 48, 10)}`,
    neoyeong: `<path d="M50 26C46 12 60 6 72 10C70 22 60 27 50 26Z" fill="#6cc56f" ${s}/><ellipse cx="50" cy="58" rx="38" ry="33" fill="#ffa53d" ${s}/>${face(50, 56, 13)}`,
    jindo: `<path d="M20 44L18 12L42 26ZM80 44L82 12L58 26Z" fill="#f2c188" ${s}/><path d="M50 22C74 22 84 38 84 56C84 76 68 88 50 88C32 88 16 76 16 56C16 38 26 22 50 22Z" fill="#fff" ${s}/><path d="M18 46C22 30 36 23 50 22C46 34 36 48 18 46Z" fill="#f2c188"/>${eye(36, 52, 5)}${eye(64, 52, 5)}<ellipse cx="50" cy="63" rx="7" ry="5" fill="${K}"/><path d="M40 71q5 6 10 0q5 6 10 0" fill="none" ${st(3.5)}/>${blush(26, 74, 66)}`,
  };
  // 곡 배경: 하늘, 언덕 둘
  const SKY = { gang: ['#4b5aa8', '#6f7fd0', '#8b98e0', 1], star: ['#4b5aa8', '#6f7fd0', '#8b98e0', 1], high: ['#8fc4ff', '#ffd1a3', '#ffb98a'], doraji: ['#d9ccff', '#a5dc9a', '#7ecb86'], neoyeong: ['#8fe0ee', '#ffe2a0', '#7ecb86'], miryang: ['#ffd9b0', '#b7dd8c', '#8fcb78'], arirang: ['#bfe8ff', '#a5dc9a', '#7ecb86'], jindo: ['#a9e4f5', '#ffe2a0', '#8fd08a'] };
  function scene(id) {
    const [a, b, c, night] = SKY[id] || ['#aee4ff', '#b5e6a0', '#8ed48a'], cl = (x, y, z) => `<path transform="translate(${x} ${y}) scale(${z})" d="M12 30a12 12 0 0 1 0 -24a18 18 0 0 1 34 -2a14 14 0 0 1 4 26z" fill="#fff" opacity=".9"/>`;
    const top = id === 'home' ? '' : night ? [[60, 30], [170, 60], [300, 24], [430, 52], [560, 22], [700, 58], [820, 26], [930, 50]].map(([x, y]) => `<path transform="translate(${x} ${y}) scale(.22)" d="${'M' + star(0, 0, 45, 22)}Z" fill="#ffe27a"/>`).join('') : cl(90, 22, 1.2) + cl(380, 12, 0.9) + cl(640, 30, 1.3) + cl(860, 14, 0.8);
    return `<svg viewBox="0 0 1000 170" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="1000" height="170" fill="${a}"/>${top}<path d="M0 120Q130 70 280 112T560 100T820 108T1000 92V170H0Z" fill="${b}"/><path d="M0 146Q250 126 500 144T1000 138V170H0Z" fill="${c}"/></svg>`;
  }
  const flag = `<svg viewBox="0 0 60 90" aria-hidden="true"><path d="M14 86V8" ${st(6)}/><path d="M16 10h38l-10 13l10 13H16z" fill="#ff7f7f" ${s}/></svg>`;
  const sticker = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${'M' + star(50, 53, 46, 27)}Z" fill="#ffd84a" stroke="#fff" stroke-width="10" stroke-linejoin="round"/><path d="${'M' + star(50, 53, 42, 25)}Z" fill="#ffd84a" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>${face(50, 50, 9)}</svg>`;
  window.ART = { KIND, head: (k, m) => `<svg viewBox="-84 -112 168 176" aria-hidden="true">${head(k, m)}</svg>`, hold, icon: id => `<svg viewBox="0 0 100 100" aria-hidden="true">${ICON[id]}</svg>`, scene, flag, sticker, sky: id => (SKY[id] || ['#aee4ff'])[0] };
})();
