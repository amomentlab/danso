// 소리 내는 법: 그림 네 장을 넘기고, 마지막 장에서 진짜로 불어 본다.
// 내용 근거: 국립국악원 국악아카데미 «발음법»(입술을 옆으로 당겨 二자, 취구의 5/6 자리에 아랫입술, 몸과 45도, 김은 약하게 «휘», 첫소리는 다 뗀 태)
(function () {
  'use strict';
  const K = '#3a2b3f', s = (w = 5) => `stroke="${K}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`, air = (d, c = '') => `<path class="air ${c}" d="${d}" fill="none" stroke="#36a9ff" stroke-width="7" stroke-linecap="round"/>`, tip = (x, y, r) => `<path d="M-13 -11L4 0L-13 11" transform="translate(${x} ${y}) rotate(${r})" fill="none" stroke="#36a9ff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
  const FUR = { tiger: ['#ffb347', '#fff', '#3fb6a8'], rabbit: ['#fff', '#ffe9ee', '#ff8fa8'], bear: ['#cf9a6b', '#f3d3b3', '#5b9bf0'] }, svg = q => `<svg viewBox="0 0 320 200" aria-hidden="true">${q}</svg>`;
  const lips = (y, o = 1) => `<path d="M92 ${y}Q126 ${y - 27} 149 ${y - 19}Q160 ${y - 13} 171 ${y - 19}Q194 ${y - 27} 228 ${y}Z" fill="#f0808c" ${s()}/><path d="M92 ${y}Q160 ${y + 46} 228 ${y}Z" fill="#f59aa3" ${s()}/>${o ? `<ellipse cx="160" cy="${y}" rx="15" ry="5" fill="${K}"/>` : ''}`;
  const face = (k, y) => `<path d="M34 -300H286V${y - 40}Q286 ${y + 62} 160 ${y + 62}T34 ${y - 40}Z" fill="${FUR[k][0]}" ${s()}/><ellipse cx="160" cy="${y - 8}" rx="96" ry="58" fill="${FUR[k][1]}"/><path d="M146 ${y - 56}h28l-14 14z" fill="${k === 'rabbit' ? '#ff8fa8' : K}" ${s()}/>`;
  const PIC = [
    k => svg(face(k, 112) + lips(112) + `<g class="pull">${'<path d="M72 112H44M56 100L43 112L56 124" fill="none" stroke="#ff5a4d" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>'}<path d="M248 112H276M264 100L277 112L264 124" fill="none" stroke="#ff5a4d" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></g>`),
    // 앞에서 본 모습: 파인 홈이 앞을 보고, 아랫입술이 구멍을 거의 덮는다
    k => svg(face(k, 66) + `<path d="M126 96V400H194V96Z" fill="#f0c668" ${s()}/><ellipse cx="160" cy="96" rx="34" ry="15" fill="${K}" ${s()}/><path d="M145 109Q146 133 160 133T175 109Z" fill="${K}" ${s()}/><path d="M149 112Q151 127 160 127T171 112" fill="none" stroke="#fff3cf" stroke-width="3"/>` + lips(72) + `<g class="up"><path d="M232 172Q206 166 186 140M206 140L184 137L188 160" fill="none" stroke="#ff5a4d" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></g>`),
    // 옆에서 본 모습: 몸(곧은 선)과 단소 사이가 45도
    k => { const [f, m, c] = FUR[k], ear = k === 'rabbit' ? `<path d="M92 30Q74 -26 96 -22T112 26Z" fill="${f}" ${s()}/>` : `<circle cx="88" cy="26" r="17" fill="${f}" ${s()}/>`; return svg(`<path d="M70 400V136Q72 106 108 106T146 136V400Z" fill="${c}" ${s()}/>${ear}<circle cx="112" cy="66" r="47" fill="${f}" ${s()}/><ellipse cx="146" cy="82" rx="25" ry="18" fill="${m}" ${s()}/><circle cx="168" cy="73" r="6" fill="${K}"/><ellipse cx="128" cy="55" rx="6" ry="8" fill="${K}"/><path d="M164 92V196" stroke="#ff5a4d" stroke-width="5" stroke-dasharray="3 11" stroke-linecap="round"/><g transform="translate(164 92) rotate(-45)"><rect x="-10" y="0" width="20" height="140" rx="5" fill="#f0c668" ${s()}/><circle cx="4" cy="56" r="4" fill="${K}"/><circle cx="4" cy="76" r="4" fill="${K}"/><circle cx="4" cy="96" r="4" fill="${K}"/><circle cx="4" cy="116" r="4" fill="${K}"/></g><path d="M112 134Q150 164 207 138" fill="none" stroke="${K}" stroke-width="31" stroke-linecap="round"/><path d="M112 134Q150 164 207 138" fill="none" stroke="${c}" stroke-width="21" stroke-linecap="round"/><circle cx="212" cy="137" r="14" fill="${f}" ${s()}/><path d="M164 186Q198 186 226 164" fill="none" stroke="#ff5a4d" stroke-width="6" stroke-linecap="round"/>`); },
    // 단소를 반으로 자른 모습: 바람이 홈 끝에서 안팎으로 갈라진다
    () => svg(`<path d="M-200 26Q62 20 104 58Q112 70 94 78L-200 82Z" fill="#f0808c" ${s()}/><path d="M-200 94L96 90Q128 92 124 112Q114 138 -200 150Z" fill="#f59aa3" ${s()}/><path d="M112 124H132V400H112Z" fill="#f0c668" ${s()}/><path d="M196 400V126L214 104V400Z" fill="#f0c668" ${s()}/><rect x="135" y="126" width="58" height="300" fill="#fff3cf"/>` + air('M40 86H128Q160 88 190 100') + air('M190 100Q226 92 262 74', 'b') + tip(266, 72, -27) + air('M186 102Q164 112 164 176', 'b') + tip(164, 180, 90)),
  ];
  const TXT = [['입꼬리를 옆으로 당겨요', '살짝 웃는 것처럼 입술을 옆으로 당기고 <br>가운데만 조금 열어요'], ['아랫입술에 대요', '파인 홈이 앞을 보게 하고 <br>아랫입술로 구멍을 거의 덮어요'], ['비스듬히 들어요', '허리를 곧게 펴고 <br>단소를 몸에서 비스듬히 벌려요'], ['‘휘’ 하고 살살 불어요', '바람이 단소 안과 밖으로 <br>갈라지면 소리가 나요'], ['이제 불어 봐요', '구멍을 모두 열고 <br>길게 불어요']];
  const HINT = ['입술 가운데를 더 조그맣게 열어요', '단소를 위아래로 조금씩 움직여 봐요', '세게 말고 살살, 길게 불어요', '구멍이 입술 한가운데 있는지 거울을 봐요', '어지러우면 잠깐 쉬었다 해요'];
  const NEED = 1; // 소리를 모두 더해 1초. 처음 부는 아이는 길게 못 이어 분다
  const $ = q => document.querySelector(q); let at = 0, M = null, iv = 0, o = null, run = 0;
  function stop() { run++; clearInterval(iv); if (M) { M.stop(); M = null; } }
  function draw() {
    stop(); const last = at === 4, k = o.me(); $('#blow').innerHTML = `<div class="sheet"><button id="bx">건너뛰기</button><ol class="dots" aria-label="${at + 1}번째, 모두 다섯 장">${TXT.map((_, i) => `<li class="${i === at ? 'on' : i < at ? 'ok' : ''}"></li>`).join('')}</ol>
      <div class="pic p${at}">${last ? `<div class="hd2">${o.hand()}</div><div class="gz"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50"/><circle class="v" cx="60" cy="60" r="50" pathLength="100" transform="rotate(-90 60 60)"/></svg><b>태<em>汰</em></b></div>` : PIC[at](k)}</div>
      <h2>${TXT[at][0]}</h2><p id="bt" role="status">${TXT[at][1]}</p><div class="row">${at ? '<button id="bp">이전</button>' : ''}<button id="bn" class="big">${last ? '불어 보기' : '다음'}</button></div></div>`;
    $('#bx').onclick = done; if (at) $('#bp').onclick = () => { at--; draw(); }; $('#bn').onclick = last ? listen : () => { at++; draw(); };
  }
  function done() { stop(); try { localStorage.dk_blow = '1'; } catch (e) { /* 저장 못 하는 창 */ } o.done(); }
  async function listen() {
    const id = ++run, b = $('#bn'); b.disabled = true; let m; try { m = await o.mic(); } catch (e) { if (id !== run) return; $('#bt').textContent = e.message; b.disabled = false; return; }
    if (id !== run) return m.stop(); /* 허용 창이 떠 있는 사이 건너뛴 경우: 안 막으면 마이크가 켜진 채 남는다 */
    M = m; b.style.visibility = 'hidden'; $('#bt').textContent = '듣고 있어요. 불어 보세요'; let seen = 0, got = 0, prev = 0, same = 0, quiet = 0, low = 0, high = 0, h = 0;
    iv = setInterval(() => {
      const f = M.tr.frames; let on = false;
      // 고른 소리만 센다: 음높이가 0.05초 넘게 그대로일 때. 바람 소리·부스럭거림은 음높이가 튄다
      for (; seen < f.p.length; seen++) { const v = f.p[seen]; if (v && Math.abs(v - prev) < 0.6) same++; else same = 0; prev = v; if (same > 5) { got += DSP.HOP; on = true; if (v < 75.2) low++; else if (v > 86) high++; } }
      $('.gz').classList.toggle('on', on); $('.gz .v').style.strokeDashoffset = 100 - Math.min(100, got / NEED * 100);
      if (got >= NEED) { stop(); o.win(); $('.gz').classList.add('win'); $('#blow h2').textContent = '소리가 났어요!'; $('#bt').textContent = low > high && low > 40 ? '정말 잘했어요. 손가락을 다 떼면 태 소리가 나요' : '정말 잘했어요. 이제 친구랑 놀러 가요'; b.style.visibility = ''; b.disabled = false; b.textContent = '놀러 가기'; b.onclick = done; $('#bx').hidden = true; return; }
      quiet = on ? 0 : quiet + 1; if (on) $('#bt').textContent = '좋아요, 그대로 길게!'; else if (quiet % 45 === 44) $('#bt').textContent = HINT[h++ % HINT.length];
    }, 100);
  }
  window.Blow = { open(x) { o = x; at = 0; draw(); }, stop, get at() { return at; } };
})();
