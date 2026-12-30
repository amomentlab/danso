// 플레이 더 단소: 친구가 길에 놓인 막대를 밟고 달린다. 실제로 분 만큼 지나온 길이 칠해진다
(function () {
  'use strict';
  const $ = s => document.querySelector(s), K = '#3a2b3f', W = window.World, GS = window.GameScore;
  const FING = { 68: [1, 1, 1, 1, 0], 70: [1, 1, 1, 0, 0], 72: [1, 1, 0.5, 0, 0], 73: [1, 1, 0, 0, 0], 75: [1, 0, 0, 0, 0], 77: [0, 0, 0, 0, 0] }, fing = p => FING[p] || FING[p - 12];
  const NM = { 68: '중', 70: '임', 72: '남', 73: '무', 75: '황', 77: '태', 80: '중', 82: '임', 85: '무' }, HAN = { 68: '仲', 70: '林', 72: '南', 73: '無', 75: '潢', 77: '汰', 80: '㳞', 82: '淋', 85: '潕' }, COL = { 68: '#ff6f61', 70: '#ff9f2e', 72: '#ffd42e', 73: '#4fcb6b', 75: '#36a9ff', 77: '#a67bff', 80: '#ff4fa3', 82: '#ff7a1a', 85: '#16b8a6' };
  const METER = { semachi: [3, 36], '12/8': [4, 36], '6/8': [2, 36], '4/4': [4, 24], '2/4': [2, 24] }, TABS = GAME_SONGS, LIST = TABS.flatMap(x => x[1]);
  const MODE = [['wait', '기다려 주기', 0.75], ['slow', '천천히', 0.6], ['fast', '신나게', 1]];
  // 판정(초). 소리는 시작된 순간으로 거슬러 재므로 인식이 늦어도 판정은 밀리지 않는다
  const BEST = 0.14, GREAT = 0.23, GOOD = 0.32, RUN = 6, TOL = 0.8, LAG = 0.3;
  let ac, song = LIST[0], mode = MODE[1], tab = 0, G = null, me = 'tiger', keys = [], lock = null, saved = {}, lastT = 0, demoing = false;
  try { me = JSON.parse(localStorage.dk_me) || me; } catch (e) { /* 기본 친구 */ } try { saved = JSON.parse(localStorage.dk_game) || {}; } catch (e) { /* 첫 판 */ }
  const AC = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); if (ac.state !== 'running') ac.resume(); return ac; };
  const lanes = () => [...new Set(song.notes.map(n => n.p))].sort((a, b) => a - b), show = v => { document.body.className = v; };

  function tone(p, t, d, vol = 0.3) { const f = 440 * 2 ** ((p - 69) / 12), g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.03); g.gain.setValueAtTime(vol * 0.85, t + Math.max(0.04, d - 0.07)); g.gain.linearRampToValueAtTime(0, t + d - 0.02); g.connect(G ? G.out : ac.destination); [[1, 1], [2, 0.22], [3, 0.09]].forEach(([k, a]) => { const o = ac.createOscillator(), q = ac.createGain(); o.frequency.value = f * k; q.gain.value = a; o.connect(q); q.connect(g); o.start(t); o.stop(t + d); }); }
  // 장구: 단소 음역(330Hz 위)을 비워 둔 낮은 울림만 쓴다. 마이크로 새어 들어가도 단소로 듣지 않게
  function drum(t, big) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(big ? 150 : 230, t); o.frequency.exponentialRampToValueAtTime(big ? 72 : 170, t + 0.09); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(big ? 0.75 : 0.32, t + 0.004); g.gain.exponentialRampToValueAtTime(0.001, t + (big ? 0.34 : 0.13)); o.connect(g); g.connect(G.out); o.start(t); o.stop(t + 0.36); }

  const WK = `registerProcessor('cap',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(1024);this.n=0}process(i){const c=i[0][0];if(c){if(!this.n)this.t=currentTime;this.b.set(c,this.n);this.n+=c.length;if(this.n>=1024){this.port.postMessage({t:this.t,b:this.b.slice()});this.n=0}}return true}})`;
  async function mic() {
    if (!navigator.mediaDevices || !window.AudioWorkletNode) throw Error('여기서는 마이크를 못 써요. 크롬이나 사파리로 열어 주세요');
    let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 } }); } catch (e) { throw Error(e.name === 'NotAllowedError' ? '마이크를 켜야 들을 수 있어요. 주소창 왼쪽에서 허용해 주세요' : '마이크를 못 찾았어요. 연결을 확인해 주세요'); }
    if (!ac._w) { await ac.audioWorklet.addModule(URL.createObjectURL(new Blob([WK], { type: 'text/javascript' }))); ac._w = true; }
    const s = ac.createMediaStreamSource(st), nd = new AudioWorkletNode(ac, 'cap'), z = ac.createGain(), tr = new DSP.Tracker(ac.sampleRate, { id: 'danso', kind: 'wind', fmin: 330, fmax: 2300 }), M = { tr, t0: null, seen: 0, stop() { nd.port.onmessage = null; s.disconnect(); nd.disconnect(); st.getTracks().forEach(t => t.stop()); } };
    z.gain.value = 0; s.connect(nd); nd.connect(z); z.connect(ac.destination); nd.port.onmessage = e => { if (M.t0 === null) M.t0 = e.data.t; tr.push(e.data.b); }; return M;
  }

  function pop(p, t, col, cls = '') { const e = document.createElement('div'), [x, y] = W.at(p, 0.2, W_FX()), w = innerWidth; if (!cls) $('#fx').querySelectorAll('.j:not(.ko)').forEach(q => q.remove()); e.className = 'j ' + cls; e.textContent = t; e.style.cssText = `--c:${col};top:${y}px`; $('#fx').append(e); const h = e.offsetWidth / 2 + 10; e.style.left = Math.max(h, Math.min(w - h, x)) + 'px'; setTimeout(() => e.remove(), cls ? 1500 : 800); }
  const W_FX = () => (innerWidth < innerHeight ? 5 : 3);
  function shout(t, col) { const e = $('#say'); e.className = ''; void e.offsetWidth; e.textContent = t; e.style.color = col; e.className = 'on'; }
  async function start(demo) {
    AC(); $('#msg').textContent = ''; let M = null; if (G) return; const mk = { busy: true }; G = mk; demoing = demo;
    if (!demo) try { M = await mic(); } catch (e) { G = null; show('pick'); W.view('pick', me); return void ($('#msg').textContent = e.message); }
    await Promise.all([document.fonts.load('40px Jua', '중임남무황태'), document.fonts.load('40px Hanja', '仲林'), document.fonts.load('40px Lilita', 'BEST')]); if (ac.state !== 'running') await ac.resume();
    const [bar, B] = METER[song.meter], u = 60 / song.bpm / B / mode[2], out = ac.createGain(), L = lanes(); out.connect(ac.destination); const N = song.notes.map(n => ({ ...n, st: '', cov: 0 })), speed = (mode[0] === 'fast' ? 8.6 : 6.8) * u; W.stage(L, N, speed, COL, NM, HAN, song.len, bar * B, B); $('#fx').innerHTML = $('#sk').innerHTML = '';
    G = { demo, M, u, B, bar, out, L, speed, T0: ac.currentTime + 4 * B * u + 0.5, pos: -4 * B - 0.5 / u, last: ac.currentTime, E: GS.start(N, bar * B, B, song.lv, mode[0]), blown: [], run: { p: 0, n: 0, s: 0, gap: 9 }, beat: -4, i: 0, energy: 0, shown: -1, wait: mode[0] === 'wait' && !demo, N, log: [], errs: [], adj: 0, dev: [], tv: [], tn: null, heard: 0, known: false };
    if (demo) G.N.forEach(n => tone(n.p, G.T0 + n.t * u, n.d * u)); show('on'); $('#sc').textContent = 0; $('#combo').className = ''; W.view('play', me); try { lock = await navigator.wakeLock.request('screen'); } catch (e) { /* 없는 기기 */ }
  }
  function quit(cls) { if (lock) { lock.release().catch(() => {}); lock = null; } if (!G) return; if (G.busy) return; if (G.M) G.M.stop(); G.out.gain.setTargetAtTime(0, ac.currentTime, 0.02); G = null; show(cls || 'pick'); W.view(cls === 'end' ? 'end' : 'pick', me); menu(); }
  const TRICK = [['spin', 1, 1.5], ['back', 1, 1.9], ['cart', 1, 1.7], ['back', 2, 2.5], ['spin', 2, 1.9], ['back', 3, 3]]; // 5콤보마다 하나씩, 갈수록 크게
  const CHEER = ['COOL!', 'AWESOME!', 'FANTASTIC!', 'AMAZING!', 'LEGEND!'];
  function hit(n, err, cont) {
    const e = Math.abs(err), k = cont ? 'good' : e <= BEST ? 'best' : e <= GREAT ? 'great' : 'good'; n.st = k; const E = G.E; skills(E.hit(n, k)); G.log.push([n.t, +err.toFixed(3), cont ? 1 : 0]);
    pop(n.p, { best: 'BEST!', great: 'GREAT!', good: 'GOOD' }[k], { best: '#ffd23f', great: '#7be0ff', good: '#ffffff' }[k]); W.burst(W.X(n.p), 0.4, 0, k === 'best' ? 14 : 8, COL[n.p]); G.energy = Math.min(1, G.energy + 0.05);
    if (E.combo >= 3) { const e = $('#combo'); e.firstChild.textContent = E.combo; e.className = 'on'; void e.offsetWidth; e.className = 'on hit'; } if (E.combo % 10 === 0) { shout(CHEER[Math.min(4, E.combo / 10 - 1)], '#ffd23f'); W.firework(); } if (E.combo % 5 === 0) W.trick(...TRICK[(E.combo / 5 - 1) % TRICK.length]);
    document.body.classList.toggle('fever', E.combo >= 20);
  }
  // 연속기 이름표: 최근 세 개만 쌓인다
  function skills(a) { a.forEach(([t, p]) => { const e = document.createElement('div'); e.innerHTML = `${t}<i>+${Math.round(p * G.E.k).toLocaleString()}</i>`; $('#sk').append(e); while ($('#sk').children.length > 3) $('#sk').firstChild.remove(); setTimeout(() => e.remove(), 1900); W.ring('#ffd23f'); }); }
  function miss(n) { n.st = 'miss'; G.E.drop(n); G.energy *= 0.5; $('#combo').className = ''; document.body.classList.remove('fever'); W.trip(); pop(n.p, 'MISS', '#c9c2d6'); }
  // 단소마다 높이가 다르다(플라스틱·대나무·만든 곳). 전에는 A=440 고정에 ±80센트라 95센트 높은 단소는 전부 MISS, 50센트 낮은 단소는 무(73)를 남(72)으로 들었다.
  // 그래서 부는 소리에서 «내 단소가 얼마나 높은지»를 배운다. 서로 다른 두 음 이상이 똑같이 틀어져 있을 때만 믿는다(손가락을 틀리면 음마다 다르게 틀어진다)
  let tune = 0; try { const q = JSON.parse(localStorage.dk_tune); if (Math.abs(q) <= 1.3) tune = q; } catch (e) { /* 처음 */ }
  const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
  function ear(v, n) {
    if (n && v) { if (G.tn === n) { G.tv.push(v); return; } } else if (!n || G.tn === n) return;
    const o = G.tn, q = G.tv; G.tn = n; G.tv = [v]; if (!o || q.length < 9) return; if (++G.heard >= 8) G.known = true; /* 너그럽게 봐주는 건 처음 여덟 음까지. 안 막으면 남·무(반음)를 바꿔 불어도 끝까지 맞다고 한다 */
    const d = med(q.slice(q.length >> 2)) - o.p; if (Math.abs(d) > 1.6) return; G.dev.push([o.p, d]); if (G.dev.length > 14) G.dev.shift();
    const by = {}; G.dev.forEach(([p, e]) => (by[p] = by[p] || []).push(e)); const m = Object.values(by).map(med), c = med(m), ok = m.filter(e => Math.abs(e - c) < 0.35);
    if (G.dev.length >= 3 && ok.length >= 2 && ok.length >= m.length * 0.7 && Math.abs(c) <= 1.3) { tune = ok.reduce((x, y) => x + y, 0) / ok.length; G.known = true; try { localStorage.dk_tune = JSON.stringify(+tune.toFixed(3)); } catch (e) { /* 저장 못 해도 이 판에는 쓴다 */ } }
  }
  // 들은 높이 v → 어느 음인가. 단소 높이를 아직 모르면 지금 불 차례인 음(want)을 너그럽게 봐준다
  function which(v, want) { if (!v) return 0; const x = v - tune; if (!G.known && want && Math.min(Math.abs(x - want), Math.abs(v - want)) < 1.3) return want; const q = G.L.reduce((a, b) => Math.abs(b - x) < Math.abs(a - x) ? b : a); return Math.abs(q - x) < TOL ? q : 0; }
  // 소리 한 칸(10ms): v=음높이(0=쉼), sec=곡이 시작된 뒤 몇 초, dt=칸 길이
  function hear(v, sec, dt, raw) {
    const R = G.run, pos = sec / G.u, cur = G.N.find(n => pos >= n.t && pos < n.t + n.d) || G.N.find(n => n.t > pos && n.t - pos < GOOD / G.u); if (!raw) ear(v, cur);
    const near = raw ? v : which(v, cur && cur.p);
    if (near && near === R.p && R.gap < 5) { R.n++; R.gap = 0; } else if (near) { G.run = { p: near, n: 1, s: sec, gap: 0 }; } else { R.gap++; if (R.gap === 5) R.p = 0; }
    if (near) { const b = G.blown[G.blown.length - 1], want = G.N.some(n => n.p === near && pos >= n.t - GOOD / G.u && pos < n.t + n.d); if (b && b.p === near && b.want === want && pos - b.b < 0.06 / G.u + 1) b.b = pos + dt / G.u; else G.blown.push({ p: near, a: pos, b: pos + dt / G.u, want }); }
    const r = G.run; if (near && r.n >= RUN) for (const n of G.N) { if (n.st || n.p !== near) continue; const a = n.t * G.u, cont = r.s < a - GOOD || r.used; if (sec < a - GOOD) break; if (cont ? sec >= a + 0.04 && sec < a + GOOD : r.s <= a + GOOD) { hit(n, r.s - a, cont); r.used = true; if (!cont) G.errs.push(r.s - a); } break; }
    for (const n of G.N) if (n.p === near && pos >= n.t && pos < n.t + n.d) n.cov += dt / G.u;
  }
  function feed(now) {
    if (G.demo) { const s0 = G.fed === undefined ? G.last0 || now : G.fed; for (let t = s0; t < now; t += 0.01) { const sec = t - G.T0, n = G.N.find(n => sec >= n.t * G.u && sec < (n.t + n.d) * G.u - 0.07); hear(n ? n.p : 0, sec, 0.01, true); G.fed = t + 0.01; } if (G.fed === undefined) G.fed = now; return; }
    const M = G.M, fr = M.tr.frames.p; learn(); for (; M.seen < fr.length; M.seen++) { const t = M.t0 + M.seen * DSP.HOP - G.adj, v = keys.length ? keys[keys.length - 1] : fr[M.seen]; if (G.wait) waitHear(v, !!keys.length); else hear(v, t - G.T0, DSP.HOP, !!keys.length); }
  }
  // 기다려 주기: 맞는 소리가 나는 동안만 시간이 간다
  function waitHear(v, raw) { const n = G.N[G.i]; if (!raw) { ear(v, G.pos >= (n ? n.t : 0) ? n : null); } G.live = v && n && (raw ? v : which(v, n.p)) === n.p ? 0.18 : Math.max(0, (G.live || 0) - 0.01); if (v && G.live < 0.18 && n && G.pos >= n.t) { G.bad = (G.bad || 0) + 1; if (G.bad === 90) { G.bad = 0; pop(n.p, Math.abs(v - tune - n.p - 12) < TOL ? '살살 불어요' : Math.abs(v - tune - n.p + 12) < TOL ? '더 세게 불어요' : '손가락을 봐요', '#fff', 'ko'); } } else if (G.live === 0.18) { G.bad = 0; G.ok = (G.ok || 0) + 1; } if (!G.live) G.ok = 0; }
  function clock(now) {
    if (!G.wait) { G.pos = (now - G.T0) / G.u; return; }
    let dp = Math.min(0.05, now - G.last) / G.u; while (dp > 0) {
      const n = G.N[G.i]; if (!n) { G.pos += dp; break; }
      if (G.pos < n.t) { const q = Math.min(dp, n.t - G.pos); G.pos += q; dp -= q; if (G.pos >= n.t - 1e-6) { G.pos = n.t; G.ok = G.i && G.N[G.i - 1].p === n.p && G.live ? 1 : 0; } continue; }
      if (!n.st) { if ((G.ok || 0) < 10) break; hit(n, 0, false); G.blown.push({ p: n.p, a: n.t, b: n.t, want: true }); }
      if (G.live || G.pos > n.t + n.d * 0.85) { const q = Math.min(dp, n.t + n.d - G.pos); G.pos += q; dp -= q; if (G.live) { n.cov += q; G.blown[G.blown.length - 1].b = G.pos; } if (G.pos >= n.t + n.d - 1e-6) { G.i++; G.ok = 0; } } else break;
    }
  }
  // 휴대폰마다 마이크가 소리를 늦게 준다. 맞춘 음 여섯 개부터 «늘 늦는 만큼»을 재서 천천히 당긴다(0.2초까지, 이 판에서만)
  function learn() { if (G.errs.length < 6) return; const e = G.errs.slice(-12).sort((a, b) => a - b), want = Math.max(0, Math.min(0.2, G.adj + e[e.length >> 1])); if (G.errs.length !== G.seenE) { G.seenE = G.errs.length; G.want = want; } G.adj += Math.max(-0.002, Math.min(0.002, G.want - G.adj)); }
  function beats(now) { const B = G.B, bar = G.bar; while (G.beat * B < song.len) { const p = G.beat * B, big = ((G.beat % bar) + bar) % bar === 0; if (G.wait) { if (G.pos < p) break; drum(now + 0.01, big); } else { const t = G.T0 + p * G.u; if (t > now + 0.2) break; drum(Math.max(now, t), big); if (mode[0] === 'fast' && G.E.combo >= 10) drum(t + (B === 36 ? 24 : 12) * G.u, false); } if (G.beat < 0) shout(G.beat === -1 ? 'START!' : String(-G.beat - 1), '#fff'); G.beat++; } }
  const card = (sel, p) => { const e = $(sel); e.style.visibility = p ? '' : 'hidden'; if (!p) return; e.style.setProperty('--c', COL[p]); e.firstChild.innerHTML = `${p >= 80 ? '<u>세게</u>' : ''}${NM[p]}<em>${HAN[p]}</em>`; e.lastChild.innerHTML = ART.hold(me, fing(p), COL[p], 'blow').replace(/viewBox="[^"]*"/, 'viewBox="24 208 292 374"'); };
  function frame(ts) {
    requestAnimationFrame(frame); const dt = Math.min(0.05, (ts - lastT) / 1000 || 0.016); lastT = ts; if (!G || G.busy) return W.frame(dt, { pos: 0, speed: 0 });
    const now = ac.currentTime; feed(now); clock(now); beats(now); G.last = now; const sec = G.pos * G.u;
    for (const n of G.N) { const a = n.t * G.u; if (!G.wait && !n.st && sec > a + GOOD + LAG) miss(n); if (n.st && n.st !== 'miss' && !n.end && G.pos > n.t + n.d + (G.wait ? 0 : LAG / G.u)) { n.end = 1; skills(G.E.hold(n)); } }
    $('#sc').textContent = G.E.score.toLocaleString(); $('#bar i').style.width = Math.max(0, Math.min(100, G.pos / song.len * 100)) + '%'; const j = G.N.findIndex(n => G.pos < n.t + n.d - 0.1 / G.u); if (j >= 0 && j !== G.shown) { G.shown = j; const p = G.N[j].p, q = G.N.slice(j + 1).find(n => n.p !== p); if (p !== G.cp) card('.now', G.cp = p); if ((q && q.p) !== G.cq) card('.next', G.cq = q && q.p); }
    const active = G.wait ? (G.live && G.N[G.i] && G.pos >= G.N[G.i].t ? G.N[G.i].p : 0) : (G.run.gap < 5 && G.run.p) || 0, b = G.blown[G.blown.length - 1]; if (active && b && b.p === active && !G.wait && G.pos - b.b < 0.25 / G.u) b.b = G.pos;
    W.frame(dt, { pos: G.pos, speed: G.speed, active, next: j >= 0 ? G.N[j].p : 0, blown: G.blown.slice(-24), COL, energy: G.energy, dance: G.E.combo >= 10, fever: G.E.combo >= 20, on: active && G.N.some(n => n.p === active && G.pos >= n.t - 4 && G.pos < n.t + n.d), beat: G.pos / G.B, B: G.B }); if (G.pos > song.len + 1.2 / G.u) finish();
  }
  function finish() {
    const E = G.E, N = G.N; N.forEach(x => { if (!x.st) miss(x); if (x.st !== 'miss' && !x.end) { x.end = 1; E.hold(x); } });
    const n = N.length, acc = (E.best + E.great * 0.9 + E.good * 0.8) / n, cov = N.reduce((a, x) => a + Math.min(1, x.cov / x.d), 0) / n, s = acc * 0.6 + cov * 0.4, st = s >= 0.8 ? 3 : s >= 0.55 ? 2 : 1, full = E.max === n, r = { stars: st, acc, cov, best: E.best, great: E.great, good: E.good, miss: E.miss, max: E.max, score: E.score, top: E.top, skills: { ...E.skills }, n, adj: G.adj, log: G.log, wait: G.wait, ...GS.stats(N, G.log) }, mine = !G.demo && !G.keyed && E.max > 0; window.GAME.last = r;
    if (mine) { const o = saved[song.id] || {}; saved[song.id] = { st: Math.max(st, o.st || 0), h: [...(o.h || []), E.score].slice(-8) }; try { localStorage.dk_game = JSON.stringify(saved); } catch (e) { /* 저장 못 하는 창 */ } }
    $('#stars').innerHTML = [1, 2, 3].map(i => `<span class="${i <= st ? '' : 'no'}">${ART.sticker}</span>`).join(''); $('#res h2').textContent = full ? 'FULL COMBO!' : st === 3 ? 'EXCELLENT!' : st === 2 ? 'GREAT!' : 'NICE TRY!'; $('#res p').textContent = song.name + (st === 1 ? ', 천천히 한 번 더 불어 봐요' : st === 2 ? ', 정말 잘 불었어요' : ', 멋진 연주였어요');
    $('#big').innerHTML = `${r.score.toLocaleString()}<small> / ${r.top.toLocaleString()}</small>`; $('#res dl').innerHTML = [['MAX COMBO', E.max], ['ACCURACY', Math.round(acc * 100) + '%'], ['LONG TONE', Math.round(cov * 100) + '%']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    $('#skl').innerHTML = Object.entries(GS.SKILL).map(([k, [a, b]]) => `<li class="${E.skills[k] ? '' : 'no'}"><b>${a}</b><span>${b}</span><i>${E.skills[k]}</i></li>`).join('');
    const at = mine ? GS.place(r.score) : 0; pend = at ? { score: r.score, song: song.name, mode: mode[1], max: E.max, acc: Math.round(acc * 100), day: new Date().toLocaleDateString('sv') } : null; $('#join').hidden = !at; if (at) { $('#join b').textContent = at === 1 ? '1위예요! 이름을 남겨요' : `${at}위에 올랐어요! 이름을 남겨요`; try { $('#school').value = localStorage.dk_school || ''; } catch (e) { /* */ } $('#nick').value = ''; }
    statPage(r, mine ? saved[song.id].h : []); rankPage(-1); $('.sheet').classList.remove('only'); tabTo('res'); $('.sheet').scrollTop = 0; quit('end'); if (st > 1) { W.cheer(me); for (let i = -4; i <= 4; i += 2) W.burst(i, 1, 3, 20, null, 1.6); }
  }
  // ---- 끝 화면: 결과 · 통계 · 순위
  let pend = null, edit = false; const HTML = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  function tabTo(t) { document.querySelectorAll('#et button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === t)); document.querySelectorAll('.pg').forEach(e => { e.hidden = e.id !== t; }); }
  function statPage(r, h) {
    const J = [['BEST', r.best, '#ffc21a'], ['GREAT', r.great, '#3fbdf0'], ['GOOD', r.good, '#8fcf7a'], ['MISS', r.miss, '#c9c2d6']], ps = Object.keys(r.by).map(Number).sort((a, b) => a - b), pct = p => Math.round(r.by[p].ok / r.by[p].n * 100), weak = ps.filter(p => pct(p) < 80).sort((a, b) => pct(a) - pct(b))[0], nm = p => (p >= 80 ? '높은 ' : '') + NM[p];
    const beat = r.wait ? '«기다려 주기»에서는 박자를 재지 않아요' : r.on + r.early + r.late < 4 ? '' : r.on >= (r.on + r.early + r.late) * 0.6 ? '박자를 잘 맞추고 있어요' : r.early > r.late * 2 ? '조금 서둘러 불고 있어요. 장구 소리를 기다려 봐요' : r.late > r.early * 2 ? '조금 늦게 불고 있어요. 막대가 닿기 전에 숨을 준비해요' : '빨라졌다 느려졌다 해요. 장구 소리에 맞춰 봐요', hi = Math.max(...h, 1);
    $('#stat').innerHTML = `<h3>판정</h3><div class="bar4">${J.map(([a, v, c]) => v ? `<i style="flex:${v};background:${c}"></i>` : '').join('')}</div><div class="leg">${J.map(([a, v, c]) => `<span><i style="background:${c}"></i>${a} ${v}</span>`).join('')}</div>
      <h3>음마다 맞은 비율</h3><div class="cols">${ps.map(p => `<div><b>${pct(p)}%</b><u><i style="height:${Math.max(4, pct(p))}%;background:${COL[p]}"></i></u><span>${nm(p)}</span></div>`).join('')}</div>${weak ? `<p>«${nm(weak)}» 소리를 조금 더 연습해 봐요</p>` : '<p>모든 음을 고르게 잘 불었어요</p>'}
      ${r.wait ? '' : `<h3>박자</h3><div class="leg"><span>빨라요 ${r.early}</span><span>딱 맞아요 ${r.on}</span><span>늦어요 ${r.late}</span></div>`}<p>${beat}</p>
      ${h.length > 1 ? `<h3>이 곡 최근 ${h.length}판</h3><div class="cols hist">${h.map((v, i) => `<div><b>${(v / 10000).toFixed(1)}만</b><u><i style="height:${Math.max(4, v / hi * 100)}%;background:${i === h.length - 1 ? '#ff5a4d' : '#a9d8f5'}"></i></u></div>`).join('')}</div>` : ''}`;
  }
  function rankPage(at) {
    const a = GS.load(); $('#rank').innerHTML = `<h3>최고 점수 10위</h3>${a.length ? `<ol>${a.map((r, i) => `<li class="${i === at ? 'me' : ''} t${i + 1}"><em>${i + 1}</em><div><b>${HTML(r.nick)}</b><span>${HTML(r.school)}</span></div><div class="s"><b>${r.score.toLocaleString()}</b><span>${HTML(String(r.song || ''))}, ${HTML(String(r.mode || ''))}</span></div>${edit ? `<button data-del="${i}" aria-label="${HTML(r.nick)} 지우기">지우기</button>` : ''}</li>`).join('')}</ol>` : '<p class="none">아직 아무도 없어요. 첫 번째 주인공이 되어 봐요</p>'}<p class="tip">이 기기에서 분 사람들의 순위예요</p>${a.length ? `<button id="edit">${edit ? '다 고쳤어요' : '선생님용: 순위 고치기'}</button>` : ''}`;
  }
  function openRank() { edit = false; rankPage(-1); $('.sheet').classList.add('only'); tabTo('rank'); show('end'); W.view('end', me); }
  $('#rank').onclick = e => { const d = e.target.closest('[data-del]'); if (d) { if (!d.classList.contains('sure')) { d.classList.add('sure'); d.textContent = '정말요?'; return; } const a = GS.load(); a.splice(+d.dataset.del, 1); GS.save(a); if (!a.length) edit = false; return rankPage(-1); } if (e.target.id === 'edit') { edit = !edit; rankPage(-1); } };
  $('#et').onclick = e => { const b = e.target.closest('[data-t]'); if (b) tabTo(b.dataset.t); };
  $('#join').onsubmit = e => { e.preventDefault(); if (!pend) return; const s = $('#school'), n = $('#nick'); for (const q of [s, n]) if (!GS.clean(q.value, 14)) { q.focus(); q.classList.remove('bad'); void q.offsetWidth; q.classList.add('bad'); return; } const r = GS.add({ ...pend, school: s.value, nick: n.value }); try { localStorage.dk_school = GS.clean(s.value, 14); } catch (x) { /* */ } pend = null; document.activeElement.blur(); $('#join').hidden = true; edit = false; rankPage(r.at); tabTo('rank'); };
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2l3 6.3 6.8.9-5 4.8 1.3 6.9L12 17.7l-6.1 3.4 1.3-6.9-5-4.8 6.8-.9z"/></svg>';
  const esc = b => b ? 'true' : 'false';
  function menu() {
    $('#who').innerHTML = ART.KIND.map(([k, n]) => `<button role="radio" aria-checked="${esc(k === me)}" data-k="${k}">${ART.head(k, 'happy')}${n}</button>`).join('');
    $('#tabs').innerHTML = TABS.map((x, i) => `<button role="tab" aria-selected="${esc(i === tab)}" data-i="${i}">${x[0]}</button>`).join('');
    $('#songs').innerHTML = TABS[tab][1].map(s => `<button role="radio" aria-checked="${esc(s === song)}" data-id="${s.id}">${gameIcon(s.id)}${s.name}<small aria-label="난이도 별 ${s.lv}개">${STAR.repeat(s.lv)}</small>${saved[s.id] ? `<i class="md m${saved[s.id].st}" aria-label="깬 곡"><svg viewBox="0 0 24 24"><path d="M5 13l5 5 9-11"/></svg></i>` : ''}</button>`).join('');
    $('#modes').innerHTML = MODE.map((m, i) => `<button role="radio" aria-checked="${esc(m === mode)}" data-i="${i}">${m[1]}</button>`).join('');
  }
  const on = (sel, k, f) => { $(sel).onclick = e => { const b = e.target.closest(`[data-${k}]`); if (b) f(b.dataset[k]); }; };
  on('#who', 'k', k => { me = k; try { localStorage.dk_me = JSON.stringify(k); } catch (e) { /* */ } W.view('pick', me); W.cheer(me); menu(); }); on('#tabs', 'i', i => { tab = +i; song = TABS[tab][1][0]; menu(); $('#songs').scrollTop = 0; }); on('#songs', 'id', id => { song = LIST.find(s => s.id === id); const y = $('#songs').scrollTop; menu(); $('#songs').scrollTop = y; W.cheer(me); }); on('#modes', 'i', i => { mode = MODE[i]; menu(); });
  $('#title h1').innerHTML = [...'플레이 더 단소'].map((c, i) => c === ' ' ? '<i></i>' : `<span aria-hidden="true" style="--i:${i};--c:${['#ff5a4d', '#ff9f2e', '#ffc61a', '', '#3dbd5d', '', '#2f9df5', '#9a6bff'][i]}">${c}</span>`).join('');
  const toPick = () => { show('pick'); W.view('pick', me); W.cheer(me); }, blow = () => { AC(); show('blow'); W.view('pick', me); Blow.open({ me: () => me, mic, hand: () => ART.hold(me, fing(77), COL[77], 'blow').replace(/viewBox="[^"]*"/, 'viewBox="24 208 292 374"'), win: () => { W.cheer(me); W.burst(0, 2, 3, 30, null, 1.6); }, done: toPick }); };
  // 처음 온 아이는 소리부터 내 본다. 한 번 보거나 건너뛰면 다시 안 막는다
  $('#enter').onclick = () => { AC(); let old = 0; try { old = localStorage.dk_blow || localStorage.dk_game; } catch (e) { old = 1; } if (old) toPick(); else blow(); }; $('#learn2').onclick = $('#howb').onclick = blow; $('#home').onclick = () => { show('title'); W.view('title', me); }; $('#go').onclick = () => start(false); $('#again').onclick = () => start(demoing); $('#demo').onclick = () => start(true); $('#cup').onclick = () => openRank(); $('#quit').onclick = () => quit(); $('#other').onclick = () => { show('pick'); W.view('pick', me); };
  // 단소가 없을 때 해 보기: 숫자 1~9 = 왼쪽 길부터
  addEventListener('keydown', e => { if (e.code === 'Escape') return quit(); const m = /^Digit([1-9])$/.exec(e.code); if (!m || !G || G.busy || G.demo || e.repeat) return; const p = G.L[m[1] - 1]; if (p) { G.keyed = true; keys.push(p); if (keys[p]) return; const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 440 * 2 ** ((p - 69) / 12); g.gain.value = 0; g.gain.setTargetAtTime(0.18, ac.currentTime, 0.01); o.connect(g); g.connect(G.out); o.start(); keyO[p] = [o, g]; } });
  const keyO = {}; addEventListener('keyup', e => { const m = /^Digit([1-9])$/.exec(e.code); if (!m) return; const p = (G && !G.busy ? G.L : lanes())[m[1] - 1]; keys = keys.filter(x => x !== p); if (keyO[p]) { keyO[p][1].gain.setTargetAtTime(0, ac.currentTime, 0.02); keyO[p][0].stop(ac.currentTime + 0.15); delete keyO[p]; } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { quit(); if (document.body.classList.contains('blow')) { Blow.stop(); toPick(); } } });
  menu(); document.fonts.load('40px Jua', '플레이');
  W.init($('#cv')).then(() => { W.view(document.body.classList.contains('pick') ? 'pick' : 'title', me); requestAnimationFrame(frame); document.documentElement.classList.add('ready'); window.GAME.ready = true; }).catch(e => { $('#title').innerHTML = '<p>이 기기에서는 3D 그림을 못 그려요. 크롬이나 사파리로 열어 주세요</p>'; console.error(e); });
  window.GAME = { get tune() { return tune; }, get G() { return G; }, get ac() { return ac; }, AC, set(id, m) { song = LIST.find(s => s.id === id); mode = MODE[m]; tab = TABS.findIndex(x => x[1].includes(song)); show('pick'); W.view('pick', me); menu(); }, get song() { return song; }, get beat() { return METER[song.meter][1]; }, last: null };
})();
