/* =====================================================================
   HERÓIS DE PAPEL · ARENA (estilo Brawl Stars) — ARENA_OK
   Carregado no fim do herois.html. Usa os heróis, sprites e gravação (SV) do jogo.
   - 🥊 Recolha de Páginas 3v3 contra bots (joystick + disparar + super)
   - 👹 Raid do Grupo: um chefe por semana com vida partilhada pelo grupo (servidor do Corvo)
   - 🎴 Cartas e equipamento (arma, escudo, amuleto, gorro) com raridades
   - 🎄 Evento de Natal: Árvore de presentes
   ===================================================================== */
(function () {
'use strict';
const API = 'https://rxbot-production-0047.up.railway.app';
const TILE = 40, MW = 15, MH = 26, WW = MW * TILE, WH = MH * TILE;
const rnd = (a, b) => a + Math.random() * (b - a);
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const chat = () => { try { return (TG && TG.initDataUnsafe && TG.initDataUnsafe.start_param) || ''; } catch (e) { return ''; } };

/* ---------------- gravação extra ---------------- */
SV.eq = SV.eq || {}; SV.inv = SV.inv || []; SV.tr = SV.tr || {}; SV.nat = SV.nat || { pts: 0, ab: [], neve: 0 }; SV.iid = SV.iid || 1;

/* ---------------- equipamento ---------------- */
const RAR = [{ n: 'Comum', c: '#b9c2cf', p: [4, 8], pg: 10 }, { n: 'Rara', c: '#4fa3ff', p: [9, 15], pg: 30 },
             { n: 'Lendária', c: '#c77dff', p: [16, 25], pg: 90 }, { n: 'Mítica', c: '#ff4fa3', p: [28, 40], pg: 300 }];
const SLOT = { arma: '🗡️', escudo: '🛡️', amuleto: '📿', gorro: '🎅' };
const NOMES = {
  arma: [['Corta-Papel', 'Pena de Ganso', 'Régua de Madeira'], ['Lança de Rocinante', 'Espadim de Bolso', 'Pena de Aço'],
         ['Espada de Camões', 'Arpão do Nautilus', 'Bengala de Baker Street'], ['Tridente do Adamastor', 'Lâmina do Ex-Libris']],
  escudo: [['Capa Mole', 'Lombada Velha', 'Cartão de Leitor'], ['Capa Dura', 'Escudo de Pergaminho', 'Encadernação Reforçada'],
           ['Escudo de Mafra', 'Couraça de Couro Gravado'], ['Égide da Torre do Tombo', 'Muralha de Alexandria']],
  amuleto: [['Marcador de Papel', 'Clipe Dourado', 'Post-it da Sorte'], ['Marcador de Prata', 'Ex-Libris de Bronze', 'Lupa de Bolso'],
            ['Relógio do Coelho Branco', 'Monóculo de Holmes', 'Ampulheta do Tejo'], ['Coração de Pégaso', 'Olho do Corvo']]
};
const GELO = ['Espada de Gelo Eterno', 'Arco do Inverno', 'Lança de Gelo do Adamastor'];
function novoItem(slot, r, nome) {
  const p = RAR[r].p, v = Math.round(rnd(p[0], p[1]));
  const it = { i: SV.iid++, s: slot, r, n: nome || NOMES[slot][r][Math.floor(Math.random() * NOMES[slot][r].length)], a: 0, h: 0 };
  if (slot === 'arma') it.a = v; else if (slot === 'escudo') it.h = v; else { it.a = Math.round(v * .6); it.h = Math.round(v * .6); }
  return it;
}
function sorteia(odds) { let s = Math.random() * 100; for (let r = 0; r < 4; r++) { s -= odds[r]; if (s < 0) return r; } return 0; }
const ODDS = { normal: [60, 28, 10, 2], rara: [0, 70, 25, 5], lend: [0, 0, 85, 15], mitica: [0, 0, 0, 100], raid: [0, 55, 35, 10] };
function bonus(id) {
  const e = SV.eq[id] || {}; let a = 0, h = 0;
  for (const s in e) { const it = SV.inv.find(x => x.i === e[s]); if (it) { a += it.a; h += it.h; } }
  return { a: a / 100, h: h / 100 };
}
// as batalhas e a aventura antigas tambem ficam com o equipamento
const _mk = window.mkHero, _re = window.restat;
window.mkHero = function (id, star) { const h = _mk(id, star), b = bonus(id); h.max = Math.round(h.max * (1 + b.h)); h.hp = h.max; h.atkBase *= 1 + b.a; return h; };
window.restat = function (h) { _re(h); const b = bonus(h.id), r = h.hp / h.max; h.max = Math.round(h.max * (1 + b.h)); h.hp = Math.max(1, Math.round(h.max * r)); h.atkBase *= 1 + b.a; };

/* ---------------- ecrãs extra (dentro do #wrap, à escala do jogo) ---------------- */
const css = document.createElement('style');
css.textContent = `
.xo{position:absolute;inset:0;z-index:20;display:flex;flex-direction:column;align-items:center;padding:14px 12px;overflow-y:auto;touch-action:pan-y;
  background:linear-gradient(180deg,rgba(18,10,36,.88),rgba(18,10,36,.96))}
.xo .ttl{font-family:Bangers,Impact;font-size:40px;color:var(--gold);-webkit-text-stroke:2px var(--ink);text-shadow:3px 3px 0 var(--ink);text-align:center;margin:4px 0}
.xo .sb{color:#fff;font-weight:800;font-size:14px;text-align:center;margin:2px 0 8px;opacity:.9}
.xo .card{color:var(--ink)}
.cartas{display:flex;gap:10px;justify-content:center;margin:12px 0;perspective:800px}
.ct{width:104px;height:150px;border:3px solid var(--ink);border-radius:14px;box-shadow:0 5px 0 var(--ink);cursor:pointer;position:relative;transform-style:preserve-3d;transition:transform .5s}
.ct .f,.ct .b{position:absolute;inset:0;border-radius:11px;backface-visibility:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:6px;box-sizing:border-box}
.ct .b{background:repeating-linear-gradient(45deg,#3a1f5c,#3a1f5c 8px,#2a1645 8px,#2a1645 16px);font-family:Bangers,Impact;font-size:44px;color:var(--gold)}
.ct .f{transform:rotateY(180deg);background:#fff;font-weight:800;font-size:12px}
.ct .f .e{font-size:34px}.ct .f .r{font-family:Bangers,Impact;font-size:18px;letter-spacing:1px}
.ct.vira{transform:rotateY(180deg)}.ct.off{opacity:.45}
.ct.r3 .f{background:linear-gradient(160deg,#fff,#ffd0ea);box-shadow:0 0 22px #ff4fa3}.ct.r2 .f{background:linear-gradient(160deg,#fff,#ecd8ff)}
.odds{font-size:11px;color:#fff;opacity:.8;text-align:center}
.eqr{display:flex;gap:5px;margin-top:5px;flex-wrap:wrap}
.eqr .sl{font-size:13px;font-weight:800;border:2px solid var(--ink);border-radius:9px;padding:2px 6px;background:#fff;cursor:pointer;font-family:Nunito,system-ui}
.it{display:flex;align-items:center;gap:8px;padding:7px;border:3px solid var(--ink);border-radius:12px;margin:5px 0;background:#fff;font-weight:800;font-size:14px}
.it .e{font-size:26px}.it small{display:block;font-weight:700;opacity:.75;font-size:12px}
.it button{font-size:15px;padding:4px 8px;margin:0 0 0 4px;box-shadow:0 3px 0 var(--ink)}
.arv{position:relative;width:340px;height:420px;margin:6px auto}
.pr{position:absolute;width:52px;height:52px;margin:-26px 0 0 -26px;border-radius:12px;border:3px solid var(--ink);display:flex;align-items:center;justify-content:center;
  font-size:26px;background:#fff;box-shadow:0 3px 0 var(--ink);cursor:pointer}
.pr.lk{filter:grayscale(1);opacity:.6}.pr.ok{background:var(--gold);animation:pulsa 1s infinite}.pr.ab{background:#7be07b;opacity:.75}
.pr small{position:absolute;bottom:-17px;font-size:11px;font-weight:800;color:#fff;text-shadow:0 1px 0 #000;white-space:nowrap}
@keyframes pulsa{50%{transform:scale(1.1)}}
.bar{width:100%;max-width:372px;height:18px;border:3px solid var(--ink);border-radius:10px;background:#3a1f2a;overflow:hidden;margin:6px 0}
.bar i{display:block;height:100%;background:linear-gradient(90deg,#ff4f5f,#ffb03d)}
.tp{width:100%;max-width:372px;color:#fff;font-weight:800;font-size:14px}
.tp div{display:flex;justify-content:space-between;padding:3px 6px;border-bottom:1px solid rgba(255,255,255,.12)}
`;
document.head.appendChild(css);
let XO = null;
function abrirXO() { fecharXO(); XO = document.createElement('div'); XO.className = 'xo'; $('wrap').appendChild(XO); return XO; }
function fecharXO() { if (XO) { XO.remove(); XO = null; } }
function el(tag, cls, txt, pai) { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; if (pai) pai.appendChild(e); return e; }
function btn(txt, cls, fn, pai) { const b = el('button', cls, txt, pai); b.onclick = fn; return b; }

/* ---------------- cartas (Starr Drop dos livros) ---------------- */
function abrirCartas(odds, titulo, depois, so1) {
  const o = abrirXO();
  el('div', 'ttl', titulo || '🎴 Escolhe uma carta', o);
  el('div', 'odds', 'Comum ' + odds[0] + '% · Rara ' + odds[1] + '% · Lendária ' + odds[2] + '% · Mítica ' + odds[3] + '%', o);
  const box = el('div', 'cartas', null, o), its = [];
  for (let k = 0; k < (so1 ? 1 : 3); k++) {
    const slot = ['arma', 'escudo', 'amuleto'][Math.floor(Math.random() * 3)], it = novoItem(slot, sorteia(odds));
    its.push(it);
    const c = el('div', 'ct r' + it.r, null, box), b = el('div', 'b', '?', c), f = el('div', 'f', null, c);
    el('div', 'e', SLOT[it.s], f); const r = el('div', 'r', RAR[it.r].n, f); r.style.color = RAR[it.r].c;
    el('div', null, it.n, f); el('div', null, (it.a ? '+' + it.a + '% ataque ' : '') + (it.h ? '+' + it.h + '% vida' : ''), f);
    c.onclick = () => {
      if (box.dataset.ok) return; box.dataset.ok = 1;
      SV.inv.push(it); if (SV.inv.length > 80) SV.inv.splice(SV.inv.findIndex(x => !Object.values(SV.eq).some(e => Object.values(e).includes(x.i))), 1);
      save(); c.classList.add('vira'); try { it.r >= 2 ? SFX.win() : SFX.card(); } catch (e) {}
      setTimeout(() => box.querySelectorAll('.ct').forEach(x => { if (x !== c) x.classList.add('vira', 'off'); }), 500);
      setTimeout(() => { el('div', 'sb', '📦 Guardado na estante. Equipa em 🦸 Heróis.', o); btn('✔ Continuar', 'big', () => { fecharXO(); if (depois) depois(); }, o); }, 900);
    };
  }
}

/* ---------------- ecrã dos heróis: equipamento ---------------- */
const _rh = window.renderHeroes;
window.renderHeroes = function () {
  _rh();
  const cards = $('hList').querySelectorAll('.card.hero');
  ORDER.forEach((id, k) => {
    if (!SV.u[id] || !cards[k]) return;
    const box = cards[k].querySelector('.i'), row = el('div', 'eqr', null, box), e = SV.eq[id] || {};
    const tr = el('span', 'sl', '🏆 ' + (SV.tr[id] || 0), row); tr.style.cursor = 'default';
    ['arma', 'escudo', 'amuleto'].concat(SV.inv.some(x => x.s === 'gorro') ? ['gorro'] : []).forEach(s => {
      const it = SV.inv.find(x => x.i === e[s]);
      const b = el('span', 'sl', SLOT[s] + (it ? ' ' + (it.a ? '+' + it.a + '%⚔' : '') + (it.h ? '+' + it.h + '%❤' : '') : ' —'), row);
      if (it) b.style.borderColor = RAR[it.r].c, b.style.background = '#fffaf0';
      b.onclick = () => escolherItem(id, s);
    });
  });
};
function escolherItem(id, s) {
  const o = abrirXO();
  el('div', 'ttl', SLOT[s] + ' ' + HD[id].n, o);
  const lst = SV.inv.filter(x => x.s === s).sort((a, b) => b.r - a.r || (b.a + b.h) - (a.a + a.h));
  if (!lst.length) el('div', 'sb', 'Ainda não tens nada para este lugar. Ganha cartas na Arena, na Raid e no Evento de Natal.', o);
  lst.forEach(it => {
    const d = el('div', 'it', null, o); d.style.maxWidth = '372px'; d.style.width = '100%';
    el('span', 'e', SLOT[s], d); const t = el('div', null, null, d); t.style.flex = '1';
    const nm = el('div', null, it.n, t); nm.style.color = it.r >= 2 ? RAR[it.r].c : 'var(--ink)';
    const dono = Object.keys(SV.eq).find(h => SV.eq[h][s] === it.i);
    el('small', null, RAR[it.r].n + ' · ' + (it.a ? '+' + it.a + '% ataque ' : '') + (it.h ? '+' + it.h + '% vida' : '') + (dono ? ' · com ' + HD[dono].n : ''), t);
    const eq = (SV.eq[id] || {})[s] === it.i;
    btn(eq ? 'Tirar' : 'Equipar', '', () => { SV.eq[id] = SV.eq[id] || {}; if (eq) delete SV.eq[id][s]; else { Object.keys(SV.eq).forEach(h => { if (SV.eq[h][s] === it.i) delete SV.eq[h][s]; }); SV.eq[id][s] = it.i; } save(); escolherItem(id, s); }, d);
    if (!dono && it.s !== 'gorro') btn('📜' + RAR[it.r].pg, '', () => { SV.inv = SV.inv.filter(x => x.i !== it.i); SV.p += RAR[it.r].pg; save(); escolherItem(id, s); }, d);
  });
  btn('✔ Feito', 'big', () => { fecharXO(); renderHeroes(); }, o);
}

/* ---------------- início: botões novos ---------------- */
const _rhome = window.renderHome;
window.renderHome = function () {
  _rhome();
  if (!$('bArena')) {
    const play = $('bPlay');
    const a = el('button', 'big', '🥊 Arena 3v3'); a.id = 'bArena'; a.style.background = '#ffb02e'; a.style.color = 'var(--ink)';
    a.onclick = () => escolherHeroi('arena'); play.parentNode.insertBefore(a, play);
    const row = el('div', 'row'); row.id = 'xRow';
    const r1 = btn('👹 Raid', '', () => abrirRaid(), row); r1.style.background = '#ff4f5f'; r1.style.color = '#fff';
    if (natalAtivo()) { const r2 = btn('🎄 Natal', '', () => abrirNatal(), row); r2.style.background = '#2f8a45'; r2.style.color = '#fff'; }
    $('bAdv').parentNode.insertBefore(row, $('bAdv').nextSibling);
  }
  const tot = Object.values(SV.tr).reduce((a, b) => a + b, 0);
  $('hNote').textContent = '🏆 ' + tot + ' troféus · ' + $('hNote').textContent;
};

/* ======================= ARENA ======================= */
/* mapa 15x26: '#' estante (parede), 'g' arbusto (esconde), 'M' mina de páginas, 'b'/'r' entradas das equipas */
const MAPA_GEM = [
  '...g.......g...',
  '..r.........r..',
  '.......r.......',
  '..##.......##..',
  '.......#.......',
  'gg...........gg',
  'gg...##.##...gg',
  '.......g.......',
  '.#.....g.....#.',
  '.#...........#.',
  '...gg.....gg...',
  '...gg.###.gg...',
  '.......M.......',
  '...............',
  '...gg.###.gg...',
  '...gg.....gg...',
  '.#...........#.',
  '.#.....g.....#.',
  '.......g.......',
  'gg...##.##...gg',
  'gg...........gg',
  '.......#.......',
  '..##.......##..',
  '.......b.......',
  '..b.........b..',
  '...g.......g...'];
const MAPA_RAID = [
  '...............','.g...........g.','...............','...............','..#.........#..','..#.........#..',
  '...............','...............','.......M.......','...............','...............','.gg.........gg.','...............',
  '...............','...............','..#.........#..','..#.........#..','...............','...............','...............',
  '...............','.g...........g.','...............','.......b.......','..b.........b..','...............'];
let MAPA = MAPA_GEM, GRID = MAPA_GEM.map(l => [...l]);
const MURO = (cx, cy) => cx < 0 || cy < 0 || cx >= MW || cy >= MH || GRID[cy][cx] === '#';
const ARB = (x, y) => { const cx = Math.floor(x / TILE), cy = Math.floor(y / TILE); return cx >= 0 && cy >= 0 && cx < MW && cy < MH && GRID[cy][cx] === 'g'; };
function solido(x, y, r) {
  for (const [dx, dy] of [[-r, -r], [r, -r], [-r, r], [r, r], [0, 0]]) if (MURO(Math.floor((x + dx) / TILE), Math.floor((y + dy) / TILE))) return true;
  return false;
}
function spawns(t) { const s = []; MAPA.forEach((l, y) => [...l].forEach((c, x) => { if (c === t) s.push({ x: x * TILE + TILE / 2, y: y * TILE + TILE / 2 }); })); return s; }
let MINA = spawns('M')[0];
/* kits (números à Brawl) */
const KIT = {
  quixote:  { hp: 4200, dmg: 420, n: 3, spr: .2, rng: 165, v: 520, rl: 1.1, cd: .45, am: 3, spd: 155, fall: 'perto', forma: 'cone', sp: 'Carga contra moinhos', sup: 'dash',
              gd: 'Escudo de Rocinante', gdt: 'metade do dano durante 2,5 s', est: 'Elmo de Mambrino', estt: 'levas menos 15% de dano' },
  holmes:   { hp: 2600, dmg: 1500, n: 1, spr: 0, rng: 450, v: 820, rl: 2.1, cd: .6, am: 1, spd: 165, fall: 'longe', forma: 'linha', sp: 'Elementar!', sup: 'pierce',
              gd: 'Lupa', gdt: 'revela os arbustos e marca quem está perto', est: 'Método Dedutivo', estt: 'marcados levam +50% em vez de +30%' },
  dracula:  { hp: 3400, dmg: 520, n: 2, spr: .14, rng: 280, v: 560, rl: 1.3, cd: .45, am: 3, ls: .4, spd: 160, forma: 'cone', sp: 'Sede de sangue', sup: 'swarm',
              gd: 'Névoa', gdt: 'salta para onde andas e cura 600', est: 'Sangue Nobre', estt: 'rouba 55% do dano' },
  alice:    { hp: 2500, dmg: 780, n: 1, spr: 0, rng: 340, v: 600, rl: 1.4, cd: .5, am: 3, slow: 1.2, spd: 170, forma: 'linha', sp: 'Bebe-me!', sup: 'shrink',
              gd: 'Come-me', gdt: 'cura 30% e corre mais 3 s', est: 'Chá Maluco', estt: 'os tiros abrandam o dobro do tempo' },
  nemo:     { hp: 2800, dmg: 950, n: 1, spr: 0, rng: 390, v: 560, rl: 1.6, cd: .55, am: 3, pierce: 1, spd: 150, forma: 'linha', sp: 'Torpedo', sup: 'torpedo',
              gd: 'Mina do Nautilus', gdt: 'mina que rebenta quando passa um inimigo', est: 'Casco Reforçado', estt: '+15% de vida' },
  adamastor:{ hp: 4800, dmg: 1000, n: 1, spr: 0, rng: 300, v: 0, rl: 1.8, cd: .7, am: 3, lob: 1, aoe: 62, spd: 135, forma: 'arco', sp: 'Tormenta', sup: 'storm',
              gd: 'Rugido do Cabo', gdt: 'empurra e abranda quem está perto', est: 'Gigante das Ondas', estt: 'área dos ataques +25%' }
};
const ESTRELA_NV = 5, ZOOM = .82;
const SOM = { quixote: [260, 'square', 120], holmes: [900, 'triangle', 300], dracula: [420, 'sawtooth', 200], alice: [1100, 'sine', 1500], nemo: [200, 'sine', 60], adamastor: [110, 'sawtooth', 50] };
function som(b, sup) { if (b.bot && dist(b, A.eu) > 380) return; try { if (sup) SFX.sp(); else { const q = SOM[b.id]; beep(q[0], .09, q[1], b.bot ? .015 : .035, q[2]); } } catch (e) {} }
let vibT = 0;
function vibra(k) { const n = performance.now(); if (n - vibT < 90) return; vibT = n; try { TG && TG.HapticFeedback && TG.HapticFeedback.impactOccurred(k); } catch (e) {} }
const VEL = 150;   // velocidade a andar (px/s)
let A = null;      // estado da partida
function nivelMul(id) { return lvlMul(SV.u[id] || 1); }
function mkB(id, team, bot, pos, lv) {
  const k = KIT[id], b = team === 'b' ? bonus(id) : { a: 0, h: 0 }; lv = lv || SV.u[id] || 1; const m = lvlMul(lv), est = lv >= ESTRELA_NV;
  const hp = Math.round(k.hp * m * (1 + b.h) * (est && id === 'nemo' ? 1.15 : 1));
  return { id, team, bot, lv, est, x: pos.x, y: pos.y, sp0: pos, hp, max: hp, dmg: k.dmg * m * (1 + b.a), k, ammo: k.am, rl: 0, cd: 0, sup: 0, pg: 0, dead: 0, resp: 0, idle: 0, inv: 2,
           gad: 3, gadT: 0, escudo: 0, rapido: 0, walk: 0, flip: team === 'r', aT: null, hurt: 0, slow: 0, shrink: 0, mark: 0, ai: { t: 0, path: null, err: .12, react: .45, ve: 0 } };
}
function escolherHeroi(modo) {
  const ids = ORDER.filter(i => SV.u[i]);
  const o = abrirXO();
  el('div', 'ttl', modo === 'raid' ? '👹 Quem vai à raid?' : '🥊 Escolhe o teu herói', o);
  el('div', 'sb', modo === 'raid' ? 'Tu e dois aliados contra o chefe. 90 segundos para fazer o máximo de dano.' : 'Recolha de Páginas · 3 contra 3 · junta 10 páginas e aguenta 15 segundos', o);
  ids.forEach(id => {
    const d = el('div', 'it', null, o); d.style.maxWidth = '372px'; d.style.width = '100%'; d.style.cursor = 'pointer';
    d.appendChild(portrait(id, 52)); const t = el('div', null, null, d); t.style.flex = '1';
    el('div', null, HD[id].n + ' · Nv ' + (SV.u[id] || 1) + ' · 🏆 ' + (SV.tr[id] || 0), t);
    el('small', null, HD[id].role + ' · Super: ' + KIT[id].sp, t);
    el('small', null, '🟢 ' + KIT[id].gd + ': ' + KIT[id].gdt, t);
    el('small', null, '⭐ ' + KIT[id].est + ': ' + KIT[id].estt + ((SV.u[id] || 1) >= ESTRELA_NV ? ' ✔' : ' (Nv ' + ESTRELA_NV + ')'), t);
    d.onclick = () => { fecharXO(); lsSet('arena_heroi', id); modo === 'raid' ? comecar(id, 'raid') : comecar(id, 'gem'); };
  });
  btn('↩ Voltar', '', fecharXO, o);
}
function comecar(id, modo) {
  const outros = ORDER.filter(i => i !== id), rand = () => outros.splice(Math.floor(Math.random() * outros.length), 1)[0];
  MAPA = modo === 'raid' ? MAPA_RAID : MAPA_GEM; GRID = MAPA.map(l => [...l]); MINA = spawns('M')[0];
  const sb = spawns('b'), sr = spawns('r');
  A = { modo, t: 0, fim: modo === 'raid' ? 90 : 150, br: [], bal: [], pg: [], fx: [], tx: [], cd: 0, cdTeam: null, mina: 3, res: null, dano: 0,
        cam: { x: 0, y: 0 }, minas: [], revela: 0, revelaR: 0, joy: null, mira: null, supMira: null, shake: 0 };
  const eu = mkB(id, 'b', false, sb[0]); A.eu = eu; A.br.push(eu);
  if (modo === 'raid') {
    [rand(), rand()].forEach((x, i) => A.br.push(mkB(x, 'b', true, sb[i + 1])));
    criarChefe();
  } else {
    [rand(), rand()].forEach((x, i) => A.br.push(mkB(x, 'b', true, sb[i + 1])));
    const os = ORDER.slice().sort(() => Math.random() - .5).slice(0, 3);
    os.forEach((x, i) => A.br.push(mkB(x, 'r', true, sr[i], Math.max(1, Math.round((SV.u[id] || 1) + rnd(-1, 1))))));
  }
  const dif = cl(Object.values(SV.tr).reduce((p, q) => p + q, 0) / 400, 0, 1);
  A.br.forEach(b => { if (b.bot) { b.ai.err = (b.team === 'r' ? .2 : .14) - .12 * dif; b.ai.react = .65 - .35 * dif; } });
  R = null; MODE = 'arena'; showScr(null);
}
/* ---------------- chefe da raid ---------------- */
const CHEFES = [{ t: 'traca', n: 'Traça-Rainha' }, { t: 'bolor', n: 'Bolor Ancestral' }, { t: 'rato', n: 'Rato-Mor do Arquivo' },
                { t: 'censor', n: 'O Grande Censor' }, { t: 'queimador', n: 'Queimador-Mor' }, { t: 'sombra', n: 'O Esquecimento' }];
let RAIDINFO = null;
function criarChefe() {
  const c = CHEFES[(RAIDINFO && RAIDINFO.boss && RAIDINFO.boss.k != null) ? RAIDINFO.boss.k % 6 : semana() % 6];
  A.chefe = { type: c.t, n: c.n, x: MINA.x, y: MINA.y, hp: 1e9, max: 1e9, atkT: 2, slamT: 5, sumT: 12, alvo: null, vel: 52, aT: 0, hitT: 0, flip: false, kb: 0, walk: 0, seed: 1, size: 2.4, boss: true, shrinkT: 0, markT: 0 };
}
function semana() { const d = new Date(), j = new Date(d.getFullYear(), 0, 1); return Math.floor(((d - j) / 864e5 + j.getDay()) / 7); }

/* ---------------- disparos ---------------- */
function partir(x, y, r) {
  let n = 0;
  for (let cy = 0; cy < MH; cy++) for (let cx = 0; cx < MW; cx++) if (GRID[cy][cx] === '#' && Math.hypot(cx * TILE + TILE / 2 - x, cy * TILE + TILE / 2 - y) < r + 20) {
    GRID[cy][cx] = '.'; n++; A.fx.push({ k: 'puf', x: cx * TILE + TILE / 2, y: cy * TILE + TILE / 2, t: 0, life: .5, cor: '#7a4a22' }); }
  if (n) { A.shake = 8; try { SFX.boom(); } catch (e) {} }
}
function disparar(b, ang, sup, d) {
  const k = b.k;
  if (!sup && (b.ammo < 1 || b.cd > 0)) return false;
  b.aT = 0; b.idle = 0; b.inv = 0; b.flip = Math.cos(ang) < 0;
  const ox = b.x + Math.cos(ang) * 14, oy = b.y - 18 + Math.sin(ang) * 14;
  som(b, sup);
  if (sup) {
    b.sup = 0; if (b === A.eu) vibra('heavy');
    if (k.sup === 'dash') { b.dash = { a: ang, t: .32, hit: new Set() }; return true; }
    if (k.sup === 'pierce') { bala(b, ox, oy, ang, 1100, 520, b.dmg * 1.8, { pierce: 1, parte: 1, mark: 4, big: 1, cor: '#ffc83d' }); return true; }
    if (k.sup === 'torpedo') { bala(b, ox, oy, ang, 520, 480, b.dmg * 2.6, { pierce: 1, parte: 1, big: 2, cor: '#4fd1ff' }); return true; }
    const dd = cl(d == null ? 260 : d, 40, 300), alvo = { x: b.x + Math.cos(ang) * dd, y: b.y + Math.sin(ang) * dd };
    if (k.sup === 'swarm') { area(b, alvo, 115, b.dmg * 2.6, { heal: 900, cor: '#b3203a' }); return true; }
    if (k.sup === 'shrink') { area(b, alvo, 125, b.dmg * .6, { shrink: 4, slow: 2.5, cor: '#f2c84b' }); return true; }
    if (k.sup === 'storm') { area(b, alvo, 145, b.dmg * 1.9, { slow: 2, cor: '#6f8fa6', storm: 1 }); partir(alvo.x, alvo.y, 60); return true; }
    return true;
  }
  b.ammo -= 1; b.cd = k.cd;
  if (k.lob) { const dd = cl(d == null ? k.rng * .85 : d, 40, k.rng), alvo = { x: b.x + Math.cos(ang) * dd, y: b.y + Math.sin(ang) * dd };
    A.bal.push({ lob: 1, o: b, team: b.team, sx: b.x, sy: b.y - 20, x: b.x, y: b.y, tx: alvo.x, ty: alvo.y, t: 0, T: .65, dmg: b.dmg, aoe: k.aoe * (b.est && b.id === 'adamastor' ? 1.25 : 1) }); return true; }
  for (let i = 0; i < k.n; i++) {
    const a = ang + (k.n > 1 ? (i - (k.n - 1) / 2) * k.spr : 0) + (b.id === 'dracula' ? rnd(-.04, .04) : 0);
    bala(b, ox, oy, a, k.v, k.rng, b.dmg, { fall: k.fall, pierce: k.pierce, slow: k.slow, ls: k.ls, cor: { quixote: '#d8dde6', holmes: '#ffe9a8', dracula: '#7a0f24', alice: '#ff8fd0', nemo: '#7fd8ff' }[b.id] });
  }
  return true;
}
function gadget(b) {
  if (!A || b.dead || b.gad < 1 || b.gadT > 0) return;
  b.gad--; b.gadT = 5; b.idle = 0; b.inv = 0;
  A.fx.push({ k: 'puf', x: b.x, y: b.y - 20, t: 0, life: .5, cor: '#7be07b' }); if (b === A.eu) vibra('medium');
  txt2(b.x, b.y - 90, b.k.gd + '!', '#7be07b', 1);
  switch (b.id) {
    case 'quixote': b.escudo = 2.5; break;
    case 'holmes': if (b.team === 'b') A.revela = 5; else A.revelaR = 5; alvosDe(b.team).forEach(e => { if (e !== A.chefe && dist(b, e) < 350) e.mark = 3; }); break;
    case 'dracula': { const a = b.vx || b.vy ? Math.atan2(b.vy, b.vx) : (b.flip ? Math.PI : 0);
      for (let i = 0; i < 12; i++) { const nx = b.x + Math.cos(a) * 12, ny = b.y + Math.sin(a) * 12; if (solido(nx, ny, 12)) break; b.x = nx; b.y = ny; }
      b.hp = Math.min(b.max, b.hp + 600); break; }
    case 'alice': b.hp = Math.min(b.max, b.hp + b.max * .3); b.rapido = 3; break;
    case 'nemo': A.minas.push({ x: b.x, y: b.y, team: b.team, o: b, t: 0 }); break;
    case 'adamastor': A.fx.push({ k: 'area', x: b.x, y: b.y, r: 130, t: 0, life: .5, cor: '#6f8fa6' });
      alvosDe(b.team).forEach(e => { if (e === A.chefe || dist(b, e) > 130) return; const a = Math.atan2(e.y - b.y, e.x - b.x);
        for (let i = 0; i < 8; i++) { const nx = e.x + Math.cos(a) * 10, ny = e.y + Math.sin(a) * 10; if (solido(nx, ny, 12)) break; e.x = nx; e.y = ny; } e.slow = 1.5; }); break;
  }
}
function bala(b, x, y, a, v, rng, dmg, o) { A.bal.push(Object.assign({ o: b, team: b.team, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, left: rng, rng0: rng, dmg, hit: new Set() }, o)); }
function area(b, p, r, dmg, o) {
  A.fx.push({ k: 'area', x: p.x, y: p.y, r, t: 0, life: .7, cor: o.cor, storm: o.storm });
  alvosDe(b.team).forEach(e => { if (Math.hypot(e.x - p.x, e.y - p.y) < r + 14) ferir(e, dmg, b, o); });
  if (o.heal) A.br.filter(x => x.team === b.team && !x.dead).forEach(x => { x.hp = Math.min(x.max, x.hp + o.heal); txt2(x.x, x.y - 50, '+' + o.heal, '#7be07b'); });
}
function alvosDe(team) { const l = A.br.filter(x => x.team !== team && !x.dead); if (A.chefe && team === 'b') l.push(A.chefe); return l; }
function ferir(e, dmg, b, o) {
  o = o || {};
  if (e.inv > 0 || e.dead) return;
  if (e.mark > 0) dmg *= (b && b.id === 'holmes' && b.est) ? 1.5 : 1.3;
  if (e.shrink > 0) dmg *= 1.3;
  if (o.mul) dmg *= o.mul;
  if (e.escudo > 0) dmg *= .5; if (e.id === 'quixote' && e.est) dmg *= .85;
  dmg = Math.round(dmg);
  const forte = o.mul > 1.1;
  if (e === A.chefe) { A.dano += dmg; e.hitT = .1; txt2(e.x + rnd(-20, 20), e.y - 90, dmg, '#ffc83d', forte); if (b) b.sup = Math.min(100, b.sup + 9); if (b === A.eu) vibra('light'); return; }
  e.hp -= dmg; e.hurt = .15; e.idle = 0;
  if (o.slow) e.slow = Math.max(e.slow, o.slow * (b && b.id === 'alice' && b.est ? 2 : 1));
  if (o.shrink) e.shrink = o.shrink; if (o.mark) e.mark = o.mark;
  if (o.kx != null) { const nx = e.x + o.kx * 8, ny = e.y + o.ky * 8; if (!solido(nx, ny, 12)) { e.x = cl(nx, 14, WW - 14); e.y = cl(ny, 14, WH - 14); } }
  txt2(e.x + rnd(-10, 10), e.y - 62, dmg, e === A.eu ? '#ff6b6b' : forte ? '#ffc83d' : '#fff', forte);
  if (e === A.eu) vibra('medium'); else if (b === A.eu) vibra('light');
  if (b) { b.sup = Math.min(100, b.sup + (b.id === 'holmes' ? 34 : b.id === 'quixote' ? 12 : 22)); if (o.ls) b.hp = Math.min(b.max, b.hp + dmg * (b.id === 'dracula' && b.est ? .55 : o.ls)); }
  if (e.hp <= 0) morrer(e, b);
}
function morrer(e, b) {
  e.dead = 1; e.hp = 0; e.resp = A.modo === 'raid' ? 5 : 4;
  for (let i = 0; i < e.pg; i++) A.pg.push({ x: e.x + rnd(-30, 30), y: e.y + rnd(-30, 30), vz: rnd(.5, 1) });
  if (e.pg && A.modo === 'gem') txt2(e.x, e.y - 60, '📜 ' + e.pg + ' páginas caíram!', '#ffc83d');
  e.pg = 0;
  A.fx.push({ k: 'kill', x: e.x, y: e.y, t: 0, life: .6 });
  try { SFX.kill(); } catch (er) {}
  if (b === A.eu) SV.nat.pts += 0;
}
function txt2(x, y, s, c, big) { A.tx.push({ x, y, s: String(s), c, t: 0, big }); }

/* ---------------- caminho (BFS em grelha) ---------------- */
function caminho(a, b) {
  const sx = Math.floor(a.x / TILE), sy = Math.floor(a.y / TILE), tx = cl(Math.floor(b.x / TILE), 0, MW - 1), ty = cl(Math.floor(b.y / TILE), 0, MH - 1);
  if (sx === tx && sy === ty) return [b];
  const prev = new Int16Array(MW * MH).fill(-1), q = [sy * MW + sx]; prev[sy * MW + sx] = sy * MW + sx;
  while (q.length) {
    const c = q.shift(), cx = c % MW, cy = (c / MW) | 0;
    if (cx === tx && cy === ty) break;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = cx + dx, ny = cy + dy; if (MURO(nx, ny)) continue; const n = ny * MW + nx; if (prev[n] >= 0) continue; prev[n] = c; q.push(n); }
  }
  const t = ty * MW + tx; if (prev[t] < 0) return [b];
  const p = []; let c = t; while (c !== sy * MW + sx) { p.unshift({ x: (c % MW) * TILE + TILE / 2, y: ((c / MW) | 0) * TILE + TILE / 2 }); c = prev[c]; }
  p.push(b); return p;
}
function vista(a, b) {  // linha sem estantes pelo meio
  const n = Math.ceil(dist(a, b) / 18);
  for (let i = 1; i < n; i++) { const x = a.x + (b.x - a.x) * i / n, y = a.y + (b.y - a.y) * i / n; if (MURO(Math.floor(x / TILE), Math.floor(y / TILE))) return false; }
  return true;
}
const visivel = (obs, e) => e === A.chefe || (obs.team === 'b' ? A.revela > 0 : A.revelaR > 0) || !ARB(e.x, e.y) || dist(obs, e) < 80 || e.hurt > 0 || e.aT != null && e.aT < .4;

/* ---------------- IA dos bots ---------------- */
function bot(b, dt) {
  const ai = b.ai; ai.t -= dt;
  const inim = alvosDe(b.team).filter(e => visivel(b, e));
  let alvo = null, dmin = 1e9;
  for (const e of inim) { const d = dist(b, e); if (d < dmin) { dmin = d; alvo = e; } }
  const k = b.k, meu = b.team === 'b' ? spawns('b')[0] : spawns('r')[0];
  // para onde ir
  let dest;
  const fraco = b.hp < b.max * .35;
  const minhaEquipa = A.br.filter(x => x.team === b.team), pgEq = minhaEquipa.reduce((s, x) => s + x.pg, 0);
  if (A.modo === 'raid') dest = alvo ? { x: alvo.x + Math.cos(ai.ang || 0) * k.rng * .7, y: alvo.y + 90 + Math.sin(ai.ang || 0) * 40 } : { x: WW / 2, y: WH / 2 };
  else if (fraco || (b.pg >= 4 && pgEq >= 10) || (b.pg >= 5)) dest = meu;
  else {
    const livre = A.pg.slice().sort((p, q) => dist(b, p) - dist(b, q))[0];
    if (livre && dist(b, livre) < 420) dest = livre;
    else if (alvo && dmin < k.rng * 1.6) { const a = Math.atan2(b.y - alvo.y, b.x - alvo.x) + (ai.lado || .6); dest = { x: alvo.x + Math.cos(a) * k.rng * .75, y: alvo.y + Math.sin(a) * k.rng * .75 }; }
    else dest = { x: MINA.x + rnd(-40, 40), y: MINA.y + (b.team === 'b' ? 60 : -60) };
  }
  if (ai.t <= 0 || !ai.path || !ai.path.length) { ai.t = .45 + Math.random() * .3; ai.path = caminho(b, dest); ai.lado = Math.random() < .5 ? .7 : -.7; ai.ang = rnd(0, 6.28); }
  let mx = 0, my = 0;
  if (ai.path && ai.path.length) { const p = ai.path[0]; const d = dist(b, p); if (d < 10) ai.path.shift(); else { mx = (p.x - b.x) / d; my = (p.y - b.y) / d; } }
  mover(b, mx, my, dt);
  // disparar (com tempo de reacao e pontaria imperfeita)
  if (alvo && dmin < k.rng * (k.lob ? 1 : .95) && (k.lob || vista(b, alvo))) {
    ai.ve += dt;
    const pr = Math.random() < .5 ? .6 : 0, t = dmin / Math.max(400, k.v || 500) * pr, px = alvo.x + (alvo.vx || 0) * t, py = alvo.y + (alvo.vy || 0) * t;
    const mex = 1 + Math.min(1, Math.hypot(alvo.vx || 0, alvo.vy || 0) / 150);
    const ang = Math.atan2(py - b.y, px - b.x) + rnd(-ai.err, ai.err) * mex;
    if (ai.ve > ai.react) {
      if (b.sup >= 100 && (b.id !== 'dracula' || b.hp < b.max * .7 || dmin < 200)) disparar(b, ang, true, dmin);
      else if ((ai.cd = (ai.cd || 0) - dt) <= 0 && disparar(b, ang, false, dmin)) ai.cd = rnd(.35, .9) + (b.ammo < 1 ? .6 : 0);
    }
  } else ai.ve = 0;
  if (b.gad > 0 && b.gadT <= 0 && ((alvo && dmin < 170) || b.hp < b.max * .4) && Math.random() < dt * 1.2) gadget(b);
}
function mover(b, mx, my, dt) {
  const v = b.k.spd * (b.slow > 0 ? .55 : 1) * (b.shrink > 0 ? .8 : 1) * (b.rapido > 0 ? 1.35 : 1);
  b.vx = mx * v; b.vy = my * v;
  const nx = b.x + mx * v * dt, ny = b.y + my * v * dt;
  if (!solido(nx, b.y, 12)) b.x = cl(nx, 14, WW - 14);
  if (!solido(b.x, ny, 12)) b.y = cl(ny, 14, WH - 14);
  if (mx || my) { b.walk += dt * 11; if (Math.abs(mx) > .2) b.flip = mx < 0; } else b.walk = 0;
}

/* ---------------- ciclo da arena ---------------- */
function passo(dt) {
  const a = A; if (!a || a.res) { if (a) a.fx.forEach(f => f.t += dt); return; }
  a.t += dt;
  // tu
  const eu = a.eu;
  if (!eu.dead) {
    let mx = 0, my = 0;
    if (a.joy) { const dx = a.joy.x - a.joy.ox, dy = a.joy.y - a.joy.oy, d = Math.hypot(dx, dy); if (d > 6) { mx = dx / Math.max(d, 40); my = dy / Math.max(d, 40); const m = Math.hypot(mx, my); if (m > 1) { mx /= m; my /= m; } } }
    if (!eu.dash) mover(eu, mx, my, dt);
  }
  a.br.forEach(b => {
    if (b.dead) { b.resp -= dt; if (b.resp <= 0) { b.dead = 0; b.hp = b.max; b.x = b.sp0.x; b.y = b.sp0.y; b.ammo = b.k.am; b.inv = 2; } return; }
    if (b.bot) bot(b, dt);
    if (b.dash) { const d = b.dash; d.t -= dt; const nx = b.x + Math.cos(d.a) * 640 * dt, ny = b.y + Math.sin(d.a) * 640 * dt;
      if (solido(nx, ny, 12)) partir(nx + Math.cos(d.a) * 20, ny + Math.sin(d.a) * 20, 6); else { b.x = cl(nx, 14, WW - 14); b.y = cl(ny, 14, WH - 14); }
      alvosDe(b.team).forEach(e => { if (!d.hit.has(e) && dist(b, e) < (e === A.chefe ? 60 : 34)) { d.hit.add(e); ferir(e, b.dmg * 3, b); if (e !== A.chefe) { e.x += Math.cos(d.a) * 30; e.y += Math.sin(d.a) * 30; } } });
      if (d.t <= 0) b.dash = null; }
    b.rl += dt; if (b.ammo < b.k.am && b.rl >= b.k.rl) { b.ammo++; b.rl = 0; } if (b.ammo >= b.k.am) b.rl = 0; b.cd = Math.max(0, b.cd - dt);
    b.idle += dt; if (b.idle > 3 && b.hp < b.max) b.hp = Math.min(b.max, b.hp + b.max * .13 * dt);
    ['hurt', 'slow', 'shrink', 'mark', 'inv', 'escudo', 'rapido', 'gadT'].forEach(k => { if (b[k] > 0) b[k] -= dt; });
    if (b.aT != null) { b.aT += dt; if (b.aT > ATK_DUR) b.aT = null; }
    // apanhar paginas
    if (a.modo === 'gem') for (let i = a.pg.length - 1; i >= 0; i--) if (dist(b, a.pg[i]) < 26) { a.pg.splice(i, 1); b.pg++; if (b === eu) { SV.nat.pts += 1; try { SFX.card(); } catch (e) {} } }
  });
  // balas
  for (let i = a.bal.length - 1; i >= 0; i--) {
    const p = a.bal[i];
    if (p.lob) { p.t += dt; const k = Math.min(1, p.t / p.T); p.x = p.sx + (p.tx - p.sx) * k; p.y = p.sy + (p.ty - p.sy) * k; p.z = Math.sin(k * Math.PI) * 90;
      if (k >= 1) { a.bal.splice(i, 1); area(p.o, { x: p.tx, y: p.ty }, p.aoe, p.dmg, { cor: '#9ab6d8' }); } continue; }
    const st = Math.hypot(p.vx, p.vy) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.left -= st;
    let fora = p.left <= 0;
    if (!fora && MURO(Math.floor(p.x / TILE), Math.floor(p.y / TILE))) { if (p.parte && p.x > 0 && p.y > 0 && p.x < WW && p.y < WH) partir(p.x, p.y, 4); else fora = true; }
    if (!fora) { const f = cl(1 - p.left / p.rng0, 0, 1), v = Math.hypot(p.vx, p.vy); p.mul = p.fall === 'perto' ? 1 - .5 * f : p.fall === 'longe' ? .6 + .65 * f : 1; p.kx = p.vx / v; p.ky = p.vy / v; }
    if (!fora) for (const e of alvosDe(p.team)) {
      if (p.hit.has(e)) continue;
      const r = e === A.chefe ? 55 : 20 + (p.big ? 10 : 0);
      if (Math.hypot(e.x - p.x, (e.y - (e === A.chefe ? 50 : 20)) - p.y) < r) { p.hit.add(e); ferir(e, p.dmg, p.o, p); if (!p.pierce) { fora = true; break; } }
    }
    if (fora) { a.bal.splice(i, 1); a.fx.push({ k: 'puf', x: p.x, y: p.y, t: 0, life: .25, cor: p.cor }); }
  }
  // minas do Nemo
  for (let i = a.minas.length - 1; i >= 0; i--) { const m = a.minas[i]; m.t += dt; if (m.t < .6) continue;
    const al = alvosDe(m.team).find(e => Math.hypot(e.x - m.x, e.y - m.y) < (e === A.chefe ? 70 : 30));
    if (al || m.t > 20) { a.minas.splice(i, 1); area(m.o, m, 80, m.o.dmg * 1.4, { cor: '#4fd1ff' }); } }
  a.revela = Math.max(0, a.revela - dt); a.revelaR = Math.max(0, a.revelaR - dt);
  // chefe
  if (a.chefe) chefe(dt);
  // mina de paginas
  if (a.modo === 'gem') {
    a.mina -= dt; if (a.mina <= 0 && a.pg.length < 12) { a.mina = 6.5; a.pg.push({ x: MINA.x + rnd(-24, 24), y: MINA.y + rnd(-24, 24) }); a.fx.push({ k: 'puf', x: MINA.x, y: MINA.y, t: 0, life: .4, cor: '#ffc83d' }); }
    const b = a.br.filter(x => x.team === 'b').reduce((s, x) => s + x.pg, 0), r = a.br.filter(x => x.team === 'r').reduce((s, x) => s + x.pg, 0);
    a.pb = b; a.pr = r;
    const lider = b >= 10 && b > r ? 'b' : r >= 10 && r > b ? 'r' : null;
    if (lider && lider === a.cdTeam) { a.cd -= dt; if (a.cd <= 0) return acabar(lider === 'b' ? 1 : -1); }
    else if (lider) { a.cdTeam = lider; a.cd = 15; } else a.cdTeam = null;
    if (a.t >= a.fim) return acabar(b > r ? 1 : b < r ? -1 : 0);
  } else if (a.t >= a.fim) return acabar(0);
  // efeitos
  a.fx.forEach(f => f.t += dt); a.fx = a.fx.filter(f => f.t < f.life);
  a.tx.forEach(t => { t.t += dt; t.y -= 40 * dt; }); a.tx = a.tx.filter(t => t.t < .9);
  if (a.shake > 0) a.shake -= dt * 30;
}
function chefe(dt) {
  const c = A.chefe; c.hitT = Math.max(0, c.hitT - dt); c.walk += dt * 6;
  const vivos = A.br.filter(b => !b.dead); if (!vivos.length) return;
  c.alvo = vivos.sort((p, q) => dist(c, p) - dist(c, q))[0];
  const d = dist(c, c.alvo);
  if (d > 70) { const mx = (c.alvo.x - c.x) / d, my = (c.alvo.y - c.y) / d; const nx = c.x + mx * c.vel * dt, ny = c.y + my * c.vel * dt; c.x = cl(nx, 40, WW - 40); c.y = cl(ny, 80, WH - 40); c.flip = mx > 0; }
  c.atkT -= dt; c.slamT -= dt; c.sumT -= dt;
  const forca = 380 + A.t * 4;
  if (c.atkT <= 0 && d < 95) { c.atkT = 1.4; c.aT = 0; ferir(c.alvo, forca, null); A.shake = 6; }
  if (c.slamT <= 0) { c.slamT = 6.5; A.fx.push({ k: 'aviso', x: c.alvo.x, y: c.alvo.y, r: 95, t: 0, life: 1.1, cb: { x: c.alvo.x, y: c.alvo.y, dmg: forca * 2.2 } }); }
  if (c.sumT <= 0) { c.sumT = 14; /* lacaios: tracas rapidas */ for (let i = 0; i < 2; i++) { const m = mkB('alice', 'r', true, { x: c.x + rnd(-60, 60), y: c.y + 40 }); m.lac = 1; m.max = m.hp = 1200 + A.t * 15; m.dmg = 220; m.k = Object.assign({}, KIT.alice, { rng: 200 }); m.resp = 1e9; A.br.push(m); } }
  if (c.aT != null) { c.aT += dt; if (c.aT > .6) c.aT = null; }
  A.fx.filter(f => f.k === 'aviso' && f.cb && f.t >= f.life - .02).forEach(f => { A.br.filter(b => !b.dead && b.team === 'b' && Math.hypot(b.x - f.cb.x, b.y - f.cb.y) < 95).forEach(b => ferir(b, f.cb.dmg, null)); A.shake = 12; f.cb = null; try { SFX.boom(); } catch (e) {} });
  A.br = A.br.filter(b => !(b.lac && b.dead));
}
function acabar(r) {
  const a = A; a.res = { r };
  const id = a.eu.id;
  if (a.modo === 'gem') {
    const tr = r > 0 ? 8 : r < 0 ? -3 : 0; SV.tr[id] = Math.max(0, (SV.tr[id] || 0) + tr);
    const pg = r > 0 ? 120 : r === 0 ? 50 : 30; SV.p += pg;
    if (r > 0) SV.nat.pts += 10;
    save();
    setTimeout(() => fimArena(r > 0 ? '🏆 Vitória!' : r < 0 ? 'Derrota…' : 'Empate', [(tr > 0 ? '+' : '') + tr + ' 🏆 troféus (' + HD[id].n + ')', '📜 +' + pg + ' páginas', '📄 Páginas: tu ' + (a.pb || 0) + ' · eles ' + (a.pr || 0)], r > 0 ? ODDS.normal : null, r <= 0), 900);
  } else {
    SV.nat.pts += Math.floor(a.dano / 2000); SV.p += Math.round(a.dano / 500); save();
    enviarRaid('hit', a.dano, Math.round(a.t * 1000)).then(d => {
      const L = ['💥 Dano feito: ' + a.dano.toLocaleString('pt-PT'), '📜 +' + Math.round(a.dano / 500) + ' páginas'];
      if (d && d.boss) L.push('👹 ' + d.boss.n + ': ' + Math.max(0, d.boss.hp).toLocaleString('pt-PT') + ' / ' + d.boss.max.toLocaleString('pt-PT') + ' de vida');
      else L.push('⚠️ A raid do grupo ainda não está ligada no servidor; o dano não foi somado.');
      fimArena('👹 Raid terminada', L, null, false);
    });
  }
  const coins = Math.round((a.modo === 'gem' ? (r > 0 ? 400 : 120) : a.dano / 120)); if (IN_FRAME && coins > 0) try { window.parent.postMessage({ herois: 'coins', n: Math.min(5000, coins) }, '*'); } catch (e) {}
}
function fimArena(tit, linhas, odds, so1) {
  const o = abrirXO();
  el('div', 'ttl', tit, o);
  const c = el('div', 'card', null, o); c.style.textAlign = 'center'; c.style.fontWeight = 800;
  linhas.forEach(l => el('div', null, l, c));
  const sair = () => { fecharXO(); A = null; MODE = 'home'; goHome(); };
  if (odds) btn('🎴 Abrir cartas', 'big', () => abrirCartas(odds, '🎴 Vitória! Escolhe uma carta', sair), o);
  else if (so1 && Math.random() < .5) btn('🎴 Carta de consolação', 'big', () => abrirCartas(ODDS.normal, '🎴 Para a próxima corre melhor', sair, true), o);
  btn('🔁 Outra vez', 'big', () => { fecharXO(); comecar(A.eu.id, A.modo); }, o);
  btn('🏠 Início', '', sair, o);
}

/* ---------------- desenho ---------------- */
const COR = { b: '#3fa9f5', r: '#ff4f5f' };
function desenha() {
  const a = A; g.setTransform(DPR, 0, 0, DPR, 0, 0);
  const eu = a.eu;
  const VW = W / ZOOM, VH = H / ZOOM;
  a.cam.x += (cl(eu.x - VW / 2, 0, WW - VW) - a.cam.x) * .15; a.cam.y += (cl(eu.y - VH * .52, -60, WH - VH + 170) - a.cam.y) * .15;
  const sx = a.shake > 0 ? rnd(-a.shake, a.shake) * .5 : 0;
  g.fillStyle = '#2a1a12'; g.fillRect(0, 0, W, H);
  g.save(); g.scale(ZOOM, ZOOM); g.translate(-a.cam.x + sx, -a.cam.y);
  // chao em xadrez de tacos
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { g.fillStyle = (x + y) % 2 ? '#c99a62' : '#d4a86e'; g.fillRect(x * TILE, y * TILE, TILE, TILE); }
  g.fillStyle = 'rgba(63,169,245,.12)'; g.fillRect(0, WH - 4 * TILE, WW, 4 * TILE); g.fillStyle = 'rgba(255,79,95,.12)'; g.fillRect(0, 0, WW, 4 * TILE);
  // mina
  if (a.modo === 'gem') { E(MINA.x, MINA.y, 30, 16, '#5a3a1a', 3); E(MINA.x, MINA.y - 2, 22, 10, '#1a0f08', 0); g.font = '20px serif'; g.textAlign = 'center'; g.fillText('📜', MINA.x, MINA.y - 6 + Math.sin(T * 4) * 2); }
  // areas e avisos
  a.fx.forEach(f => {
    if (f.k === 'aviso') { g.fillStyle = 'rgba(255,40,40,' + (.15 + .25 * f.t / f.life) + ')'; g.beginPath(); g.ellipse(f.x, f.y, f.r, f.r * .55, 0, 0, 7); g.fill(); }
    if (f.k === 'area') { g.globalAlpha = 1 - f.t / f.life; g.fillStyle = f.cor; g.beginPath(); g.ellipse(f.x, f.y, f.r * (.6 + .4 * f.t / f.life), f.r * .55, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
  });
  // paginas no chao
  a.pg.forEach(p => { g.save(); g.translate(p.x, p.y + Math.sin(T * 5 + p.x) * 2); g.rotate(Math.sin(T * 2 + p.y) * .2); RR(-7, -9, 14, 18, 2, '#fffbe8', 1.5); L(-4, -4, 4, -4, '#a89a7a', .6); L(-4, 0, 4, 0, '#a89a7a', .6); g.restore(); });
  a.minas.forEach(m => { E(m.x, m.y, 10, 6, m.team === 'b' ? '#3fa9f5' : '#ff4f5f', 2); E(m.x, m.y - 3, 3, 3, (T * 4 | 0) % 2 ? '#ff4f5f' : '#fff', 0); });
  // ordenar por y: estantes, arbustos, bonecos
  const obj = [];
  GRID.forEach((l, y) => l.forEach((c, x) => { if (c === '#') obj.push({ y: y * TILE + TILE, k: 'est', x, ty: y }); else if (c === 'g') obj.push({ y: y * TILE + TILE - 2, k: 'arb', x, ty: y }); }));
  a.br.forEach(b => obj.push({ y: b.y, k: 'br', b }));
  if (a.chefe) obj.push({ y: a.chefe.y, k: 'chefe' });
  a.bal.forEach(p => obj.push({ y: p.y, k: 'bal', p }));
  obj.sort((p, q) => p.y - q.y);
  for (const o of obj) {
    if (o.k === 'est') { const X = o.x * TILE, Y = o.ty * TILE;
      g.fillStyle = '#5a3418'; g.fillRect(X, Y - 18, TILE, TILE + 18); g.fillStyle = '#7a4a22'; g.fillRect(X, Y - 18, TILE, 10);
      for (let i = 0; i < 2; i++) for (let j = 0; j < 5; j++) { g.fillStyle = ['#b3203a', '#2e8b57', '#2a5bd7', '#f2c24e', '#7a3fb8'][(o.x * 3 + o.ty + i * 2 + j) % 5]; g.fillRect(X + 3 + j * 7, Y - 4 + i * 20, 6, 17); }
      g.strokeStyle = OUT; g.lineWidth = 2; g.strokeRect(X, Y - 18, TILE, TILE + 18); }
    else if (o.k === 'arb') { const X = o.x * TILE + TILE / 2, Y = o.ty * TILE + TILE / 2, eb = ARB(eu.x, eu.y) && Math.floor(eu.x / TILE) === o.x && Math.floor(eu.y / TILE) === o.ty;
      g.globalAlpha = eb ? .5 : 1; for (let i = 0; i < 5; i++) E(X - 12 + i * 6, Y - 6 + (i % 2) * 6, 12, 12, i % 2 ? '#2e7d3a' : '#3d9a48', i === 2 ? 2 : 0); g.globalAlpha = 1; }
    else if (o.k === 'br') bonecoArena(o.b, eu);
    else if (o.k === 'chefe') { const c = a.chefe; drawEnemy(c, T); }
    else if (o.k === 'bal') { const p = o.p;
      if (p.lob) { E(p.x, p.y, 7, 3, 'rgba(0,0,0,.25)', 0); E(p.x, p.y - p.z, 9, 9, '#9ab6d8', 2); }
      else { g.globalAlpha = .45; g.strokeStyle = p.cor || '#fff'; g.lineWidth = p.big ? 12 : 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(p.x - p.vx * .05, p.y - p.vy * .05); g.lineTo(p.x, p.y); g.stroke(); g.globalAlpha = 1;
        E(p.x, p.y, p.big ? 10 : 7, p.big ? 10 : 7, p.cor || '#fff', 2); } }
  }
  a.fx.forEach(f => { if (f.k === 'puf') { g.globalAlpha = 1 - f.t / f.life; E(f.x, f.y, 6 + f.t * 40, 6 + f.t * 40, f.cor || '#fff', 0); g.globalAlpha = 1; }
    if (f.k === 'kill') { g.globalAlpha = 1 - f.t / f.life; g.font = 'bold 26px Bangers, Impact'; g.textAlign = 'center'; g.fillStyle = '#ff4fa3'; g.fillText(POW[Math.floor(f.x) % POW.length], f.x, f.y - 50 - f.t * 30); g.globalAlpha = 1; } });
  a.tx.forEach(t => { g.globalAlpha = 1 - t.t / .9; g.font = (t.big ? 'bold 26px' : 'bold 18px') + ' Bangers, Impact'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = OUT; g.strokeText(t.s, t.x, t.y); g.fillStyle = t.c; g.fillText(t.s, t.x, t.y); g.globalAlpha = 1; });
  // mira
  if (a.mira && !eu.dead) mira(eu, a.mira, false); if (a.supMira && !eu.dead) mira(eu, a.supMira, true);
  g.restore();
  hudArena();
}
function bonecoArena(b, eu) {
  const esc = b.team !== eu.team && ARB(b.x, b.y) && !visivel(eu, b);
  if (esc) return;
  if (b.dead) return;
  const cor = b === eu ? '#ffc83d' : COR[b.team];
  g.save(); g.globalAlpha = (ARB(b.x, b.y) ? .7 : 1) * (b.inv > 0 && (T * 10 | 0) % 2 ? .45 : 1);
  g.beginPath(); g.ellipse(b.x, b.y, 17, 7, 0, 0, 7); g.fillStyle = cor + '55'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = cor; g.stroke();
  const big = b.id === 'adamastor';
  drawHero(b.id, b.x, b.y, (big ? 1.05 : .95) * (b.shrink > 0 ? .7 : 1), T, { walk: b.walk, flip: b.flip, aT: b.aT, hurt: b.hurt > 0 });
  if (b.escudo > 0) { g.strokeStyle = '#ffc83d'; g.lineWidth = 3; g.beginPath(); g.arc(b.x, b.y - 32, 34, 0, 7); g.stroke(); }
  if (b.mark > 0) { g.font = '18px serif'; g.textAlign = 'center'; g.fillText('🔍', b.x + 24, b.y - 70); }
  g.restore();
  // barra de vida
  const w = 50, y = b.y - (big ? 94 : 80);
  RR(b.x - w / 2, y, w, 8, 3, '#1a0f16', 1.5); RR(b.x - w / 2 + 1, y + 1, (w - 2) * b.hp / b.max, 6, 2, b.team === 'b' ? (b === eu ? '#7be07b' : '#5ab4ff') : '#ff5f6d', 0);
  if (b.pg) { g.font = 'bold 12px Nunito'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText('📜' + b.pg, b.x, y - 5); }
  if (b === eu) { const am = b.k.am, bw = 48 / am; for (let i = 0; i < am; i++) { RR(b.x - 24 + i * bw, y + 10, bw - 3, 5, 2, '#3a2a10', 0); RR(b.x - 24 + i * bw, y + 10, (bw - 3) * (i < Math.floor(b.ammo) ? 1 : i === Math.floor(b.ammo) ? b.rl / b.k.rl : 0), 5, 2, b.cd > 0 ? '#c98a2a' : '#ffb02e', 0); } }
}
function mira(b, m, sup) {
  const k = b.k, ang = Math.atan2(m.dy, m.dx), lob = k.lob || (sup && ['swarm', 'shrink', 'storm'].includes(k.sup));
  g.save(); g.globalAlpha = .4; g.fillStyle = sup ? '#ffc83d' : '#fff';
  if (lob) {
    const r = sup ? (k.sup === 'storm' ? 145 : k.sup === 'shrink' ? 125 : 115) : k.aoe * (b.est && b.id === 'adamastor' ? 1.25 : 1);
    const d = cl(Math.hypot(m.dx, m.dy) * 3, 40, sup ? 300 : k.rng), tx = b.x + Math.cos(ang) * d, ty = b.y + Math.sin(ang) * d;
    g.beginPath(); g.ellipse(tx, ty, r, r * .55, 0, 0, 7); g.fill();
    g.globalAlpha = .7; g.strokeStyle = sup ? '#ffc83d' : '#fff'; g.lineWidth = 3; g.setLineDash([6, 8]); g.beginPath(); g.moveTo(b.x, b.y - 20);
    g.quadraticCurveTo((b.x + tx) / 2, (b.y + ty) / 2 - 90, tx, ty); g.stroke(); g.setLineDash([]);
  } else if (!sup && k.forma === 'cone') {
    const a = k.spr * (k.n - 1) / 2 + .07; g.beginPath(); g.moveTo(b.x, b.y - 18); g.arc(b.x, b.y - 18, k.rng, ang - a, ang + a); g.closePath(); g.fill();
  } else {
    const len = sup ? (k.sup === 'dash' ? 210 : k.sup === 'pierce' ? 520 : 480) : k.rng, w = sup ? 26 : b.id === 'holmes' ? 8 : 16;
    g.translate(b.x, b.y - 18); g.rotate(ang); g.fillRect(0, -w / 2, len, w);
  }
  g.restore();
}
function hudArena() {
  const a = A;
  g.fillStyle = 'rgba(38,20,47,.82)'; g.fillRect(0, 0, W, 54);
  g.font = '22px Bangers, Impact'; g.textAlign = 'center'; g.fillStyle = '#fff';
  const s = Math.max(0, Math.ceil(a.fim - a.t)); g.fillText(Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'), W / 2, 22);
  if (a.modo === 'gem') {
    g.font = '24px Bangers, Impact'; g.fillStyle = COR.b; g.fillText('📜 ' + (a.pb || 0), W / 2 - 80, 30); g.fillStyle = COR.r; g.fillText((a.pr || 0) + ' 📜', W / 2 + 80, 30);
    if (a.cdTeam) { g.font = '28px Bangers, Impact'; g.fillStyle = a.cdTeam === 'b' ? COR.b : COR.r; g.fillText((a.cdTeam === 'b' ? 'A ganhar! ' : 'A perder! ') + Math.ceil(a.cd), W / 2, 84); }
  } else {
    g.font = '18px Bangers, Impact'; g.fillStyle = '#ffc83d'; g.fillText('💥 ' + a.dano.toLocaleString('pt-PT'), W / 2, 44);
    g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = '15px Bangers, Impact'; g.fillText('👹 ' + a.chefe.n, 54, 22);
  }
  // botao sair
  RR(8, 10, 34, 34, 8, 'rgba(255,255,255,.15)', 0); g.font = '20px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText('✕', 25, 34);
  if (a.sair && T - a.sair < 2.5) { g.font = '13px Nunito'; g.textAlign = 'left'; g.fillText('Toca outra vez para sair', 48, 72); }
  // joystick
  if (a.joy) { E(a.joy.ox, a.joy.oy, 48, 48, 'rgba(255,255,255,.12)', 2); const dx = a.joy.x - a.joy.ox, dy = a.joy.y - a.joy.oy, d = Math.hypot(dx, dy), k = d > 40 ? 40 / d : 1; E(a.joy.ox + dx * k, a.joy.oy + dy * k, 22, 22, 'rgba(255,255,255,.4)', 2); }
  else { g.globalAlpha = .35; E(80, H - 110, 48, 48, 'rgba(255,255,255,.1)', 2); g.font = '12px Nunito'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText('mover', 80, H - 106); g.globalAlpha = 1; }
  // botoes ataque e super
  const ab = BOT_ATK(), sb = BOT_SUP(), eu = a.eu;
  E(ab.x, ab.y, ab.r, ab.r, 'rgba(255,79,95,.55)', 3); g.font = '30px sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText('⚔️', ab.x, ab.y + 11);
  E(sb.x, sb.y, sb.r, sb.r, eu.sup >= 100 ? 'rgba(255,200,61,.9)' : 'rgba(80,60,20,.6)', 3);
  g.save(); g.beginPath(); g.moveTo(sb.x, sb.y); g.arc(sb.x, sb.y, sb.r - 3, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * eu.sup / 100); g.closePath(); g.fillStyle = 'rgba(255,200,61,.55)'; g.fill(); g.restore();
  g.font = '22px sans-serif'; g.fillText(eu.sup >= 100 ? '💥' : '⭐', sb.x, sb.y + 8);
  const gb = BOT_GAD(), gOk = eu.gad > 0 && eu.gadT <= 0;
  E(gb.x, gb.y, gb.r, gb.r, gOk ? 'rgba(80,200,90,.85)' : 'rgba(40,70,40,.55)', 3); g.font = '18px sans-serif'; g.fillStyle = '#fff'; g.fillText(eu.gad > 0 ? (eu.gadT > 0 ? Math.ceil(eu.gadT) : '🟢') : '—', gb.x, gb.y + 6);
  for (let i = 0; i < 3; i++) E(gb.x - 12 + i * 12, gb.y + gb.r + 7, 4, 4, i < eu.gad ? '#7be07b' : '#333', 1);
  if (A.revela > 0) { g.font = '15px Nunito'; g.fillStyle = '#7be07b'; g.fillText('🔍 Arbustos revelados', W / 2, 104); }
  if (eu.dead) { g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, H / 2 - 40, W, 70); g.font = '30px Bangers, Impact'; g.fillStyle = '#fff'; g.fillText('De volta em ' + Math.ceil(eu.resp), W / 2, H / 2 + 6); }
  if (a.t < 2.5) { g.font = '34px Bangers, Impact'; g.fillStyle = '#ffc83d'; g.lineWidth = 4; g.strokeStyle = OUT; const t = a.modo === 'gem' ? 'Recolha de Páginas!' : '👹 ' + a.chefe.n + '!'; g.strokeText(t, W / 2, H * .3); g.fillText(t, W / 2, H * .3); }
}
const BOT_ATK = () => ({ x: W - 78, y: H - 96, r: 42 });
const BOT_SUP = () => ({ x: W - 150, y: H - 70, r: 30 });
const BOT_GAD = () => ({ x: W - 150, y: H - 150, r: 24 });

/* ---------------- toque ---------------- */
function pt(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
const TOQ = {};
cv.addEventListener('pointerdown', e => {
  if (MODE !== 'arena' || !A || A.res) return;
  const [x, y] = pt(e);
  if (x < 46 && y < 48) { if (A.sair && T - A.sair < 2.5) { A.res = { r: 0 }; fecharXO(); A = null; MODE = 'home'; goHome(); } else A.sair = T; return; }
  try { cv.setPointerCapture(e.pointerId); } catch (er) {}
  const sb = BOT_SUP(), ab = BOT_ATK(), gb = BOT_GAD();
  if (Math.hypot(x - gb.x, y - gb.y) < gb.r + 8) { gadget(A.eu); return; }
  if (Math.hypot(x - sb.x, y - sb.y) < sb.r + 8) { TOQ[e.pointerId] = { k: 'sup', ox: x, oy: y }; if (A.eu.sup >= 100) A.supMira = { dx: 0, dy: 0 }; return; }
  if (x > W * .5 && y > H * .45) { TOQ[e.pointerId] = { k: 'atk', ox: x, oy: y }; A.mira = { dx: 0, dy: 0 }; return; }
  TOQ[e.pointerId] = { k: 'joy' }; A.joy = { ox: x, oy: y, x, y };
});
cv.addEventListener('pointermove', e => {
  if (MODE !== 'arena' || !A) return; const t = TOQ[e.pointerId]; if (!t) return; const [x, y] = pt(e);
  if (t.k === 'joy' && A.joy) { A.joy.x = x; A.joy.y = y; }
  if (t.k === 'atk' && A.mira) { A.mira.dx = x - t.ox; A.mira.dy = y - t.oy; }
  if (t.k === 'sup' && A.supMira) { A.supMira.dx = x - t.ox; A.supMira.dy = y - t.oy; }
});
function largar(e) {
  if (MODE !== 'arena' || !A) return; const t = TOQ[e.pointerId]; delete TOQ[e.pointerId]; if (!t) return;
  const eu = A.eu;
  if (t.k === 'joy') { A.joy = null; return; }
  const m = t.k === 'atk' ? A.mira : A.supMira; A.mira = t.k === 'atk' ? null : A.mira; A.supMira = t.k === 'sup' ? null : A.supMira;
  if (eu.dead || !m) return;
  let ang, d = Math.hypot(m.dx, m.dy) * 3;
  if (Math.hypot(m.dx, m.dy) < 14) {  // toque rapido: mira automatica no mais perto
    const al = alvosDe(eu.team).filter(x => visivel(eu, x)).sort((p, q) => dist(eu, p) - dist(eu, q))[0];
    ang = al ? Math.atan2(al.y - eu.y, al.x - eu.x) : (eu.flip ? Math.PI : 0); d = al ? dist(eu, al) : null;
  } else ang = Math.atan2(m.dy, m.dx);
  if (t.k === 'sup') { if (eu.sup >= 100) disparar(eu, ang, true, d); } else disparar(eu, ang, false, d);
}
cv.addEventListener('pointerup', largar); cv.addEventListener('pointercancel', largar);

/* ---------------- ligar ao ciclo do jogo ---------------- */
const _up = window.update, _rd = window.render;
window.update = function (dt) { if (MODE === 'arena') { T += dt; return passo(dt); } return _up(dt); };
window.render = function () { if (MODE === 'arena' && A) return desenha(); return _rd(); };

/* ======================= RAID DO GRUPO (servidor) ======================= */
async function enviarRaid(acao, dano, dur) {
  try {
    if (!TG || !TG.initData) return null;
    const r = await fetch(API + '/api/raid', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ initData: TG.initData, chat: chat(), acao, dano: dano || 0, dur: dur || 0 }) });
    if (!r.ok) return null; const d = await r.json(); return d && d.ok ? d : null;
  } catch (e) { return null; }
}
async function abrirRaid() {
  const o = abrirXO(); el('div', 'ttl', '👹 Raid do Grupo', o); const info = el('div', 'sb', 'A ver o chefe desta semana…', o);
  const d = await enviarRaid('ver'); RAIDINFO = d;
  info.textContent = '';
  const c = d && d.boss ? d.boss : { n: CHEFES[semana() % 6].n, hp: 0, max: 0 };
  el('div', 'ttl', c.n, o).style.fontSize = '30px';
  if (!d) el('div', 'sb', '⚠️ A raid partilhada ainda não está ligada no servidor do Corvo. Podes treinar, mas o dano não conta para o grupo.', o);
  else {
    const bar = el('div', 'bar', null, o), i = el('i', null, null, bar); i.style.width = (100 * Math.max(0, c.hp) / c.max) + '%';
    el('div', 'sb', (c.hp > 0 ? '❤️ ' + c.hp.toLocaleString('pt-PT') + ' / ' + c.max.toLocaleString('pt-PT') : '💀 Derrotado!') + ' · acaba ' + (c.fim || 'domingo'), o);
    el('div', 'sb', 'O grupo inteiro bate no mesmo chefe. Quando cair, quem ajudou abre um baú com cartas melhores. Tentativas hoje: ' + (d.you ? d.you.hits : 0) + '/' + (d.you ? d.you.max_hits : 5), o);
    const tp = el('div', 'tp', null, o); el('div', null, '🏆 Mais dano', tp).style.color = 'var(--gold)';
    (d.top || []).slice(0, 8).forEach((t, k) => { const r = el('div', null, null, tp); el('span', null, (k + 1) + '. ' + t.name, r); el('span', null, Number(t.dano).toLocaleString('pt-PT'), r); });
    if (d.you && d.you.pode_bau) btn('🎁 Abrir baú da raid', 'big', async () => { const z = await enviarRaid('bau'); if (z && z.bau) abrirCartas(ODDS.raid, '🎁 Baú da raid!', () => abrirRaid()); }, o);
  }
  btn('⚔️ Atacar (90 s)', 'big', () => escolherHeroi('raid'), o);
  btn('↩ Voltar', '', fecharXO, o);
}

/* ======================= EVENTO DE NATAL ======================= */
function natalAtivo() { const d = new Date(), m = d.getMonth() + 1, dia = d.getDate(); return (m === 11 && dia >= 20) || m === 12 || (m === 1 && dia <= 6); }
const PRESENTES = [
  [20, '📜', '200 páginas', () => { SV.p += 200; }], [50, '🎴', 'Carta rara', 'rara'], [90, '📜', '400 páginas', () => { SV.p += 400; }],
  [140, '🎅', 'Gorro de Natal (mítico)', () => { SV.inv.push({ i: SV.iid++, s: 'gorro', r: 3, n: 'Gorro de Natal', a: 12, h: 12 }); }],
  [200, '🎴', 'Carta lendária', 'lend'], [280, '📜', '800 páginas', () => { SV.p += 800; }], [370, '🎴', 'Carta rara', 'rara'],
  [480, '📜', '1500 páginas', () => { SV.p += 1500; }], [600, '🎴', 'Carta lendária', 'lend'], [750, '📜', '2500 páginas', () => { SV.p += 2500; }],
  [900, '🎴', 'Carta mítica', 'mitica'], [1100, '👑', 'Presente Supremo: arma mítica de gelo à escolha', 'supremo']];
function pontosNeve() {  // as Bolas de Neve (Jogos de Natal) tambem contam
  try { const s = JSON.parse(localStorage.getItem('natal_stats') || '{}'), b = +localStorage.getItem('natal_best_neve') || 0, tot = (s.neve_nivel || 0) * 25 + Math.floor(b / 20);
    if (tot > (SV.nat.neve || 0)) { SV.nat.pts += tot - (SV.nat.neve || 0); SV.nat.neve = tot; save(); } } catch (e) {}
}
function abrirNatal() {
  pontosNeve();
  const o = abrirXO(); el('div', 'ttl', '🎄 Natal na Biblioteca', o);
  el('div', 'sb', '⭐ ' + SV.nat.pts + ' pontos de Natal · ganha-os na Arena (+1 por página, +10 por vitória), na Raid e nas Bolas de Neve dos Jogos de Natal', o);
  const arv = el('div', 'arv', null, o);
  arv.style.background = 'url(herois/natal_arvore.webp) center/contain no-repeat';
  if (true) { const t = el('div', null, '🎄', arv); t.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:300px;opacity:.9;pointer-events:none;line-height:1'; }
  const POS = [[170, 380], [110, 330], [230, 330], [80, 270], [260, 270], [130, 220], [210, 220], [100, 160], [240, 160], [150, 110], [190, 110], [170, 40]];
  PRESENTES.forEach((p, k) => {
    const ab = SV.nat.ab.includes(k), pode = !ab && SV.nat.pts >= p[0];
    const b = el('div', 'pr' + (ab ? ' ab' : pode ? ' ok' : ' lk'), ab ? '✔' : '🎁', arv); b.style.left = POS[k][0] + 'px'; b.style.top = POS[k][1] + 'px';
    el('small', null, ab ? p[2].split(':')[0] : p[0] + '⭐', b);
    b.onclick = () => {
      if (!pode) { if (!ab) b.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 250); return; }
      SV.nat.ab.push(k); save(); try { SFX.win(); } catch (e) {}
      if (typeof p[3] === 'function') { p[3](); save(); abrirNatal(); }
      else if (p[3] === 'supremo') supremo();
      else abrirCartas(ODDS[p[3]], '🎁 ' + p[2] + '!', abrirNatal);
    };
  });
  btn('↩ Voltar', '', fecharXO, o);
}
function supremo() {
  const o = abrirXO(); el('div', 'ttl', '👑 Presente Supremo', o); el('div', 'sb', 'Escolhe a tua arma mítica de gelo', o);
  GELO.forEach(n => { const it = novoItem('arma', 3, n); it.a = 40; const d = el('div', 'it', null, o); d.style.width = '100%'; d.style.maxWidth = '372px';
    el('span', 'e', '❄️', d); const t = el('div', null, null, d); t.style.flex = '1'; el('div', null, n, t); el('small', null, 'Mítica · +40% ataque', t);
    btn('Escolher', '', () => { SV.inv.push(it); save(); abrirNatal(); }, d); });
}

renderHome();
})();
