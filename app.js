// 단소 연습하기 (어린이용). 친구 고르기 → 곡 고르기 → 맞게 불면 다음 음으로, 끝까지 불면 별 딱지
(function () {
  'use strict';
  const $ = s => document.querySelector(s), { levels, list } = DANSO_SONGS;
  const METER = { semachi: [108, 36], '4/4': [96, 24], '2/4': [48, 24], '12/8': [144, 36] }; // [한 마디, 한 박]
  // 막는 구멍(1=막음, .5=반만). 첫째는 뒤, 나머지 넷은 앞
  const FING = { 68: [1, 1, 1, 1, 0], 70: [1, 1, 1, 0, 0], 72: [1, 1, 0.5, 0, 0], 73: [1, 1, 0, 0, 0], 75: [1, 0, 0, 0, 0], 77: [0, 0, 0, 0, 0] };
  const KOR = { 68: '중', 70: '임', 72: '남', 73: '무', 75: '황', 77: '태', 80: '중', 82: '임', 85: '무' }, COL = { 중: '#ff9385', 임: '#ffb74d', 남: '#ffe05c', 무: '#86d98a', 황: '#7cc4ff', 태: '#c9adff' };
  // 정간보 율명. 황종~응종 한 옥타브는 그대로, 한 옥타브 위(청성)는 삼수변. 단소의 황·태는 이미 청성이다
  const HAN = { 68: '仲', 70: '林', 72: '南', 73: '無', 75: '潢', 77: '汰', 80: '㳞', 82: '淋', 85: '潕' };
  const TIP = { 68: '손가락 네 개로 꾹', 70: '손가락 세 개로 꾹', 72: '중지는 반만 막아요', 73: '엄지와 검지로 꾹', 75: '엄지로 뒤만 꾹', 77: '손가락을 모두 떼요' };
  const fing = p => FING[p] || FING[p - 12], hi = p => p >= 80, full = p => (hi(p) ? '높은 ' : '') + KOR[p], jo = (w, a, b) => w + ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? a : b);
  const get = (k, d) => { try { return JSON.parse(localStorage[k]) || d; } catch (e) { return d; } }, put = (k, v) => { try { localStorage[k] = JSON.stringify(v); } catch (e) { /* 저장을 못 해도 연습은 된다 */ } };
  let me = get('dk_me', 'tiger'), slow = false, mood = 'blow'; if (!ART.KIND.some(k => k[0] === me)) me = 'tiger';

  let ac = null, song = null, at = 0, P = null, L = null, busy = false;
  const AC = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); if (ac.state === 'suspended') ac.resume(); return ac; };
  function tone(out, p, t, d) { // 배음 셋과 숨소리로 만든 단소 비슷한 소리
    const f = 440 * 2 ** ((p - 69) / 12), g = ac.createGain(), e = Math.max(0.06, d - 0.03); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.32, t + 0.035); g.gain.setValueAtTime(0.28, t + Math.max(0.04, e - 0.04)); g.gain.linearRampToValueAtTime(0, t + e); g.connect(out);
    [[1, 1], [2, 0.22], [3, 0.09]].forEach(([k, a]) => { const o = ac.createOscillator(), q = ac.createGain(); o.frequency.value = f * k; q.gain.value = a; o.connect(q); q.connect(g); o.start(t); o.stop(t + e + 0.02); });
    if (!ac._n) { const b = ac._n = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }
    const n = ac.createBufferSource(), bp = ac.createBiquadFilter(), ng = ac.createGain(); n.buffer = ac._n; n.loop = true; bp.type = 'bandpass'; bp.frequency.value = f * 2; bp.Q.value = 2; ng.gain.value = 0.05; n.connect(bp); bp.connect(ng); ng.connect(g); n.start(t); n.stop(t + e + 0.02);
  }
  const say = m => { $('#msg').textContent = m || '단소를 들고 ‘따라\u00a0불기’를 눌러요'; };
  function listen1() {
    if (P) return stopP(); stopL(); AC(); const u = 60 / song.bpm / METER[song.meter][1] / (slow ? 0.6 : 1); if (at >= song.notes.length) at = 0;
    const out = ac.createGain(); out.gain.value = 0.9; out.connect(ac.destination); const from = song.notes[at].t, t0 = ac.currentTime + 0.12, Q = P = { out, i: at };
    song.notes.slice(at).forEach(n => tone(out, n.p, t0 + (n.t - from) * u, n.d * u)); $('#hear').textContent = '멈추기'; say('잘 듣고 손가락을 따라 해요');
    P.tm = setInterval(() => { if (P !== Q) return; const t = from + (ac.currentTime - t0) / u; while (P.i < song.notes.length - 1 && song.notes[P.i + 1].t <= t) P.i++; if (P.i !== at) mark(P.i); if (t >= song.len) { stopP(); mark(0); } }, 30);
  }
  function stopP() { if (!P) return; clearInterval(P.tm); P.out.gain.setTargetAtTime(0, ac.currentTime, 0.02); const o = P.out; setTimeout(() => o.disconnect(), 200); P = null; $('#hear').textContent = '들어 보기'; say(''); }

  const WK = `registerProcessor('cap',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(1024);this.n=0}process(i){const c=i[0][0];if(c){this.b.set(c,this.n);this.n+=c.length;if(this.n>=1024){this.port.postMessage(this.b.slice());this.n=0}}return true}})`;
  async function learn() {
    if (L) return stopL(true); if (busy) return; busy = true; stopP(); AC(); const me0 = song; let st;
    if (!navigator.mediaDevices || !window.AudioWorkletNode) { busy = false; return say('여기서는 마이크를 못 써요. 크롬이나 사파리로 열어 주세요'); } // 다른 앱 속 브라우저
    try {
      try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 } }); }
      catch (e) { return say(e.name === 'NotAllowedError' ? '마이크를 켜야 들을 수 있어요. 주소창 왼쪽에서 허용해 주세요' : '마이크를 못 찾았어요. 선생님께 도와 달라고 해요'); }
      try { if (!ac._w) { await ac.audioWorklet.addModule(URL.createObjectURL(new Blob([WK], { type: 'text/javascript' }))); ac._w = true; } }
      catch (e) { st.getTracks().forEach(t => t.stop()); return say('이 브라우저에서는 들을 수 없어요. 크롬으로 열어 주세요'); }
      if (song !== me0) return st.getTracks().forEach(t => t.stop()); // 허용을 기다리는 사이 다른 곡으로 갔다
      const src = ac.createMediaStreamSource(st), nd = new AudioWorkletNode(ac, 'cap'), z = ac.createGain(), tr = new DSP.Tracker(ac.sampleRate, { id: 'danso', kind: 'wind', fmin: 330, fmax: 2300 }); z.gain.value = 0; src.connect(nd); nd.connect(z); z.connect(ac.destination); nd.port.onmessage = e => tr.push(e.data);
      if (at >= song.notes.length) at = 0; L = { tr, seen: 0, ok: 0, gap: true, bad: 0, quiet: 0, close() { nd.port.onmessage = null; src.disconnect(); nd.disconnect(); st.getTracks().forEach(t => t.stop()); } };
      L.tm = setInterval(hear, 40); $('#go').textContent = '그만하기'; $('#go').classList.add('rec'); ask();
    } finally { busy = false; }
  }
  function stopL(user) { if (!L) return; clearInterval(L.tm); L.close(); L = null; $('#go').textContent = '따라 불기'; $('#go').classList.remove('rec'); if (user) { say(''); mark(at); } }
  const ask = () => { mark(at); say(`${jo(full(song.notes[at].p), '을', '를')} 불어 봐요`); };
  function done() {
    stopL(); const d = get('dk_done', {}); d[song.id] = 1; put('dk_done', d); walk(1); say('끝까지 불었어요!'); const n = Object.keys(d).length, nx = list[list.indexOf(song) + 1];
    $('#finPic').innerHTML = ART.head(me, 'happy') + `<i>${ART.sticker}</i>`; $('#finSub').textContent = `별 딱지 ${n}개를 모았어요`; $('#next').hidden = !nx; $('#next').textContent = nx ? '다음 곡: ' + nx.name : ''; $('#fin').showModal();
    [68, 73, 77, 80].forEach((p, i) => tone(ac.destination, p, ac.currentTime + 0.1 + i * 0.14, i === 3 ? 0.6 : 0.16)); mark(0, true);
  }
  // 맞는 소리를 이어서 내면 다음 음으로 간다. 짧은 음은 .2초, 나머지는 .35초. 같은 음이 이어지면 한 번 끊어 불어야 센다
  // 단소마다 높이가 다르다(논문 실측 약 328Hz ↔ 이론 311Hz, +92센트). 전에는 ±80센트 고정이라 높은 단소는 첫 음에서 멈췄다 → 맞게 넘어간 음들에서 «내 단소 높이»를 배운다(게임과 같이 쓴다: dk_tune)
  let tune = 0, known = false; const devs = []; try { const q = JSON.parse(localStorage.dk_tune); if (Math.abs(q) <= 1.3) tune = q; } catch (e) { /* 처음 */ }
  const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1], off = (v, n) => { const a = v - n.p, b = a - tune; return !known && Math.abs(a) < Math.abs(b) ? a : b; };
  function learnTune(p, vs) { if (vs.length < 9) return; devs.push([p, med(vs) - p]); if (devs.length >= 8) known = true; if (devs.length > 14) devs.shift(); const by = {}; devs.forEach(([q, e]) => (by[q] = by[q] || []).push(e)); const m = Object.values(by).map(med), c = med(m), ok = m.filter(e => Math.abs(e - c) < 0.35); if (devs.length >= 3 && ok.length >= 2 && ok.length >= m.length * 0.7 && Math.abs(c) <= 1.3) { tune = ok.reduce((x, y) => x + y, 0) / ok.length; known = true; put('dk_tune', +tune.toFixed(3)); } }
  function hear() {
    const fr = L.tr.frames.p;
    for (; L.seen < fr.length; L.seen++) {
      const v = fr[L.seen], n = song.notes[at], need = n.d < 24 ? 20 : 35; if (!v) { if (++L.quiet > 4) { L.ok = 0; L.gap = true; L.prev = 0; } continue; } L.quiet = 0; if (L.prev && Math.abs(v - L.prev) < 0.45) continue; /* 앞 음의 꼬리: 높은 단소에선 앞 음이 다음 음으로 들려 악보가 먼저 넘어갔다 */ const e = off(v, n);
      if (Math.abs(e) < (known ? 0.8 : 1.3)) { L.bad = 0; (L.vs = L.ok ? L.vs || [] : []).push(v); if (++L.ok >= (L.gap ? need : need * 2.4)) { L.ok = 0; learnTune(n.p, L.vs); L.prev = song.notes[at + 1] && song.notes[at + 1].p !== n.p ? med(L.vs) : 0; if (at + 1 >= song.notes.length) return done(); L.gap = song.notes[at + 1].p !== n.p; at++; ask(); } }
      else { L.ok = 0; L.gap = true; if (++L.bad > 60) { L.bad = 0; const w = Math.round(v - tune); say(Math.abs(e - 12) < 0.8 ? '손가락은 맞아요. 살살 불어 봐요' : Math.abs(e + 12) < 0.8 ? '손가락은 맞아요. 더 세게 불어 봐요' : KOR[w] ? `지금은 ${full(w)} 소리예요. 손가락을 다시 봐요` : '구멍을 꼭 막고 다시 불어 봐요'); face('hmm'); } }
    }
  }

  // 가로 정간보. 막대 길이가 부는 길이
  function sheet() {
    const [bar, u] = METER[song.meter], nar = innerWidth <= 600, len = nar && bar === 144 ? 72 : bar, ly = song.notes.some(x => x.ly); let h = '';
    for (let t = 0; t < song.len; t += len) {
      h += '<div class="bar">'; for (let x = u; x < len; x += u) h += `<s style="left:${x / len * 100}%"></s>`;
      song.notes.forEach((x, i) => { if (x.t < t || x.t >= t + len) return; h += `<button data-i="${i}" class="${hi(x.p) ? 'h' : ''}" style="left:${(x.t - t) / len * 100}%;width:${x.d / len * 100}%;--c:${COL[KOR[x.p]]}" aria-label="${full(x.p)}"><span><u>${KOR[x.p]}</u><em>${HAN[x.p]}</em>${ly ? `<small>${x.ly === '-' ? '' : x.ly || ''}</small>` : ''}</span></button>`; });
      h += '</div>';
    }
    $('#jg').innerHTML = h; $('#jg').className = ly ? '' : 'nl';
  }
  const face = m => { const n = song.notes[at]; mood = m; $('#fig').innerHTML = ART.hold(me, fing(n.p), COL[KOR[n.p]], m); };
  const walk = r => { $('#pal').style.left = `calc(${r * 100}% - ${r} * var(--room))`; };
  function mark(i, keep) {
    at = i; const n = song.notes[i]; document.querySelectorAll('#jg button').forEach(b => { b.classList.toggle('on', +b.dataset.i === i); b.classList.toggle('ok', !!L && +b.dataset.i < i); });
    face(hi(n.p) ? 'hard' : 'blow'); $('#now').innerHTML = `<b style="background:${COL[KOR[n.p]]}">${full(n.p)}<em>${HAN[n.p]}</em></b><span>${hi(n.p) ? '볼 빵빵, 세게 불어요' : TIP[n.p]}</span>`; if (!keep) walk(i / song.notes.length);
    const b = $('#jg .on'), c = $('.work'), r = b.getBoundingClientRect(), q = c.getBoundingClientRect(); if (r.bottom > q.bottom - 60 || r.top < q.top + 10) c.scrollTop += r.top - q.top - q.height * 0.45;
  }
  $('#jg').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; stopP(); mark(+b.dataset.i); if (L) { L.ok = 0; L.gap = true; ask(); } else { AC(); tone(ac.destination, song.notes[at].p, ac.currentTime + 0.02, 0.7); } };
  $('#go').onclick = learn; $('#hear').onclick = listen1; $('#slow').onclick = () => { slow = !slow; $('#slow').setAttribute('aria-pressed', slow); if (P) { stopP(); listen1(); } };
  $('#again').onclick = () => { $('#fin').close(); mark(0); learn(); }; $('#next').onclick = () => { location.hash = list[list.indexOf(song) + 1].id; }; $('#fin').addEventListener('close', () => { if (song && !L) { mark(0); say(''); } });
  document.addEventListener('keydown', e => { if (!song || $('#fin').open) return; if (e.code === 'ArrowRight' || e.code === 'ArrowLeft') { e.preventDefault(); stopP(); mark(Math.max(0, Math.min(song.notes.length - 1, at + (e.code === 'ArrowRight' ? 1 : -1)))); if (L) ask(); } else if (e.code === 'Escape') { stopP(); stopL(true); } });

  function home() {
    const d = get('dk_done', {}); $('#friends').innerHTML = ART.KIND.map(([k, n]) => `<button role="radio" aria-checked="${k === me}" data-k="${k}">${ART.head(k, k === me ? 'happy' : 'blow')}<b>${n}</b></button>`).join('');
    $('#lv').innerHTML = levels.map(([t, p], i) => `<section class="l${i}"><h2>${t}</h2><p>${p}</p><div class="cards">${list.filter(s => s.lv === i).map(s => `<button data-s="${s.id}"><span class="pic" style="background:${ART.sky(s.id)}">${ART.icon(s.id)}</span><b>${s.name}</b>${d[s.id] ? `<i aria-label="별 딱지">${ART.sticker}</i>` : ''}</button>`).join('')}</div></section>`).join('');
  }
  function route() {
    stopP(); stopL(); if ($('#fin').open) $('#fin').close(); song = list.find(s => s.id === location.hash.slice(1)) || null; document.body.classList.toggle('list', !song);
    if (!song) { home(); document.title = '단소 연습하기'; window.scrollTo(0, 0); return; }
    say(''); document.title = song.name + ' · 단소 연습하기'; $('#nm').textContent = song.name; $('#scene').innerHTML = ART.scene(song.id) + `<div id="flag">${ART.flag}</div><div id="pal">${ART.icon(song.id)}</div>`; sheet(); $('.work').scrollTop = 0; mark(0);
  }
  const STEP = [['친구를 골라요', '호랑이, 토끼, 곰 중에 <br>같이 불 친구를 눌러요', () => ART.head('tiger', 'happy')], ['곡을 골라요', '처음이면 <br>‘태 불기’부터 해 봐요', () => ART.icon('tae')], ['손가락을 따라 해요', '거울을 보듯 친구와 <br>똑같이 구멍을 막아요', () => ART.hold('rabbit', FING[73], COL['무'], 'blow').replace(/viewBox="[^"]*"/, 'viewBox="22 238 236 160"')], ['단소를 불어요', '‘따라 불기’를 누르고 <br>마이크를 ‘허용’해요', () => ART.head('bear', 'hard')], ['별 딱지를 모아요', '맞게 불면 다음 음으로 가고 <br>끝까지 불면 별을 받아요', () => ART.sticker]];
  $('#steps').innerHTML = STEP.map(([t, p, f], i) => `<li><span class="sp">${f()}</span><div><b><i>${i + 1}</i>${t}</b><p>${p}</p></div></li>`).join('');
  $('#toHow').onclick = () => $('#how').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  $('#sky').innerHTML = ART.scene('home');
  $('#friends').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { me = b.dataset.k; put('dk_me', me); home(); $(`[data-k=${me}]`).focus({ preventScroll: true }); } };
  $('#lv').onclick = e => { const b = e.target.closest('[data-s]'); if (b) location.hash = b.dataset.s; }; $('#toList').onclick = () => { location.hash = ''; };
  let nar = innerWidth <= 600; window.addEventListener('resize', () => { if (song && nar !== innerWidth <= 600) { sheet(); mark(at); } nar = innerWidth <= 600; });
  window.addEventListener('hashchange', route); route();
  window.DANSO = { get at() { return at; }, get on() { return !!L; }, get playing() { return !!P; }, get song() { return song; }, get mood() { return mood; }, done };
})();
