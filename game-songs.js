// 떨어지는 단소에만 쓰는 곡. 전래 가락이거나 작곡자 사후 70년이 지난 가락만, 노랫말 없이 싣는다.
// d r m f s l = 도레미파솔라. 단소에서 불 수 있게 «중»이나 «무»를 도로 잡았다. D = 높은 도
(function () {
  'use strict';
  const LOW = { d: 68, r: 70, m: 72, f: 73, s: 75, l: 77, D: 80 }, MID = { S: 68, L: 70, T: 72, d: 73, r: 75, m: 77 };
  const mk = (id, name, lv, bpm, key, src, meter = '4/4') => { let t = 0; const notes = [], bars = src.trim().split('|'), bar = meter === '6/8' ? 72 : 96; bars.forEach((b, i) => { const t0 = t; b.trim().split(/\s+/).forEach(x => { const m = /^([a-zA-Z-])(\d+)$/.exec(x); if (m[1] !== '-') { if (!key[m[1]]) throw Error(id + x); notes.push({ t, d: +m[2], p: key[m[1]] }); } t += +m[2]; }); if (t - t0 !== bar) throw Error(`${id} ${i + 1}마디 ${t - t0}`); }); return { id, name, lv, bpm, meter, notes, len: t }; };
  const J = 'm24 m24 m48 | m24 m24 m48 | m24 s24 d36 r12 | m96 | f24 f24 f36 f12 | f24 m24 m24 m12 m12 |', O = 'm24 m24 f24 s24 | s24 f24 m24 r24 | d24 d24 r24 m24 |', A = 'd24 d24 d24 S24 | L24 L24 S48 | m24 m24 r24 r24 | d72 -24', M = 'd24 d24 d24 r24 | m48 r48 | d24 m24 r24 r24 | d96';
  const NEW = [
    mk('buns', '따끈따끈 빵', 1, 92, MID, 'm48 r48 | d96 | m48 r48 | d96 | d24 d24 d24 d24 | r24 r24 r24 r24 | m48 r48 | d96'),
    mk('moon', '달빛 아래서', 1, 96, MID, [M, M, 'r24 r24 r24 r24 | L48 L48 | r24 d24 T24 L24 | S96', M].join(' | ')),
    mk('mac', '맥도널드 아저씨', 1, 96, MID, [A, A, 'd24 d24 d48 | d24 d24 d48 | d24 d24 d24 d24 | d24 d24 d48', A].join(' | ')),
    mk('rhody', '주먹 쥐고', 2, 96, LOW, 'm48 m24 r24 | d48 d48 | r48 r48 | f24 m24 r24 d24 | s48 s24 f24 | m48 m48 | r24 d24 r24 m24 | d96'),
    mk('london', '런던 다리', 2, 92, LOW, 's36 l12 s24 f24 | m24 f24 s48 | r24 m24 f48 | m24 f24 s48 | s36 l12 s24 f24 | m24 f24 s48 | r48 s48 | m24 d72'),
    mk('jingle', '징글벨', 2, 104, LOW, `${J} m24 r24 r24 m24 | r48 s48 | ${J} s24 s24 f24 r24 | d96`),
    mk('ode', '환희의 송가', 2, 100, LOW, `${O} m36 r12 r48 | ${O} r36 d12 d48 | ${O} m36 r12 r48 | ${O} r36 d12 d48`),
    mk('oldman', '디스 올드 맨', 2, 96, LOW, 's24 m24 s48 | s24 m24 s48 | l24 s24 f24 m24 | r24 m24 f24 m12 f12 | s24 d24 d24 d24 | d12 r12 m12 f12 s48 | s24 r24 r24 f24 | m24 r24 d48'),
    mk('saints', '성자의 행진', 2, 112, LOW, '-24 d24 m24 f24 | s96 | -24 d24 m24 f24 | s96 | -24 d24 m24 f24 | s48 m48 | d48 m48 | r96 | -24 m24 m24 r24 | d72 d24 | m48 s24 s24 | s24 f72 | -48 m24 f24 | s48 m48 | d48 r48 | d96'),
    mk('row', '노를 저어라', 3, 58, LOW, 'd36 d36 | d24 r12 m36 | m24 r12 m24 f12 | s72 | D12 D12 D12 s12 s12 s12 | m12 m12 m12 d12 d12 d12 | s24 f12 m24 r12 | d72', '6/8')];
  const K = '#3a2b3f', s = `stroke="${K}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"`, face = (x, y, g = 10) => `<circle cx="${x - g}" cy="${y}" r="4" fill="${K}"/><circle cx="${x + g}" cy="${y}" r="4" fill="${K}"/><path d="M${x - 6} ${y + 5}q6 6 12 0" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/><circle cx="${x - g - 8}" cy="${y + 8}" r="5" fill="#ff8f9c" opacity=".8"/><circle cx="${x + g + 8}" cy="${y + 8}" r="5" fill="#ff8f9c" opacity=".8"/>`;
  const IC = {
    buns: `<path d="M12 62C12 36 28 24 50 24S88 36 88 62Q88 82 50 82T12 62Z" fill="#e9a45c" ${s}/><path d="M50 27v18M37 38h26" stroke="#fff6e0" stroke-width="8" stroke-linecap="round"/>${face(50, 60)}<path d="M34 16q-6 -6 0 -12M52 14q-6 -6 0 -12M70 16q-6 -6 0 -12" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
    moon: `<path d="M64 10A42 42 0 1 0 90 66A36 36 0 0 1 64 10Z" fill="#ffd84a" ${s}/>${face(40, 54, 9)}`,
    mac: `<path d="M50 14C74 14 84 34 84 56C84 78 70 88 50 88S16 78 16 56C16 34 26 14 50 14Z" fill="#ffe05c" ${s}/><path d="M42 16q-2 -10 8 -12q0 6 8 6" fill="none" ${s}/><path d="M42 56h16l-8 11z" fill="#ff9a3d" ${s}/><circle cx="34" cy="46" r="4.5" fill="${K}"/><circle cx="66" cy="46" r="4.5" fill="${K}"/><circle cx="26" cy="58" r="6" fill="#ff8f9c"/><circle cx="74" cy="58" r="6" fill="#ff8f9c"/>`,
    rhody: `<path d="M22 46Q22 30 32 30Q34 18 45 22Q54 14 62 24Q76 22 77 38Q88 48 80 64Q74 86 50 86Q22 84 22 46Z" fill="#ffcf9e" ${s}/><path d="M36 30v14M50 26v16M64 28v14" ${s}/>${face(50, 58)}`,
    london: `<path d="M4 72H96V84H4Z" fill="#8fd0ff" ${s}/><path d="M18 72V26l10 -14l10 14V72ZM62 72V26l10 -14l10 14V72Z" fill="#ffb37a" ${s}/><path d="M38 40H62V54H38Z" fill="#ffd84a" ${s}/><circle cx="28" cy="38" r="4" fill="${K}"/><circle cx="72" cy="38" r="4" fill="${K}"/>`,
    jingle: `<path d="M50 16C72 16 74 40 78 60L88 74H12L22 60C26 40 28 16 50 16Z" fill="#ffd84a" ${s}/><circle cx="50" cy="80" r="9" fill="#ff8a7a" ${s}/><path d="M50 18Q30 0 26 14T50 18Q70 0 74 14T50 18Z" fill="#ff6b6b" ${s}/>${face(50, 48)}`,
    ode: `<g fill="#ffc04d" ${s}>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<ellipse cx="50" cy="18" rx="12" ry="15" transform="rotate(${a} 50 50)"/>`).join('')}</g><circle cx="50" cy="50" r="24" fill="#c98a54" ${s}/>${face(50, 48, 9)}`,
    oldman: `<ellipse cx="50" cy="66" rx="36" ry="18" fill="#ff7f7f" ${s}/><path d="M14 36V66M86 36V66" ${s}/><path d="M14 36V66A36 18 0 0 0 86 66V36Z" fill="#ff7f7f" ${s}/><ellipse cx="50" cy="36" rx="36" ry="16" fill="#fff6e0" ${s}/><path d="M20 8L44 32M80 8L56 32" ${s}/>${face(50, 66)}`,
    saints: `<path d="M8 44H56L88 20V80L56 56H8Z" fill="#ffd84a" ${s}/><path d="M22 44V32M34 44V32M46 44V32" ${s}/><path d="M20 56Q20 78 34 78T48 56" fill="none" ${s}/><circle cx="70" cy="46" r="4" fill="${K}"/><path d="M64 56q6 6 12 0" fill="none" ${s}/>`,
    row: `<path d="M50 8V54L82 54Z" fill="#fff" ${s}/><path d="M44 16V54L18 54Z" fill="#ffb3c4" ${s}/><path d="M8 60H92Q86 86 66 86H34Q14 86 8 60Z" fill="#e08a52" ${s}/>${face(50, 70)}` };
  const old = (id, lv) => { const q = DANSO_SONGS.list.find(x => x.id === id); return { ...q, lv }; }, nw = id => NEW.find(x => x.id === id);
  window.GAME_SONGS = [['쉬운 노래', [old('air', 1), nw('buns'), nw('moon'), nw('mac'), old('five', 1)]], ['신나는 노래', [old('star', 2), nw('jingle'), nw('london'), nw('rhody'), nw('ode'), nw('oldman'), nw('saints'), old('nabi', 2), nw('row')]], ['우리 가락', [old('saeya', 2), old('gang', 2), old('arirang', 2), old('doraji', 2), old('jindo', 3), old('neoyeong', 3), old('miryang', 3)]]];
  // 난이도 별: 손 바꾸는 빠르기(1초에 몇 번) + 음 가짓수 + 반만 막기(남) + 세게 불기(높은 소리)
  window.gameLevel = s => { const B = /semachi|\/8/.test(s.meter) ? 36 : 24, sec = s.len * 60 / s.bpm / B, n = s.notes; let ch = 0; n.forEach((x, i) => { if (i && x.p !== n[i - 1].p) ch++; }); const kinds = new Set(n.map(x => x.p)).size, half = n.filter(x => x.p === 72).length / n.length, high = n.filter(x => x.p >= 80).length / n.length; const v = ch / sec + kinds * 0.15 + (half ? 0.3 + half : 0) + (high ? 0.3 + high : 0); return { v, st: v < 1.75 ? 1 : v < 2.5 ? 2 : 3 }; };
  window.GAME_SONGS.forEach(t => { t[1].forEach(s => { s.v = gameLevel(s).v; s.lv = gameLevel(s).st; }); t[1].sort((a, b) => a.v - b.v); });
  window.gameIcon = id => IC[id] ? `<svg viewBox="0 0 100 100" aria-hidden="true">${IC[id]}</svg>` : ART.icon(id);
})();
