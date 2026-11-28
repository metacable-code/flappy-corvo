/* Natal nos Jogos do Corvo (NATAL_OK). Carregado no fim de index.html, zen.html, herois.html e Bibliotecas em Guerra.
   Ligado sozinho de 20 de novembro ao Dia de Reis (6 de janeiro); o botão ❄️ do menu liga/desliga à mão.
   - neve por cima de tudo (sem apanhar toques)
   - menu: título de Natal, fio de luzes, botão ❄️
   - Flappy: gorro de Pai Natal em todos os seres, neve em cima das pilhas de livros, pingentes de gelo, chão nevado,
     falas de Natal; música natal.mp3 se existir ao lado do index.html */
(function () {
  'use strict';
  function lsG(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsS(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function epoca(d) {
    const m = d.getMonth() + 1, dia = d.getDate();
    return (m === 11 && dia >= 20) || m === 12 || (m === 1 && dia <= 6);
  }
  const forcado = lsG('natal');
  const ATIVO = forcado === 'on' ? true : forcado === 'off' ? false : epoca(new Date());
  const NO_INDEX = !!document.getElementById('m_flappy');
  window.NATAL = ATIVO;

  /* ---------- botão ❄️ no menu (sempre, para poder ligar/desligar) ---------- */
  if (NO_INDEX) {
    const menu = document.getElementById('menu');
    if (menu) {
      const b = document.createElement('button');
      b.id = 'natalbtn';
      b.textContent = ATIVO ? '❄️ Natal: ligado' : '❄️ Natal: desligado';
      b.style.cssText = 'margin:10px auto 0;display:block;font-size:13px;padding:6px 14px;border-radius:16px;border:1px solid #ffffff55;' +
        'background:' + (ATIVO ? '#b3122e' : '#2a2145') + ';color:#fff;cursor:pointer';
      b.addEventListener('click', function (ev) {
        ev.stopPropagation();
        lsS('natal', ATIVO ? 'off' : 'on');
        location.reload();
      });
      menu.appendChild(b);
    }
  }
  if (!ATIVO) return;

  /* ---------- neve ---------- */
  const zen = /zen\.html/.test(location.pathname);
  const cv = document.createElement('canvas');
  cv.id = 'natal_neve';
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:40';
  document.body.appendChild(cv);
  const nc = cv.getContext('2d');
  let NW = 0, NH = 0;
  const flocos = [];
  function tam() {
    const r = Math.min(window.devicePixelRatio || 1, 2);
    NW = innerWidth; NH = innerHeight;
    cv.width = NW * r; cv.height = NH * r; nc.setTransform(r, 0, 0, r, 0, 0);
  }
  tam(); addEventListener('resize', tam);
  const N = zen ? 45 : 70;
  for (let i = 0; i < N; i++) flocos.push({ x: Math.random() * 1000, y: Math.random() * 1000, r: 0.8 + Math.random() * 2.4, v: 0.25 + Math.random() * 0.8, f: Math.random() * 6.28 });
  function escondido() {  // no index, quando um jogo corre num iframe (que já tem a sua neve), não duplica
    try { return NO_INDEX && typeof GAME !== 'undefined' && (GAME === 'bib' || GAME === 'herois' || GAME === 'zen' || GAME === 'natal'); } catch (e) { return false; }
  }
  let ult = performance.now();
  function neve(ag) {
    const dt = Math.min(3, (ag - ult) / 16.7); ult = ag;
    nc.clearRect(0, 0, NW, NH);
    if (!escondido()) {
      nc.fillStyle = 'rgba(255,255,255,0.85)';
      for (const s of flocos) {
        s.y += s.v * dt * (zen ? 0.6 : 1); s.f += 0.02 * dt;
        const x = ((s.x / 1000) * NW + Math.sin(s.f) * 12 + NW) % NW;
        if (s.y > 1000) { s.y = -10; s.x = Math.random() * 1000; }
        nc.globalAlpha = 0.45 + s.r / 6;
        nc.beginPath(); nc.arc(x, (s.y / 1000) * NH, s.r, 0, 6.283); nc.fill();
      }
      nc.globalAlpha = 1;
    }
    requestAnimationFrame(neve);
  }
  requestAnimationFrame(neve);

  if (!NO_INDEX) return;  // o resto é só do index (menu + Flappy)

  /* ---------- menu: título e fio de luzes ---------- */
  const st = document.createElement('style');
  st.textContent =
    '#menu h1:before{content:"🎄 "}#menu h1:after{content:" 🎄"}' +
    '#menu{max-height:calc(100vh - 16px);overflow-y:auto;touch-action:pan-y;box-sizing:border-box}' +
    '#natal_luzes{display:flex;justify-content:space-between;margin:-4px 6px 6px;height:14px}' +
    '#natal_luzes i{width:9px;height:12px;border-radius:50% 50% 45% 45%;display:block;animation:nl 1.6s infinite}' +
    '#natal_luzes i:nth-child(4n+1){background:#ff3b4e;animation-delay:0s}#natal_luzes i:nth-child(4n+2){background:#ffd25a;animation-delay:.4s}' +
    '#natal_luzes i:nth-child(4n+3){background:#3dd68c;animation-delay:.8s}#natal_luzes i:nth-child(4n){background:#5ab4ff;animation-delay:1.2s}' +
    '@keyframes nl{0%,100%{opacity:1;box-shadow:0 0 8px currentColor}50%{opacity:.35;box-shadow:none}}';
  document.head.appendChild(st);
  const menu = document.getElementById('menu');
  if (menu) {
    const h1 = menu.querySelector('h1'), p = menu.querySelector('p');
    const luz = document.createElement('div'); luz.id = 'natal_luzes';
    for (let i = 0; i < 16; i++) luz.appendChild(document.createElement('i'));
    if (h1) h1.parentNode.insertBefore(luz, h1);
    if (p) p.textContent = 'Edição de Natal · escolhe o jogo';
  }

  /* ---------- botão 🎄 Jogos de Natal (natal.html num iframe, como o Zen) ---------- */
  try {
    const info = document.getElementById('m_info');
    const bt = document.createElement('button');
    bt.className = 'gbtn'; bt.id = 'm_natal';
    bt.innerHTML = '<span class="ge">🎄</span><span><b>Jogos de Natal</b><small>Consoada Express · Árvore de Livros · Bolas de Neve · Calendário do Advento · Amigo Secreto</small></span>';
    bt.style.cssText = 'border-color:#ffd25a;background:linear-gradient(135deg,rgba(122,16,32,.55),rgba(20,70,40,.55))';
    if (info) info.parentNode.insertBefore(bt, info);
    let natFrame = null;
    let musTocava = false;
    const fechar = function () { bibWrap.classList.add('hidden'); if (natFrame) { natFrame.remove(); natFrame = null; } openMenu();
      if (musTocava && typeof MUS !== 'undefined') MUS.play().catch(function () {}); };
    bt.addEventListener('click', function () {
      try { musTocava = typeof MUS !== 'undefined' && !MUS.paused; if (musTocava) MUS.pause(); } catch (e) {}  // os jogos de Natal tem a sua musica
      menuEl.classList.add('hidden'); homeBtn.classList.add('hidden'); GAME = 'natal'; bibWrap.classList.remove('hidden');
      natFrame = document.createElement('iframe'); natFrame.setAttribute('allow', 'autoplay');
      natFrame.src = 'natal.html?v=' + Date.now(); bibWrap.appendChild(natFrame);
    });
    window.addEventListener('message', function (e) {
      const d = e.data; if (!d || !d.natal || !natFrame || e.source !== natFrame.contentWindow) return;
      if (d.natal === 'coins' && d.n > 0 && d.n <= 2000) { WAL.c += d.n | 0; walSave(true); }
      else if (d.natal === 'exit') fechar();
    });
  } catch (e) {}

  /* ---------- música de Natal (natal.mp3 ao lado do index.html, se existir) ---------- */
  try {
    fetch('natal.mp3', { method: 'HEAD' }).then(function (r) {
      if (r.ok && typeof MUS !== 'undefined') { const tocava = !MUS.paused; MUS.src = 'natal.mp3'; if (tocava) MUS.play().catch(function () {}); }
    }).catch(function () {});
  } catch (e) {}

  /* ---------- falas de Natal ---------- */
  try {
    const F = {
      t: ['Ho ho ho! Isso é voar ou é cair da chaminé?', 'O Pai Natal voa com renas e tu nem com asas!', 'Este ano vais ter carvão no sapatinho!',
          'Cuidado com o azevinho!', 'Até o bolo-rei voa melhor do que tu!', '*Foda-se, até as renas voam melhor!', '*Isto é voar ou é a consoada a cair-te mal, caralho?'],
      p: ['{n}! Prenda no sapatinho!', '{n}! Ho ho ho!', '{n}! Mereces uma fatia de bolo-rei!', '*{n}, caralho! Feliz Natal!'],
      rec: ['Recorde de Natal! Um bolo-rei inteiro para ti!'],
      in: ['Feliz Natal! Agora voa, que o bacalhau não espera.']
    };
    for (const id in CHARS) {
      const c = CHARS[id];
      for (const k in F) if (Array.isArray(c[k])) c[k] = c[k].concat(F[k]);
    }
  } catch (e) {}

  /* ---------- gorro de Pai Natal (posição da cabeça descoberta sozinha para cada ser) ---------- */
  const CAB = {};
  function cabeca(id) {
    if (CAB[id] !== undefined) return CAB[id];
    CAB[id] = null;
    try {
      const S = 160, oc = document.createElement('canvas'); oc.width = oc.height = S;
      const c = oc.getContext('2d');
      c.translate(S / 2, S / 2); c.lineCap = 'round'; c.lineJoin = 'round';
      CHARS[id].draw(c, 0, 0, 0);
      const d = c.getImageData(0, 0, S, S).data;
      let topo = -1;
      for (let y = 0; y < S && topo < 0; y++) for (let x = 0; x < S; x++) if (d[(y * S + x) * 4 + 3] > 140) { topo = y; break; }
      if (topo < 0) return null;
      // a cabeça: zona mais alta, preferindo a metade da frente (os seres olham para a direita)
      let sx = 0, n = 0;
      for (let y = topo; y < topo + 8; y++) for (let x = S / 2 - 10; x < S; x++) if (d[(y * S + x) * 4 + 3] > 140) { sx += x; n++; }
      if (!n) for (let y = topo; y < topo + 8; y++) for (let x = 0; x < S; x++) if (d[(y * S + x) * 4 + 3] > 140) { sx += x; n++; }
      CAB[id] = n ? { x: sx / n - S / 2, y: topo - S / 2 } : null;
    } catch (e) { CAB[id] = null; }
    return CAB[id];
  }
  function gorro(c, h) {
    c.save();
    c.translate(h.x, h.y + 6); c.rotate(-0.35);
    c.fillStyle = '#d4142f';
    c.beginPath(); c.moveTo(-9, 0); c.quadraticCurveTo(-3, -16, 9, -19); c.quadraticCurveTo(5, -9, 9, 0); c.closePath(); c.fill();
    c.fillStyle = '#ff4a5f'; c.beginPath(); c.moveTo(-4, -2); c.quadraticCurveTo(0, -12, 7, -16); c.quadraticCurveTo(3, -8, 4, -2); c.closePath(); c.fill();
    c.fillStyle = '#fff';
    c.beginPath(); c.ellipse(0, 0, 11, 4, 0, 0, 6.283); c.fill();
    c.beginPath(); c.arc(10, -19, 3.6, 0, 6.283); c.fill();
    c.restore();
  }
  try {
    const dcOrig = drawChar;
    window.drawChar = function (c, id, x, y, o) {
      dcOrig(c, id, x, y, o);
      if (!CHARS[id]) return;
      const h = cabeca(id);
      if (!h) return;
      c.save(); c.globalAlpha = o.a == null ? 1 : o.a;
      c.translate(x, y); c.rotate(o.rot || 0); c.scale(o.s, o.s);
      gorro(c, h);
      c.restore();
    };
  } catch (e) {}

  /* ---------- livros com neve e pingentes ---------- */
  try {
    const dpOrig = drawPipe;
    window.drawPipe = function (p) {
      dpOrig(p);
      const x0 = p.x + 2, w = PW - 4;
      const yb = p.gapY + p.gap / 2, yt = p.gapY - p.gap / 2;
      ctx.fillStyle = '#f4f8ff';
      ctx.beginPath(); ctx.moveTo(x0, yb + 2);
      for (let i = 0; i <= 6; i++) ctx.quadraticCurveTo(x0 + w * (i - 0.5) / 6, yb - 7 - (i % 2) * 3, x0 + w * i / 6, yb - 1);
      ctx.lineTo(x0 + w, yb + 3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(200,230,255,.9)';
      for (let i = 0; i < 6; i++) {
        const ix = x0 + 4 + i * (w - 8) / 5, L = 5 + ((i * 7 + (p.x | 0)) % 9);
        ctx.beginPath(); ctx.moveTo(ix - 3, yt); ctx.lineTo(ix + 3, yt); ctx.lineTo(ix, yt + L); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#f4f8ff'; ctx.fillRect(x0, yt - 3, w, 4);
    };
  } catch (e) {}

  /* ---------- chão com neve ---------- */
  try {
    const dgOrig = drawGround;
    window.drawGround = function () {
      dgOrig();
      const y = H - GROUND, o = (typeof scroll === 'number' ? scroll : 0) % 40;
      ctx.fillStyle = '#eef4ff';
      ctx.beginPath(); ctx.moveTo(0, y + 6);
      for (let x = -o; x <= W + 40; x += 20) ctx.quadraticCurveTo(x + 10, y - 5 - ((x / 20) % 2 ? 2 : 0), x + 20, y + 1);
      ctx.lineTo(W, y + 8); ctx.lineTo(0, y + 8); ctx.closePath(); ctx.fill();
    };
  } catch (e) {}
})();
