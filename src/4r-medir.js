// ---- La regla de la mesa: se arrastra el dedo de un sitio a otro. MES.med = { a, b }; cada punta es { p: [x, y], u: unidad si empieza o acaba en una }
// Entre dos unidades se mide de peana a peana, entre las dos miniaturas más cercanas. Hasta un sitio vacío, lo que se mueve la miniatura
const mapaE = () => S.bat?.me && S.bat.u.length && !S.bat.fin ? `<div id="mesa" class="alta"></div>${leyT()}` : '';
const puntaM = (x, y) => { const m = cercaDe(x, y, todasM()); return m ? { p: [m.x, m.y], u: cabeDe(m.u), k: m.u, m: m.m } : { p: [Math.max(0, Math.min(tamM(S.bat)[0], x)), Math.max(0, Math.min(tamM(S.bat)[1], y))] }; };
// Dónde está ahora esa punta: si la unidad se ha movido, va con ella; si ya no está, se quita
const vivaM = q => { if (q.u == null) return { x: q.p[0], y: q.p[1], r: 0 }; return S.bat.u[q.u] ? modsM(q.u).find(m => m.u === q.k && m.m === q.m) || modsM(q.u)[0] || null : null; };
function mideM() {
  const M = MES.med; if (!M?.a || !M.b) return null; let a = vivaM(M.a), b = vivaM(M.b); if (!a || !b) return null; const ua = M.a.u, ub = M.b.u, dos = ua != null && ub != null && ua !== ub;
  if (dos) { let d = 1e9; for (const x of modsM(ua)) for (const y of modsM(ub)) { const e = entreM(x, y); if (e < d) { d = e; a = x; b = y; } } } const L = Math.hypot(a.x - b.x, a.y - b.y); return { a, b, ua, ub, dos, d: dos ? Math.max(0, L - a.r - b.r) : L };
}
const mueveU = i => Math.min(...escuadra(S.bat.u, i).map(k => Mde(S.bat.u[k])));
// Las armas de disparo que lleva la unidad, una vez cada una
const armasD = i => { const m = new Map(); for (const k of escuadra(S.bat.u, i)) { const f = F.get(S.bat.u[k].f), n = cuenta(f, S.bat.u[k], 'd'); f.ataques.forEach((a, w) => { if (a.tipo === 'd' && n[w] && +a.alc) m.set(a.n + a.alc, a); }); } return [...m.values()].sort((a, b) => a.alc - b.alc); };
function medH() {
  const M = MES.med, q = mideM(); if (!q) return M ? 'Arrastra el dedo de una unidad a otra, o a un sitio vacío.' : ''; const n = i => esc(nomF(S.bat.u[i].f)), D = `<b class="md">${pulg(q.d)}</b>`;
  if (!q.dos) { if (q.ua == null || q.ub != null) return D; const v = mueveU(q.ua); return `${D} ${n(q.ua)} mueve ${v}": <b class="${q.d <= v + .001 ? 'vv' : 'vr'}">${q.d <= v + .001 ? 'llega' : `le faltan ${pulg(q.d - v)}`}</b>`; }
  const h = `${D} ${n(q.ua)} ➜ ${n(q.ub)}`; if (!esRival(S.bat.u[q.ua].j, S.bat.u[q.ub].j)) return h; const v = mueveU(q.ua), l = armasD(q.ua), ve = infoM(q.ua, q.ub);
  return `${h}${ve.ve ? ve.cob ? '<br><span class="va">Lo ve, con cobertura</span>' : '' : '<br><span class="vr">Desde aquí no lo ve</span>'}${l.length ? l.map(a => { const f = q.d - a.alc; return `<br>${esc(a.n)} ${a.alc}": <b class="${f <= .001 ? 'vv' : f <= v ? 'va' : 'vr'}">${f <= .001 ? 'llega' : `acércate ${pulg(f)}`}</b>`; }).join('') + (l.some(a => q.d > +a.alc) ? `<br><small>Mueve ${v}"</small>` : '') : '<br>No lleva armas de disparo'}`;
}
function pintaR(c, px, letra) {
  const q = mideM(); ponV(medH()); if (!q) return; const L = Math.hypot(q.b.x - q.a.x, q.b.y - q.a.y) || 1, ux = (q.b.x - q.a.x) / L, uy = (q.b.y - q.a.y) / L, r = q.dos ? [q.a.r, q.b.r] : [0, 0], A = [q.a.x + ux * r[0], q.a.y + uy * r[0]], B = [q.b.x - ux * r[1], q.b.y - uy * r[1]];
  if (q.ua != null && q.ub == null) { c.beginPath(); c.arc(q.b.x, q.b.y, q.a.r, 0, 7); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill(); c.lineWidth = 1.5 * px; c.strokeStyle = '#fff'; c.stroke(); }
  for (const [w, k] of [[5.5, 'rgba(0,0,0,.7)'], [2.6, '#fff']]) { c.beginPath(); c.moveTo(...A); c.lineTo(...B); for (const p of [A, B]) { c.moveTo(p[0] - uy * 6 * px, p[1] + ux * 6 * px); c.lineTo(p[0] + uy * 6 * px, p[1] - ux * 6 * px); } c.lineWidth = w * px; c.strokeStyle = k; c.stroke(); }
  // El cartel se aparta de lo que se mide
  const ba = ([x, y]) => x < MES.w * .66 && y > MES.h * .62, ar = ([x, y]) => x < MES.w * .66 && y < MES.h * .38, P = [aPx(...A), aPx(...B)]; MES.el.querySelector('.mvis').classList.toggle('arr', P.some(ba) && !P.some(ar));
  letra(pulg(q.d), (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, 15, '#fff');
}
const botR = () => { const b = MES.el?.querySelector('.mreg'); if (b) { b.setAttribute('aria-pressed', !!MES.med); b.textContent = MES.med ? 'Dejar de medir' : 'Medir'; } };
