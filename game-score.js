// 점수 계산(화면과 무관). 만점은 곡 길이와 상관없이 10만 점 × 난이도 × 빠르기 → 짧은 곡과 긴 곡을 한 순위표에서 견줄 수 있다
(function (g) {
  'use strict';
  const PTS = { best: 100, great: 80, good: 60 }, LV = [0, 1, 1.2, 1.4], SPD = { wait: 0.5, slow: 0.8, fast: 1 };
  // 연속기: [이름, 뜻, 점수]
  const SKILL = { five: ['BEST x5', 'BEST 다섯 번 연속', 300], bar: ['PERFECT BAR', '한 마디를 완벽하게', 200], breath: ['LONG BREATH', '긴 음을 끝까지', 150], back: ['COMEBACK', '틀린 뒤 10콤보', 200] };
  function make(notes, bar, beat, lv, mode) {
    const E = { raw: 0, k: 1, combo: 0, max: 0, best: 0, great: 0, good: 0, miss: 0, run: 0, fell: false, skills: { five: 0, bar: 0, breath: 0, back: 0 }, get score() { return Math.round(E.raw * E.k); } }, bars = {};
    notes.forEach(n => { const b = bars[Math.floor(n.t / bar)] = bars[Math.floor(n.t / bar)] || { left: 0, n: 0, ok: true }; b.left++; b.n++; });
    const mul = () => [1, 1.2, 1.5, 2][Math.min(3, Math.floor(E.combo / 10))] /* ×4까지 올렸더니 가운데서 한 번 틀리면 35% 가 날아갔다 */, skill = (id, got) => { E.skills[id]++; const p = SKILL[id][2] * mul(); E.raw += p; got.push([SKILL[id][0], p]); };
    const inBar = (n, ok, got) => { const b = bars[Math.floor(n.t / bar)]; b.left--; b.ok = b.ok && ok; if (!b.left && b.ok && b.n > 1) skill('bar', got); };
    E.hit = (n, kind) => { const got = []; E[kind]++; E.combo++; E.max = Math.max(E.max, E.combo); n.mul = mul(); E.raw += PTS[kind] * n.mul; E.run = kind === 'best' ? E.run + 1 : 0; if (E.run && E.run % 5 === 0) skill('five', got); if (E.fell && E.combo === 10) { E.fell = false; skill('back', got); } inBar(n, kind !== 'good', got); return got; };
    E.drop = n => { E.miss++; if (E.combo >= 3) E.fell = true; E.combo = 0; E.run = 0; inBar(n, false, []); };
    E.hold = n => { const got = [], q = Math.min(1, n.cov / n.d); E.raw += 50 * q * n.mul; if (n.d >= beat * 2 && q >= 0.8) skill('breath', got); return got; };
    E.top = Math.round(100000 * LV[lv] * SPD[mode]); return E;
  }
  // 하나도 안 틀리고 끝까지 분 연주가 정확히 만점이 되게 배율을 먼저 구한다
  function start(notes, bar, beat, lv, mode) { const P = make(notes, bar, beat, lv, mode); notes.forEach(x => { const n = { ...x, cov: x.d }; P.hit(n, 'best'); P.hold(n); }); const E = make(notes, bar, beat, lv, mode); E.k = E.top / P.raw; return E; }
  // 음별 정확도와 박자 버릇
  function stats(N, log) { const by = {}; N.forEach(n => { const q = by[n.p] = by[n.p] || { n: 0, ok: 0 }; q.n++; if (n.st !== 'miss') q.ok++; }); const e = log.filter(x => !x[2]).map(x => x[1]).sort((a, b) => a - b), mid = e.length ? e[e.length >> 1] : 0; return { by, early: e.filter(x => x < -0.06).length, late: e.filter(x => x > 0.06).length, on: e.filter(x => Math.abs(x) <= 0.06).length, mid }; }
  // 순위표: 이 기기에 열 명. 같은 학교·같은 별명은 가장 높은 점수 하나만 남긴다
  const KEY = 'dk_rank', load = () => { try { const a = JSON.parse(localStorage[KEY]); return Array.isArray(a) ? a.filter(r => r && r.score > 0 && typeof r.nick === 'string' && typeof r.school === 'string').slice(0, 10) : []; } catch (e) { return []; } }, save = a => { try { localStorage[KEY] = JSON.stringify(a); return true; } catch (e) { return false; } };
  const clean = (s, n) => [...String(s).replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim()].slice(0, n).join('');
  const place = sc => { const a = load(), i = a.filter(r => r.score >= sc).length; return i < 10 ? i + 1 : 0; };
  function add(r) { r = { ...r, school: clean(r.school, 14), nick: clean(r.nick, 8) }; const same = q => q.school === r.school && q.nick === r.nick, a = load(), old = a.find(same); if (old && old.score >= r.score) return { list: a, at: a.indexOf(old), kept: true }; const b = [...a.filter(q => !same(q)), r].sort((x, y) => y.score - x.score).slice(0, 10); return { list: b, at: b.indexOf(r), saved: save(b) }; }
  g.GameScore = { start, stats, SKILL, load, save, add, place, clean };
})(typeof window === 'undefined' ? globalThis : window);
