// ---- La mesa online: la guerra guiada, con las miniaturas vistas desde arriba. b.me = { t: terreno }. Medidas en pulgadas
// u.p: dónde está cada miniatura ("x,y;x,y" en décimas); u.mi: "fase|p", dónde empezó a moverse; u.res: en reserva; u.tr: dentro de qué transporte. j.dl: ya ha desplegado
const COLM = ['#f0524f', '#4aa3ff', '#ffc53d', '#4fd07a', '#c07bff', '#ff8f3d'];
const tamM = b => b.me?.m ? TAMO[b.me.w || 2] : b.me?.w ? TAMS[b.me.w] : b.j.length > 4 ? [72, 48] : b.j.length > 2 || b.tam > 1000 ? [60, 44] : [48, 36];
const dosB = b => new Set(b.j.map(j => j.bd)).size === 2;
function zonaM(b, j) {
  const x = mapB(b); if (x) return x.Z[bandoM(b, j)]; const [W, H] = tamM(b), n = b.j.length; if (n === 2) return { x: 0, y: j ? 0 : H - 12, w: W, h: 12 };
  if (dosB(b)) { const e = b.j.map((_, i) => i).filter(i => b.j[i].bd === b.j[j].bd), k = e.indexOf(j); return { x: k * W / e.length, y: b.j[j].bd === b.j[0].bd ? H - 12 : 0, w: W / e.length, h: 12 }; }
  const w = n > 4 ? W * .25 : W * .3, h = n > 4 ? H * .29 : H * .36, [a, c] = [[0, 1], [1, 0], [0, 0], [1, 1], [.5, 1], [.5, 0]][j]; return { x: a * (W - w), y: c * (H - h), w, h };
}
const RO = 3; // radio del área de cada objetivo
const enO = (o, m) => o[2] ? cercaP(o[2], m, m.r) : Math.hypot(m.x - o[0], m.y - o[1]) <= RO + m.r;
function objsM(b) { const x = mapB(b); if (x) return x.O.map(q => [q.cx, q.cy, q]); const [W, H] = tamM(b), m = z => [z.x + z.w / 2, z.y + z.h / 2]; return b.j.length === 2 || dosB(b) ? [[W / 2, H / 2], [W / 2, H - 6], [W / 2, 6], [W * .1, H * .58], [W * .9, H * .42]] : [[W / 2, H / 2], ...b.j.map((_, j) => m(zonaM(b, j)))]; }
const leeP = s => s ? s.split(';').map(q => q.split(',').map(v => +v / 10 || 0)) : [], escP = l => l.map(([x, y]) => `${Math.round(x * 10)},${Math.round(y * 10)}`).join(';');
const posM = u => { const v = vivas(u), l = leeP(u.p).slice(0, v), r = radioM(F.get(u.f)); while (l.length && l.length < v) { const q = l[l.length - 1]; l.push([q[0] + 2 * r + .1, q[1]]); } return l; };
const enMesa = i => { const u = S.bat.u[i]; return !!u.p && !u.res && u.tr < 0; };
// Las miniaturas de una unidad y de quien va con ella
const modsM = i => escuadra(S.bat.u, i).filter(enMesa).flatMap(k => { const u = S.bat.u[k], f = F.get(u.f), r = radioM(f), g = !peque(f); return posM(u).map(([x, y], m) => ({ x, y, r, g, u: k, m })); });
const todasM = () => S.bat.u.map((_, i) => i).filter(i => vivas(S.bat.u[i]) && enMesa(i)).flatMap(i => { const u = S.bat.u[i], r = radioM(F.get(u.f)); return posM(u).map(([x, y], m) => ({ x, y, r, u: i, m, j: u.j })); });
const entreM = (a, b) => Math.max(0, Math.hypot(a.x - b.x, a.y - b.y) - a.r - b.r), minM = (A, B) => { let d = 999; for (const a of A) for (const b of B) d = Math.min(d, entreM(a, b)); return d; };
const pulg = d => `${(Math.ceil(d * 10 - .001) / 10).toLocaleString('es-ES')}"`;
const enemM = (j, l = todasM()) => l.filter(m => esRival(j, m.j)), trabM = i => { const A = modsM(i); return A.length > 0 && enemM(S.bat.u[i].j).some(e => A.some(a => entreM(a, e) <= 2)); };
const trabCon = (i, k) => minM(modsM(i), modsM(k)) <= 2;
const Mde = u => parseInt(F.get(u.f)?.modelos?.[0]?.M) || 0;

// ---- Ver y cobertura
const terrB = () => { const b = S.bat, x = mapB(b); return x ? x.T : terrM(b.me.t, ...tamM(b)); }, dentroC = (q, m) => q.P ? enPol(q.P, m.x, m.y) : m.x >= q.x && m.x <= q.x + q.w && m.y >= q.y && m.y <= q.y + q.h;
// Dentro de una zona: basta con que la toque cualquier parte de la peana (reglas básicas, 01.04.01)
const dentroT = (q, m) => m.r ? q.P ? cercaP(q, m, m.r) : Math.hypot(m.x - Math.max(q.x, Math.min(q.x + q.w, m.x)), m.y - Math.max(q.y, Math.min(q.y + q.h, m.y))) <= m.r : dentroC(q, m);
function cruzaT(q, a, b) { if (q.P) return cruzaP(q, a, b); let t0 = 0, t1 = 1; for (const [p, d, lo, hi] of [[a[0], b[0] - a[0], q.x, q.x + q.w], [a[1], b[1] - a[1], q.y, q.y + q.h]]) { if (Math.abs(d) < 1e-9) { if (p < lo || p > hi) return false; continue; } let u = (lo - p) / d, v = (hi - p) / d; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 > t1) return false; } return true; }
// Desde dónde mira una miniatura: el centro y todo el borde de la peana, los 360 grados
const ANI = Array.from({ length: 16 }, (_, i) => [Math.cos(i * Math.PI / 8) * .98, Math.sin(i * Math.PI / 8) * .98]), ojoP = m => [[m.x, m.y], ...(m.r > .1 ? ANI.filter((_, i) => m.r > 1.2 || i % 2 === 0).map(([x, y]) => [m.x + x * m.r, m.y + y * m.r]) : [])];
// 0: no la ve; 1: ve parte; 2: la ve entera. El área o la pieza donde está cualquiera de las dos no tapa
function parV(T, a, b, den = 0) {
  const { L, B: J0 } = entreT(T, a, b), J = den ? [] : J0, d = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / d, ny = (b.x - a.x) / d, pt = m => [0, -.98, .98].map(k => [m.x + nx * m.r * k, m.y + ny * m.r * k]), B = pt(b); let mx = 0;
  for (const p of ojoP(a)) { const n = B.filter(q => !L.some(t => cruzaT(t, p, q))).length; if (n === 3 && !B.some(q => J.some(t => cruzaT(t, p, q)))) return 2; if (n) mx = 1; } return mx;
}
// Pegada al suelo: oculta y además medio tapada por algo denso, se la ve 3" más cerca
const trasM = (a, b) => S.bat.gi !== 1 && parV([], a, b, 1) < 2;
const peque = f => ['INFANTRY', 'BEAST', 'SWARM'].some(k => tieneC(f, k));
const dispM = u => { const [r, t, f] = String(u.hecho).split('.').map(Number); return f === 2 ? (r - 1) * S.bat.j.length + S.bat.ord.indexOf(t) : -9; };
// Si una miniatura del blanco está oculta en una zona, y si esta que dispara la ve aun así
const ocuM = (q, T) => { const f = F.get(S.bat.u[q.u].f), ar = T.find(t => t.te !== 'n' && dentroT(t, q)) || T.find(t => dentroT(t, q)); return { ar, p: peque(f), oc: peque(f) && !!ar && ar.te !== 'n' && turnoN() - dispM(S.bat.u[q.u]) > 1 }; };
const veUna = (T, a, q, oc) => { const e = entreM(a, q); return oc && (e > 15 || e > 12 && trasM(a, q)) ? 0 : parV(T, a, q); };
// d: distancia entre unidades; ve: alguna la ve; dv: lo más cerca que está una de las que la ven
function infoM(at, de, D = modsM(de)) {
  const T = terrB(), A = modsM(at), d = minM(A, D), noche = S.bat.gi === 6 && d > 18; let ve = false, enteras = true, dv = 999;
  if (!noche) for (const q of D) {
    const { ar, p, oc } = ocuM(q, T); let v = 0, z = 0;
    for (const a of [...A].sort((x, y) => entreM(x, q) - entreM(y, q))) { if (z++ >= 8 && v) break; const n = veUna(T, a, q, oc); if (n && !v) dv = Math.min(dv, minM([a], D)); v = Math.max(v, n); if (v === 2) break; } if (v) ve = true; if (v < 2 && !(ar && p)) q.mal = 1; if (v === 2 && !(ar && p)) enteras = false;
  }
  const O = objsM(S.bat), en = l => l.some(m => O.some(o => enO(o, m))); return { d, ve, dv, cob: enteras, obj: en(D), objA: en(A) };
}
// ---- Qué miniaturas pueden disparar: cada una tiene que ver al blanco y tenerlo dentro del alcance de su arma (04.02)
const tiranM = (at, de) => { const T = terrB(), D = modsM(de).map(q => [q, ocuM(q, T).oc]), noche = S.bat.gi === 6; return modsM(at).map(a => { const d = minM([a], D.map(x => x[0])); return { u: a.u, m: a.m, d, ve: !(noche && d > 18) && D.some(([q, oc]) => veUna(T, a, q, oc) > 0) }; }); };
const indW = a => (a.kw || []).some(k => /indirect/i.test(k)), rapW = a => (a.kw || []).some(k => /rapid fire|melta/i.test(k)), unoS = (a, b) => Array.from({ length: Math.max(a.length, b.length) }, (_, i) => a[i] === '1' || b[i] === '1' ? '1' : '0').join(''), cuantos1 = s => s.split('1').length - 1;
// S.ctx.tir[unidad] = { n: cuántas pueden con cada arma, h: cuántas a media distancia, e: cuáles, t: entre ellas y las que ya han disparado }. La app no sabe qué miniatura lleva cada arma: las especiales van en las que llegan
function tirB(at, de, ve) {
  const us = S.bat.u, L = tiranM(at, de), W = filas(escena()).filter(w => w.n > 0 && +w.arma.alc), ind = !ve && W.some(w => indW(w.arma)); if (!ind && !W.some(w => L.some(x => x.u === w.i && x.ve && x.d <= w.arma.alc))) return null; const r = {};
  for (const i of escuadra(us, at)) {
    const l = L.filter(x => x.u === i); if (!l.length) continue; const n = {}, h = {}, e = l.map(() => '0'), A = F.get(us[i].f).ataques.map((a, w) => [w, a]); for (const w of W) if (w.i === i && w.id.endsWith('.m')) A.push(['m', w.arma]);
    for (const [w, a] of A) if (a.tipo === 'd' && +a.alc) { const ok = x => (x.ve || ind && indW(a)) && x.d <= +a.alc, k = l.filter(ok); n[w] = k.length; if (rapW(a)) h[w] = k.filter(x => x.d <= a.alc / 2).length; if (W.some(y => y.i === i && y.arma === a)) l.forEach((x, z) => { if (ok(x)) e[z] = '1'; }); }
    r[i] = { n, h, e: e.join(''), t: cuantos1(unoS(e.join(''), dispU(us[i]))), v: l.length };
  }
  return r;
}
// Si caben esas armas (c, por el orden de la ficha) entre las miniaturas que pueden disparar
function cabeT(i, c) {
  const r = S.ctx.tir?.[i], u = S.bat?.u[i]; if (!r || S.modo !== 'd') return true; const f = F.get(u.f); if (r.v === 1) return c.every((n, w) => !n || r.n[w] == null || r.n[w] > 0);
  // Vehículos y monstruos de varias miniaturas: cada una lleva varias armas, así que cada arma va por su cuenta
  if (topeA(f, u, 'd') === Infinity) { const t = cuenta(f, u, 'd'); return c.every((n, w) => !n || r.n[w] == null || n <= Math.ceil(r.n[w] * Math.max(1, Math.max(n, t[w]) / r.v))); }
  const q = Math.max(1, topeA(f, u, 'd') / r.v), g = gastoU(u) || {}, L = c.map((n, w) => ({ n, w, a: f.ataques[w] })).filter(x => x.n && r.n[x.w] != null); if (L.some(x => x.n > Math.ceil(r.n[x.w] * q))) return false;
  const l = L.filter(x => !suelta1(f, x.a)), sum = z => z.reduce((s, x) => s + x.n, 0), ya = Object.keys(g).reduce((s, w) => s + (f.ataques[w] && !suelta1(f, f.ataques[w]) ? g[w] : 0), 0); if (sum(l) + ya > Math.ceil(r.t * q)) return false;
  return l.every(x => { const m = l.filter(y => +y.a.alc <= +x.a.alc); return sum(m) <= Math.ceil(Math.max(...m.map(y => r.n[y.w])) * q); });
}
// Deja solo las que pueden: primero las armas especiales y el resto con la básica
function repartoT(at) {
  for (const i of escuadra(S.bat.u, at)) {
    if (!S.ctx.tir?.[i]) continue; const f = F.get(S.bat.u[i].f), l = filas(escena()).filter(w => w.i === i), c = f.ataques.map(() => 0);
    for (const w of l.filter(w => !w.id.endsWith('.m')).sort((a, b) => (typeof a.arma.x === 'string') - (typeof b.arma.x === 'string'))) { const k = +w.id.split('.')[1]; while (c[k] < w.n) { c[k]++; if (!cabeT(i, c)) { c[k]--; break; } } if (c[k] !== w.n) S.nAt[w.id] = c[k]; }
    for (const w of l) if (w.id.endsWith('.m') && w.n && S.ctx.tir[i].n.m === 0) S.nAt[w.id] = 0;
  }
}
const tirTx = () => { const l = Object.values(S.ctx.tir || {}), v = l.reduce((s, x) => s + x.v, 0), e = l.reduce((s, x) => s + cuantos1(x.e), 0); return e < v ? `<p class="tir">Pueden disparar <b>${e} de ${v}</b>: las demás no llegan o no lo ven.</p>` : ''; };
// Pesada (24.16): sin enemigos trabados, sin haber llegado este turno y sin que nadie se haya movido más de 3"
const quietoP = at => { const b = S.bat, t = turnoDe(); return !trabM(at) && escuadra(b.u, at).every(i => { const u = b.u[i], [k, p] = u.mi.split('|'); if (u.lleg === t || u.des === t) return false; if (k !== t + '.1') return true; const o = leeP(p); return posM(u).every(([x, y], n) => !o[n] || Math.hypot(x - o[n][0], y - o[n][1]) <= 3.05); }); };
// Lo que la mesa ya sabe del ataque se rellena solo; en la pantalla siguiente se puede cambiar
function ctxM(at, de) {
  const n = infoM(at, de), us = S.bat.u, W = escuadra(us, at).flatMap(i => F.get(us[i].f).ataques.map((a, w) => [i + '.' + w, a])).filter(([, a]) => a.tipo === 'd'), fase = S.bat.fase;
  if (fase === 2) { Object.assign(S.ctx, { cob: n.cob, mitad: false, pes: quietoP(at), noPes: !quietoP(at), quieto: !escuadra(us, at).some(i => us[i].des === turnoDe()) && !haGirado(at) && !escuadra(us, at).some(i => us[i].mi.startsWith(turnoDe() + '.1|') && us[i].mi.split('|')[1] !== us[i].p) && !chocaA(at) && us[at].lleg !== turnoDe() }); if (!n.ve) S.ctx.ind = '6'; for (const [k, a] of W) if (+a.alc && +a.alc < n.d) S.nAt[k] = 0; S.ctx.tir = tirB(at, de, n.ve); if (S.ctx.tir) repartoT(at); const c = filas(escena()).filter(w => w.n > 0 && rapW(w.arma)); S.ctx.mitad = S.ctx.tir ? c.some(w => S.ctx.tir[w.i]?.h[w.id.split('.')[1]] > 0) : c.some(w => n.d <= w.arma.alc / 2); if (!S.ctx.tir) delete S.ctx.tir; }
  Object.assign(S.ctx, { obj: n.obj, objA: n.objA, objU: n.obj || n.objA, a6: n.d <= 6, a9: n.d <= 9, a12: n.d <= 12 }); for (const k in S.ctx) if (S.ctx[k] === false) delete S.ctx[k];
}
const notaA = () => { const n = infoM(S.atU, S.deU); return `<p class="nota">En la mesa: a ${pulg(n.d)}${S.bat.fase === 2 ? n.ve ? n.cob ? ', con cobertura' : ', sin cobertura' : ', no lo ve' : ''}${n.obj ? ', en un objetivo' : ''}.</p>${S.bat.fase === 2 ? tirTx() : ''}`; };
// Las armas de disparo que lleva la unidad y no ha gastado, de más a menos alcance. No las de la ficha que no lleva
const armasT = i => filas({ us: S.bat.u, at: i, modo: 'd', ej: [S.bat.j[S.bat.u[i].j]] }).filter(w => w.n > 0 && !w.ya && +w.arma.alc).sort((a, b) => b.arma.alc - a.arma.alc);
const alcM = i => +armasT(i)[0]?.arma.alc || 0;
// Quién controla cada objetivo: el bando que suma más control. Empate, nadie
function ctrlM() {
  const b = S.bat, L = todasM(); return objsM(b).map(o => { const s = {}, jj = {}; for (const m of L) { const u = b.u[m.u], c = u.acob ? 0 : parseInt(F.get(u.f).modelos?.[0]?.OC) || 0; if (enO(o, m)) { s[b.j[m.j].bd] = (s[b.j[m.j].bd] || 0) + c; jj[m.j] = (jj[m.j] || 0) + c; } } const g = Object.entries(s).filter(e => e[1]).sort((p, q) => q[1] - p[1]); if (!g.length || g[1] && g[1][1] === g[0][1]) return -1; return +Object.entries(jj).filter(([j]) => b.j[j].bd === +g[0][0]).sort((p, q) => q[1] - p[1])[0][0]; });
}

// ---- Colocar
const cabenM = (ms, otras, W, H, z) => ms.every(m => m.x >= m.r && m.y >= m.r && m.x <= W - m.r && m.y <= H - m.r && (!z || enZona(z, m)) && !muroM(m) && !otras.some(o => Math.hypot(o.x - m.x, o.y - m.y) < o.r + m.r - .02));
// Una unidad en formación alrededor de un punto: bloque, fila o dos filas
function formaM(ms, cx, cy, tipo = 0, ab = 1) { const r = Math.max(...ms.map(m => m.r)), p = 2 * r + .2, n = ms.length, c = tipo === 1 ? Math.min(n, Math.floor(8.5 / p) + 1) : tipo === 2 ? Math.ceil(n / 2) : Math.ceil(Math.sqrt(n * 1.6)), f = Math.ceil(n / c); return ms.map((m, i) => { const q = Math.floor(i / c), k = q === f - 1 ? n - q * c : c; return { ...m, x: cx + (i % c - (k - 1) / 2) * p, y: cy + (q - (f - 1) / 2) * p * ab }; }); }
const guardaM = (us, ms) => { const g = {}; for (const m of ms) (g[m.u] ||= [])[m.m] = [m.x, m.y]; for (const k in g) us[k].p = escP(g[k]); };
const nuevasM = i => escuadra(S.bat.u, i).flatMap(k => Array.from({ length: vivas(S.bat.u[k]) }, (_, m) => ({ u: +k, m, x: 0, y: 0, r: radioM(F.get(S.bat.u[k].f)), g: !peque(F.get(S.bat.u[k].f)) })));
function montaM(b, js = b.j.map((_, j) => j)) {
  const [W, H] = tamM(b), ya = todasM(); for (const j of js) {
    const z = zonaM(b, j), ab = z.y + z.h / 2 > H / 2 ? 1 : -1, cs = b.u.map((_, i) => i).filter(i => b.u[i].j === j && cabeza(b.u, i)).map(i => [i, nuevasM(i)]).sort((p, q) => Math.max(...p[1].map(m => m.r)) - Math.max(...q[1].map(m => m.r)));
    if (z.P) { const L = sitiosM(b)(j); for (const [i, ms] of cs) { let ok = false; for (const hu of [.5, 0]) { const ob = hu ? ya.map(m => ({ ...m, r: m.r + hu })) : ya; for (const t of [0, 2]) { for (const [x, y] of L) { const q = formaM(ms, x, y, t, ab); if (cabenM(q, ob, W, H, z)) { ya.push(...q); guardaM(b.u, q); ok = true; break; } } if (ok) break; } if (ok) break; } if (!ok) for (const k of escuadra(b.u, i)) b.u[k].res = 1; } continue; }
    for (const [i, ms] of cs) { let ok = false; for (const hu of [.5, 0]) for (let t = 0; t < 3 && !ok; t += 2) for (let y = 1.5; y < z.h && !ok; y += .8) for (let d = 0; d < z.w / 2 && !ok; d += .8) for (const s of d ? [-1, 1] : [1]) { const q = formaM(ms, z.x + z.w / 2 + s * d, ab > 0 ? z.y + y : z.y + z.h - y, t, ab); if (cabenM(q, hu ? ya.map(m => ({ ...m, r: m.r + hu })) : ya, W, H, z)) { ya.push(...q); guardaM(b.u, q); ok = true; break; } } if (!ok) for (const k of escuadra(b.u, i)) b.u[k].res = 1; }
  }
}
// Hasta dónde se puede mover una unidad ahora. L: pulgadas; z: zona; llega: viene de la reserva
function limM(i) {
  const b = S.bat, u = b.u[i], t = turnoDe(); if (!u) return { L: 0 }; if (desplM()) return { k: 'dl', L: 999, z: zonaM(b, u.j) }; if (b.fase !== 1) return { k: marca(), L: 0 }; const k = t + '.1';
  if (u.lleg === t) return { k, L: 999, llega: 1 }; if (u.des === t && u.cint === t) return { k, L: 0, no: 'Ha bajado de un transporte que ya se había movido' }; const av = u.av.startsWith(t + '|') ? +u.av.split('|')[1] : 0, x = S.mx?.[0] === i + '|' + t ? S.mx[1] : 0, M = Math.min(...escuadra(b.u, i).map(q => Mde(b.u[q])));
  if (!M) return { k, L: 0, no: 'Esta unidad no se mueve' }; if (u.ret !== t && !origM(i, k).movida && trabM(i)) return { k, L: 0, no: 'Está trabada: para salir, tiene que retroceder' }; return { k, L: Math.max(0, M + av + x), M, av, x };
}
const origM = (i, k) => { let movida = false; const o = modsM(i).map(m => { const u = S.bat.u[m.u]; if (!u.mi.startsWith(k + '|')) return [m.x, m.y]; movida = true; return leeP(u.mi.split('|')[1])[m.m] || [m.x, m.y]; }); o.movida = movida; return o; };
const deReserva = i => escuadra(S.bat.u, i).every(k => { const f = F.get(S.bat.u[k].f); return /Despliegue rápido|Deep Strike/i.test(JSON.stringify([f.basicas, f.hab?.map(h => h.n)])); });
// Por qué no puede acabar ahí; vacío si puede
function noCabe(i, ms, li) {
  const b = S.bat, [W, H] = tamM(b), ids = escuadra(b.u, i), T = todasM(), otras = T.filter(m => !ids.includes(m.u)), en = enemM(b.u[i].j, otras);
  if (ms.some(m => m.x < m.r - .01 || m.y < m.r - .01 || m.x > W - m.r + .01 || m.y > H - m.r + .01)) return 'Se sale de la mesa'; if (li.z && !cabenM(ms, [], W, H, li.z)) return ms.some(muroM) ? 'Los vehículos y los monstruos no caben encima de los muros' : 'Tiene que quedar dentro de tu zona'; if (ms.some(muroM)) return 'Los vehículos y los monstruos no caben encima de los muros'; if (!cabenM(ms, otras, W, H)) return 'Ahí ya hay otra miniatura'; for (let p = 0; p < ms.length; p++) for (let q = p + 1; q < ms.length; q++) if (Math.hypot(ms[p].x - ms[q].x, ms[p].y - ms[q].y) < ms[p].r + ms[q].r - .1) return 'Una encima de otra no puede ser';
  if (li.llega) { if (minM(ms, en) <= 8) return 'Tiene que llegar a más de 8" de los enemigos'; if (!deReserva(i)) { if (ms.some(m => Math.min(m.x, m.y, W - m.x, H - m.y) - m.r > 6)) return 'Tiene que llegar a 6" o menos de un borde'; if (b.ronda < 3 && b.j.some((_, k) => { const z = zonaM(b, k); return esRival(b.u[i].j, k) && ms.some(m => enZona(z, m, 0)); })) return 'Hasta la ronda 3 no puede llegar a la zona rival'; } }
  else if (!li.z && minM(ms, en) <= 2) return 'No puede acabar a 2" o menos de un enemigo: para eso se carga'; return '';
}
function coheM(ms) { return ms.length < 2 || ms.every((a, i) => { let c = false; for (let k = 0; k < ms.length; k++) if (k !== i) { const d = entreM(a, ms[k]); if (d > 9.01) return false; if (d <= 2.01) c = true; } return c; }); }
function dejaM(i, ms, k) { miraA(i, modsM(i), ms); for (const z of escuadra(S.bat.u, i)) { const u = S.bat.u[z]; if (!u.mi.startsWith(k + '|')) u.mi = k + '|' + escP(posM(u)); } guardaM(S.bat.u, ms); subirBat(); }
// Acercarse solo (cargar y agruparse): cada miniatura, hasta L pulgadas, a pegarse al enemigo más cercano
// Si alguna acaba encima de otra que luego no ha podido moverse, se repite contando también con las que aún no se han movido
function acercaM(i, blancos, L, evita = [], quietas = false) {
  const [W, H] = tamM(S.bat), ids = escuadra(S.bat.u, i), fijas = todasM().filter(m => !ids.includes(m.u)), ms = modsM(i).sort((a, b) => minM([a], blancos) - minM([b], blancos)), ya = [], sal = [];
  for (const [n, m] of ms.entries()) {
    const ob = [...fijas, ...ya, ...(quietas ? ms.slice(n + 1) : [])], vale = (x, y) => Math.hypot(x - m.x, y - m.y) <= L + .01 && cabenM([{ ...m, x, y }], ob, W, H) && !evita.some(e => entreM({ ...m, x, y }, e) <= 2); let mj = null; const d0 = minM([m], blancos);
    if (d0 > .3) for (const g of [.05, 1.1, 1.85]) { for (const t of [...blancos].sort((a, b) => entreM(a, m) - entreM(b, m)).slice(0, 4)) for (let a = 0; a < 24; a++) { const R = t.r + m.r + g, x = t.x + R * Math.cos(a * Math.PI / 12), y = t.y + R * Math.sin(a * Math.PI / 12), d = Math.hypot(x - m.x, y - m.y); if ((!mj || d < mj[2]) && vale(x, y)) mj = [x, y, d]; } if (mj) break; }
    if (!mj && d0 > .3) { const t = [...blancos].sort((a, b) => entreM(a, m) - entreM(b, m))[0], d = Math.hypot(t.x - m.x, t.y - m.y) || 1; for (let l = Math.min(L, d); l > .1; l -= .25) { const x = m.x + (t.x - m.x) / d * l, y = m.y + (t.y - m.y) / d * l; if (vale(x, y)) { mj = [x, y]; break; } } }
    const f = mj ? { ...m, x: mj[0], y: mj[1] } : m; ya.push(f); sal.push(f);
  } return !quietas && sal.some((a, n) => sal.slice(n + 1).some(c => Math.hypot(a.x - c.x, a.y - c.y) < a.r + c.r - .1)) ? acercaM(i, blancos, L, evita, true) : sal;
}
// Alrededor de un transporte
// Salen en bloque a un lado del transporte, el que mira al enemigo si cabe. Cada una, entera a R o menos. La peana de la mesa es redonda y el casco no: se mide desde el cuadrado que la rodea
function bajaM(i, tr, R, gi = 0) {
  const [W, H] = tamM(S.bat), c = leeP(S.bat.u[tr].p)[0]; if (!c) return null; const r0 = radioM(F.get(S.bat.u[tr].f)), [cx, cy] = c, ms = nuevasM(i), n = ms.length, en = enemM(S.bat.u[i].j), ob = todasM();
  const lejos = q => Math.hypot(Math.max(0, Math.abs(q.x - cx) - r0), Math.max(0, Math.abs(q.y - cy) - r0)) + q.r <= R + .001, vale = l => l.every(lejos) && cabenM(l, ob, W, H) && (!en.length || minM(l, en) > 2);
  const e = en.length ? en.reduce((a, b) => Math.hypot(b.x - cx, b.y - cy) < Math.hypot(a.x - cx, a.y - cy) ? b : a) : { x: W / 2, y: H / 2 }, lados = [[0, -1], [0, 1], [-1, 0], [1, 0]].sort((a, b) => b[0] * (e.x - cx) + b[1] * (e.y - cy) - a[0] * (e.x - cx) - a[1] * (e.y - cy)), id = Math.sqrt(n * 1.6), vv = lados.map((_, z) => lados[(z + gi) % 4]), cols = Array.from({ length: n }, (_, k) => k + 1).sort((a, b) => Math.abs(a - id) - Math.abs(b - id));
  // La mesa guarda décimas de pulgada: se colocan ya redondeadas. Las de peana más grande, en medio de la fila de dentro
  const d1 = x => Math.ceil(x * 10 - .01) / 10, re = x => Math.round(x * 10) / 10, gr = [...ms].sort((a, b) => b.r - a.r);
  for (const [dx, dy] of vv) for (const k of cols) {
    const F2 = []; let b = 0; for (let q = 0; q < n; q += k) { const f = gr.slice(q, q + k), g = f.filter(m => m.r > f.at(-1).r), z = f.slice(g.length), o = [...z.slice(0, z.length >> 1), ...g, ...z.slice(z.length >> 1)], mr = Math.max(...f.map(m => m.r)), xs = [0]; for (let y = 1; y < o.length; y++) xs.push(xs[y - 1] + d1(o[y - 1].r + o[y].r)); b = F2.length ? b + d1(F2.at(-1).mr + mr) : d1(r0 + mr); F2.push({ o, xs, b, mr }); }
    for (let z = 0; z <= 2 * r0; z += .4) for (const s of z ? [1, -1] : [1]) { const l = F2.flatMap(f => f.o.map((m, y) => { const a = f.xs[y] - f.xs.at(-1) / 2 + s * z; return { ...m, x: re(cx + dx * f.b + dy * a), y: re(cy + dy * f.b + dx * a) }; })); if (vale(l)) return l; }
  }
  // Si el bloque no cabe entero, lo más juntas que se pueda en ese lado
  const [dx, dy] = vv[0], q0 = [cx + dx * (r0 + 1.5), cy + dy * (r0 + 1.5)], l = []; for (const m of ms) { let q = null, dq = 1e9; for (let d = r0 + m.r + .1; d <= r0 + R - m.r + .001; d += .3) for (let a = 0; a < 48; a++) { const o = { ...m, x: cx + d * Math.cos(a * Math.PI / 24), y: cy + d * Math.sin(a * Math.PI / 24) }, g = Math.hypot(o.x - q0[0], o.y - q0[1]); if (g < dq && cabenM([o], [...ob, ...l], W, H) && (!en.length || minM([o], en) > 2)) { q = o; dq = g; } } if (!q) return null; l.push(q); } return l;
}

// ---- El dibujo
const MES = { z: 1, cx: 0, cy: 0, an: new Map(), fx: [], id: '', arr: null, pt: new Map() };
const giroM = () => { const b = S.bat, j = soyJ(b); if (j < 0) return false; const z = zonaM(b, j); return (z.cy ?? z.y + z.h / 2) < tamM(b)[1] / 2 - 1; };
function nodoM() {
  if (MES.el) return MES.el; const el = MES.el = document.createElement('div'); el.className = 'mesa'; el.innerHTML = '<canvas aria-label="La mesa vista desde arriba"></canvas><p class="mrot" hidden></p><p id="vis" class="mvis" hidden></p><button class="mreg" data-g="mReg" aria-pressed="false">Medir</button><button class="mcam" data-g="mTir" aria-pressed="false" hidden>Ver campo de tiro</button><div class="mbot"><button data-g="mZ" data-v="1" aria-label="Acercar">+</button><button data-g="mZ" data-v="-1" aria-label="Alejar">−</button><button data-g="mZ" data-v="0" aria-label="Ver la mesa entera">⤢</button></div>'; const c = MES.c = el.firstChild;
  c.addEventListener('pointerdown', bajaPt); c.addEventListener('pointermove', muevePt); for (const e of ['pointerup', 'pointercancel']) c.addEventListener(e, subePt); c.addEventListener('wheel', e => { e.preventDefault(); zoomM(e.deltaY < 0 ? 1.15 : .87, e.offsetX, e.offsetY); }, { passive: false }); addEventListener('resize', () => el.isConnected && cuelgaM()); return el;
}
function cuelgaM() {
  const q = $('#mesa'); if (!q || !S.bat?.me) return; const el = nodoM(); if (el.parentNode !== q) q.append(el); const [W, H] = tamM(S.bat), w = q.clientWidth, h = Math.round(Math.max(Math.min(w * H / W, innerHeight * .6), Math.min(innerHeight * (S.bat.tir && !q.classList.contains('alta') ? .3 : .42), 460))), D = Math.min(3, devicePixelRatio || 1);
  if (MES.id !== S.bat.id) { MES.id = S.bat.id; MES.med = null; botR(); MES.an.clear(); MES.fx = []; MES.z = 1; MES.cx = W / 2; MES.cy = H / 2; MES.tiro = S.tir?.fin ? S.tir.id : ''; } MES.w = w; MES.h = h; MES.D = D; MES.g = giroM(); if (MES.c.width !== Math.round(w * D) || MES.c.height !== Math.round(h * D)) { MES.c.width = Math.round(w * D); MES.c.height = Math.round(h * D); MES.c.style.height = h + 'px'; }
  const T = S.tir; if (T?.bat && T.fin && T.id !== MES.tiro) { MES.tiro = T.id; tirosM(T); } topeM(); pideM();
}
const esM = () => Math.min(MES.w / tamM(S.bat)[0], MES.h / tamM(S.bat)[1]) * MES.z;
const aPx = (x, y) => { const s = esM(), g = MES.g ? -1 : 1; return [MES.w / 2 + g * (x - MES.cx) * s, MES.h / 2 + g * (y - MES.cy) * s]; }, aMe = (px, py) => { const s = esM(), g = MES.g ? -1 : 1; return [MES.cx + g * (px - MES.w / 2) / s, MES.cy + g * (py - MES.h / 2) / s]; };
function topeM() { const [W, H] = tamM(S.bat), s = esM(), a = MES.w / 2 / s, b = MES.h / 2 / s; MES.cx = W <= 2 * a ? W / 2 : Math.min(W - a, Math.max(a, MES.cx)); MES.cy = H <= 2 * b ? H / 2 : Math.min(H - b, Math.max(b, MES.cy)); }
function zoomM(f, px = MES.w / 2, py = MES.h / 2) { const a = aMe(px, py); MES.z = Math.min(9, Math.max(1, MES.z * f)); const c = aMe(px, py); MES.cx += a[0] - c[0]; MES.cy += a[1] - c[1]; topeM(); pideM(); }
function miraM(i, z = 0) { const l = modsM(i); if (!l.length || !MES.w) return; MES.cx = l.reduce((s, m) => s + m.x, 0) / l.length; MES.cy = l.reduce((s, m) => s + m.y, 0) / l.length; if (z && MES.z < z) MES.z = z; topeM(); pideM(); }
const pideM = () => { MES.raf ||= requestAnimationFrame(t => { MES.raf = 0; pintaMe(t); }); };
function tirosM(T) { const L = todasM(), A = L.filter(m => T.us[m.u]?.j === T.us[T.at].j && (m.u === T.at || T.us[m.u].con === T.at)), D = T.us.flatMap((u, i) => (i === T.de || u.con === T.de) && u.p ? leeP(u.p).map(([x, y]) => ({ x, y })) : []); if (!A.length || !D.length) return; const t0 = performance.now() + 250, d = S.bat.fase === 2, G = (PINTAM[F.get(T.us[T.at].f).faccion] || [])[3] || '#ffd36a'; for (let i = 0; i < Math.min(22, Math.max(6, A.length * 2)); i++) { const a = A[i % A.length], b = D[Math.floor(Math.random() * D.length)]; MES.fx.push({ q: d ? 'tiro' : 'tajo', a: [a.x, a.y], b: [b.x + Math.random() - .5, b.y + Math.random() - .5], t: t0 + i * 70, d: d ? 260 : 320, c: G }); } }
const pintaMe = t => conPre(() => pintaMe2(t)), bajaPt = e => conPre(() => bajaPt2(e)), muevePt = e => conPre(() => muevePt2(e)), subePt = e => conPre(() => subePt2(e));
function pintaMe2(ahora) {
  const b = S.bat; if (!b?.me || !MES.el?.isConnected) return; const c = MES.c.getContext('2d'), [W, H] = tamM(b), s = esM(), D = MES.D, sel = S.gu ?? (S.cbp ? S.atU : null), selIds = sel != null && b.u[sel] ? escuadra(b.u, sel) : []; let sigue = false;
  c.setTransform(D, 0, 0, D, 0, 0); c.fillStyle = '#0a0b0c'; c.fillRect(0, 0, MES.w, MES.h); const [ox, oy] = aPx(0, 0), g = MES.g ? -1 : 1; c.setTransform(D * s * g, 0, 0, D * s * g, ox * D, oy * D); c.drawImage(sueloB(b), 0, 0, W, H);
  const cir = (x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); }, px = 1 / s, letra = (t, x, y, k, f, al = 'center') => { c.save(); c.translate(x, y); if (MES.g) c.rotate(Math.PI); c.font = `700 ${k * px}px Barlow,system-ui,sans-serif`; c.textAlign = al; c.textBaseline = 'middle'; c.lineWidth = 3.2 * px; c.strokeStyle = 'rgba(0,0,0,.8)'; c.lineJoin = 'round'; c.strokeText(t, 0, 0); c.fillStyle = f; c.fillText(t, 0, 0); c.restore(); };
  if (desplM()) b.j.forEach((_, j) => { const z = zonaM(b, j); c.beginPath(); if (z.P) { z.P.forEach(p => c.lineTo(...p)); c.closePath(); } else c.rect(z.x, z.y, z.w, z.h); c.fillStyle = COLM[j] + '22'; c.fill(); c.strokeStyle = COLM[j] + 'cc'; c.lineWidth = 1.5 * px; c.setLineDash([6 * px, 5 * px]); c.stroke(); c.setLineDash([]); });
  const ct = ctrlM(); objsM(b).forEach(([x, y, q], i) => { const k = ct[i] < 0 ? '#f2ead2' : COLM[ct[i]]; if (q) { c.beginPath(); q.P.forEach(p => c.lineTo(...p)); c.closePath(); } else cir(x, y, RO); if (q) for (const r of mapB(b).R) if (r.t === q.i) { r.P.forEach((p, z) => z ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); } c.fillStyle = k + (ct[i] < 0 ? '10' : '34'); c.fill('evenodd'); if (!q) { c.lineWidth = 1.6 * px; c.strokeStyle = k + 'bb'; c.stroke(); } cir(x, y, .75); c.fillStyle = '#15130f'; c.fill(); c.lineWidth = .14; c.strokeStyle = k; c.stroke(); letra(String(i + 1), x, y, Math.max(9, .9 * s), k); });
  const A = MES.arr?.ms, li = sel != null && S.gu != null && (b.fase === 1 || desplM()) ? limM(sel) : null;
  if (li && li.L > 0 && li.L < 99) { const o = MES.arr?.o || origM(sel, li.k), ms = modsM(sel); c.beginPath(); o.forEach(([x, y], i) => { const r = li.L + (ms[i]?.r || 0); c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); }); c.fillStyle = 'rgba(130,220,255,.16)'; c.fill('nonzero'); o.forEach(([x, y]) => { cir(x, y, .16); c.fillStyle = 'rgba(200,240,255,.8)'; c.fill(); }); }
  if (li?.llega) for (const e of enemM(b.u[sel].j)) { cir(e.x, e.y, e.r + 8); c.fillStyle = 'rgba(255,60,40,.05)'; c.fill(); }
  const al = b.fase === 3 && S.gu != null ? 12 : 0; if (enTiro() && pintaT(c, A)) sigue = true; if (al && sel != null) { c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip(); c.beginPath(); for (const m of modsM(sel)) { c.moveTo(m.x + al + m.r, m.y); c.arc(m.x, m.y, al + m.r, 0, 7); } c.fillStyle = 'rgba(255,190,90,.13)'; c.fill('nonzero'); c.restore(); }
  pintaMi(c, letra, px, s); const L = todasM(), vis = new Set(), bl = MES.bl || {};
  if (A) for (const m of L) { const q = A.find(a => a.u === m.u && a.m === m.m); if (q) { m.x = q.x; m.y = q.y; } }
  for (const m of L) {
    const k = m.u + '.' + m.m, f = F.get(b.u[m.u].f); vis.add(k); let q = MES.an.get(k); if (!q) { const z = zonaM(b, m.j); q = { x: m.x, y: m.y, a: Math.atan2(H / 2 - (z.cy ?? z.y + z.h / 2), W / 2 - (z.cx ?? z.x + z.w / 2)) + Math.PI / 2, j: m.j, r: m.r }; MES.an.set(k, q); }
    const dx = m.x - q.x, dy = m.y - q.y, d = Math.hypot(dx, dy); if (d > .02) { if (d > .4 && !(desplM() || MES.arr?.giro) && !(b.u[m.u].an >= 0 && !(A && selIds.includes(m.u)))) q.a = Math.atan2(dy, dx) + Math.PI / 2; const v = A ? 1 : Math.min(1, Math.max(.1, .12 / d + .06)); q.x += dx * v; q.y += dy * v; sigue = true; } else { q.x = m.x; q.y = m.y; } const au = MES.arr?.giro && selIds.includes(m.u) ? MES.arr.giro.an : A && !desplM() && selIds.includes(m.u) ? -1 : b.u[m.u].an; if (au >= 0) { const e = Math.atan2(Math.sin(au * GRA - q.a), Math.cos(au * GRA - q.a)); if (Math.abs(e) > .02) { q.a += MES.arr?.giro ? e : e * .3; sigue = true; } } m.q = q;
    const mia = selIds.includes(m.u), r = Math.max(m.r, 5.2 * px), col = COLM[m.j], cz = b.u[m.u].con >= 0 && vivas(b.u[b.u[m.u].con]) ? b.u[m.u].con : m.u, ap = S.cbp === 1 || b.fase === 3 && S.gu != null || !A && b.fase === 1 && enTiro() ? bl[cz] : null;
    cir(q.x, q.y, r); c.fillStyle = '#a39a82'; c.fill(); c.fillStyle = col + '55'; c.fill(); c.lineWidth = Math.max(.1, 1.7 * px); c.strokeStyle = ap === 0 && esRival(b.u[sel]?.j ?? 0, m.j) ? '#77777799' : col; c.stroke(); if (mia || ap) { cir(q.x, q.y, r + 2.4 * px); if (!mia) { c.fillStyle = 'rgba(255,210,62,.35)'; c.fill(); if (ap === 2) c.setLineDash([5 * px, 3.5 * px]); } c.lineWidth = (mia ? 2 : 3.4) * px; c.strokeStyle = mia ? '#fff' : '#ffd23e'; c.stroke(); c.setLineDash([]); }
    c.save(); c.translate(q.x, q.y); c.rotate(q.a); const z = r * 2.42; c.drawImage(spriteM(f, tieneC(f, 'CHARACTER')), -z / 2, -z / 2, z, z); c.restore();
  }
  if (enTiro() && !A) pintaTx(c, L, px, letra); ponBT(sel); pintaAs(c, px);
  if (MES.med) pintaR(c, px, letra); else if (!enTiro() && sel != null && S.gu != null && !S.tir?.bat && !S.gx && (b.fase === 1 || desplM()) && enMesa(sel)) { if (pintaV(c, sel, A, px, ahora)) sigue = true; } else ponV(enTiro() ? tiroH() : '');
  for (const [k, q] of MES.an) if (!vis.has(k)) { MES.an.delete(k); const u = b.u[+k.split('.')[0]]; if (u && u.tr < 0 && !u.res) MES.fx.push({ q: 'baja', a: [q.x, q.y], r: q.r, t: ahora + 700 + Math.random() * 500, d: 700 }); }
  if (MES.ras) { const q = b.u.filter(u => u.mi && u.p && vivas(u) && u.j !== soyJ(b)), T = q.map(u => u.mi.split('.').slice(0, 2).join('.')), ul = b.ord.indexOf(b.turno); for (const u of q) { const [a, z] = u.mi.split('|'), [r, t] = a.split('.').map(Number); if ((b.ronda - r) * b.ord.length + ul - b.ord.indexOf(t) >= b.ord.length) continue; const o = leeP(z), n = posM(u); if (!o.length) continue; const m = l => [l.reduce((s, p) => s + p[0], 0) / l.length, l.reduce((s, p) => s + p[1], 0) / l.length], A = m(o), B = m(n); if (Math.hypot(A[0] - B[0], A[1] - B[1]) < .3) continue; c.strokeStyle = '#fff'; c.lineWidth = 2.2 * px; c.setLineDash([5 * px, 4 * px]); c.beginPath(); c.moveTo(...A); c.lineTo(...B); c.stroke(); c.setLineDash([]); cir(...A, 4 * px); c.fillStyle = '#fff'; c.fill(); } }
  // Heridas de cada unidad: al acercarse, todas; si no, solo la elegida
  // El número de los vehículos repetidos, el mismo que en la lista
  for (const m of L) if (b.u[m.u].n === 1 && esMV(F.get(b.u[m.u].f)) && numU(b.u, m.u)) { const h = 8 * px, x = m.q.x + m.r * .72, y = m.q.y - m.r * .72 * (MES.g ? -1 : 1); cir(x, y, h); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.4 * px; c.strokeStyle = '#15130f'; c.stroke(); c.save(); c.translate(x, y); if (MES.g) c.rotate(Math.PI); c.fillStyle = '#15130f'; c.font = `700 ${11.5 * px}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(numU(b.u, m.u)), 0, .6 * px); c.restore(); }
  for (const i of new Set(L.map(m => cabeDe(m.u)))) { if (!(s > 15 || selIds.includes(i) || S.deU === i && S.tir)) continue; const ids = escuadra(b.u, i), l = L.filter(m => ids.includes(m.u)); if (!l.length) continue; const x = l.reduce((t, m) => t + m.q.x, 0) / l.length, ab = MES.g ? Math.min(...l.map(m => m.q.y - m.r)) - 8 * px : Math.max(...l.map(m => m.q.y + m.r)) + 8 * px, su = fn => ids.reduce((t, k) => t + fn(b.u[k]), 0), h = su(heridasU), HT = su(heridasT); letra(`${l.length > 1 ? l.length + ' · ' : ''}${h}/${HT}`, x, ab, 11.5, h * 2 <= HT ? '#ff8a70' : '#fff'); }
  MES.fx = MES.fx.filter(e => ahora < e.t + e.d); for (const e of MES.fx) { sigue = true; const t = (ahora - e.t) / e.d; if (t < 0) { if (e.q === 'baja') { cir(...e.a, e.r); c.fillStyle = 'rgba(0,0,0,.4)'; c.fill(); } continue; } if (e.q === 'tiro') { const p = k => [e.a[0] + (e.b[0] - e.a[0]) * k, e.a[1] + (e.b[1] - e.a[1]) * k]; c.beginPath(); c.moveTo(...p(Math.max(0, t - .25))); c.lineTo(...p(t)); c.lineWidth = Math.max(.14, 2 * px); c.strokeStyle = e.c; c.lineCap = 'round'; c.stroke(); if (t > .85) { cir(...e.b, .5); c.fillStyle = '#ffe9a8'; c.fill(); } } else if (e.q === 'tajo') { c.save(); c.translate(...e.b); c.rotate(e.t % 6); c.globalAlpha = 1 - t; c.beginPath(); c.arc(0, 0, .8, -.9 + t, .9 + t); c.lineWidth = .2; c.strokeStyle = '#fff'; c.stroke(); c.restore(); } else { cir(...e.a, e.r * (.6 + t * 1.5)); c.fillStyle = `rgba(255,${Math.round(150 - 100 * t)},50,${(.75 * (1 - t)).toFixed(2)})`; c.fill(); } }
  if (sigue) pideM();
}

// ---- Tocar y arrastrar
const donM = e => { const r = MES.c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
const puedoM = j => puedoG(j) || !S.bat.j[j].uid, desplM = () => !!S.bat?.me && !S.bat.fin && S.bat.j.some(j => !j.dl);
const cercaDe = (x, y, l) => { const s = esM(); let mj = null, md = 1e9; for (const m of l) { const d = Math.hypot(m.x - x, m.y - y) - m.r; if (d < md) { md = d; mj = m; } } return mj && md * s < 16 ? mj : null; };
const cabeDe = i => { const u = S.bat.u[i]; return u.con >= 0 && vivas(S.bat.u[u.con]) ? u.con : i; };
function bajaPt2(e) {
  const q = donM(e); MES.pt.set(e.pointerId, q); try { MES.c.setPointerCapture(e.pointerId); } catch {} if (MES.pt.size === 2) { const [a, b] = [...MES.pt.values()]; MES.arr = null; if (MES.med) MES.med = {}; MES.pin = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: MES.z, m: aMe((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) }; MES.toque = null; return pideM(); }
  if (MES.med) { MES.med = { a: puntaM(...aMe(...q)), q }; MES.toque = null; return pideM(); }
  MES.toque = { q, c: [MES.cx, MES.cy], m: false }; const i = S.gu, b = S.bat; if (i == null || !b.u[i] || !puedoM(b.u[i].j) || S.gx || S.tir?.bat || !(desplM() ? !b.j[b.u[i].j].dl : b.fase === 1 && b.u[i].j === b.turno)) return; if (cogeG(q)) return; const [x, y] = aMe(...q), ms = modsM(i), c = cercaDe(x, y, ms); if (!c) return; const li = limM(i); if (!li.L) { MES.toque.no = li.no; return; }
  MES.arr = { i, li, ini: [x, y], b0: ms, ms: ms.map(m => ({ ...m })), o: origM(i, li.k), solo: S.solo ? ms.indexOf(c) : -1, v: [0, 0] };
}
function muevePt2(e) {
  if (!MES.pt.has(e.pointerId)) return; const q = donM(e); MES.pt.set(e.pointerId, q); if (MES.pt.size === 2 && MES.pin) { const [a, b] = [...MES.pt.values()], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; MES.z = Math.min(9, Math.max(1, MES.pin.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / (MES.pin.d || 1))); const n = aMe(mx, my); MES.cx += MES.pin.m[0] - n[0]; MES.cy += MES.pin.m[1] - n[1]; topeM(); return pideM(); }
  if (MES.med?.q) { if (MES.med.b || Math.hypot(q[0] - MES.med.q[0], q[1] - MES.med.q[1]) > 7) { MES.med.b = puntaM(...aMe(...q)); pideM(); } return; }
  const T = MES.toque; if (!T) return; if (!T.m && Math.hypot(q[0] - T.q[0], q[1] - T.q[1]) < 7) return; T.m = true; const A = MES.arr;
  if (!A) { const s = esM(), g = MES.g ? 1 : -1; MES.cx = T.c[0] + g * (q[0] - T.q[0]) / s; MES.cy = T.c[1] + g * (q[1] - T.q[1]) / s; topeM(); return pideM(); }
  if (A.giro) return mueveG(q); const [x, y] = aMe(...q); let v = [x - A.ini[0], y - A.ini[1]]; const cu = A.b0.map((_, i) => i).filter(i => A.solo < 0 || A.solo === i), L = A.li.L; for (let k = 0; k < 14; k++) for (const i of cu) { const a = A.b0[i].x + v[0] - A.o[i][0], b = A.b0[i].y + v[1] - A.o[i][1], d = Math.hypot(a, b); if (d > L) v = [v[0] - a * (1 - L / d), v[1] - b * (1 - L / d)]; }
  A.v = v; for (const i of cu) { A.ms[i].x = A.b0[i].x + v[0]; A.ms[i].y = A.b0[i].y + v[1]; } const no = noCabe(A.i, A.ms, A.li), d = Math.max(...cu.map(i => Math.hypot(A.ms[i].x - A.o[i][0], A.ms[i].y - A.o[i][1]))); rotM(no || (L < 99 ? `${pulg(d)} de ${L}"${cu.some(i => cruzaMuro(A.ms[i], A.o[i])) ? ': hay un muro, tiene que rodearlo' : ''}` : 'Suéltala aquí'), !!no); pideM();
}
const rotM = (t, mal) => { const r = MES.el.querySelector('.mrot'); r.hidden = !t; r.textContent = t || ''; r.classList.toggle('mal', !!mal); };
function subePt2(e) {
  if (!MES.pt.delete(e.pointerId)) return; if (MES.pin) { if (!MES.pt.size) MES.pin = null; return; } if (MES.med) { MES.med.q = null; return pideM(); } if (MES.arr?.giro && e.type !== 'pointercancel') return MES.toque?.m ? sueltaG() : (MES.arr = MES.toque = null, pideM()); const T = MES.toque, A = MES.arr; MES.toque = MES.arr = null; rotM(''); if (e.type === 'pointercancel') return pideM();
  if (A && T?.m) {
    let no = '', ult = ''; const cu = i => A.solo < 0 || A.solo === i, cabeL = ms => ms.every((m, i) => !cu(i) || Math.hypot(m.x - A.o[i][0], m.y - A.o[i][1]) <= A.li.L + .01);
    // Si donde la suelta no cabe, busca un hueco al lado
    const en0 = A.b0.map((m, i) => cu(i) ? { ...m, x: m.x + A.v[0], y: m.y + A.v[1] } : m); if (noCabe(A.i, en0, A.li)) for (let R = .3; R <= 2.1; R += .3) for (let a = 0; a < 16; a++) { const v = [A.v[0] + R * Math.cos(a * Math.PI / 8), A.v[1] + R * Math.sin(a * Math.PI / 8)], q = A.b0.map((m, i) => cu(i) ? { ...m, x: m.x + v[0], y: m.y + v[1] } : m); if (cabeL(q) && !noCabe(A.i, q, A.li)) { dejaM(A.i, q, A.li.k); persistir(); return red(); } }
    for (let t = 1; t >= 0; t -= .04) { const ms = A.b0.map((m, i) => cu(i) ? { ...m, x: m.x + A.v[0] * t, y: m.y + A.v[1] * t } : m); no = noCabe(A.i, ms, A.li); if (t === 1) ult = no; if (!no) { if (t > .03) { dejaM(A.i, ms, A.li.k); if (ult) aviso(ult); } else aviso(ult || no); break; } }
    if (no) aviso(ult); persistir(); return red();
  }
  if (T && !T.m) { const [x, y] = aMe(...T.q), m = cercaDe(x, y, todasM()); if (T.no && m && cabeDe(m.u) === S.gu) return aviso(T.no); if (m) tocaM(cabeDe(m.u)); }
}
function tocaM(i) {
  const b = S.bat, u = b.u[i], mio2 = puedoM(u.j), q = k => pulsaG({ g: k, v: i }); if (!S.gx && !S.tir?.bat) {
    if (desplM()) { if (mio2 && !b.j[u.j].dl) return S.gu === i ? 0 : q('uni'); } else { const j = quienG(), mi = u.j === j && mio2; if (puedoM(j)) { if (b.fase === 1 && mi) return S.gu === i ? 0 : q('uni'); if (b.fase === 3) { if (mi && !haCargado(i) && u.cint !== turnoDe()) return q('uni'); if (S.gu != null && esRival(j, u.j)) return q('mOb'); } if (b.fase === 2 || b.fase === 4) { if (mi && tiene(b.u, i, b.fase === 2 ? 'd' : 'c')) return q('at'); if (S.cbp === 1 && esRival(j, u.j)) return q('de'); } } }
  }
fichaM(i);
}

// La tarjeta de lo que se toca: foto, tipo, armas y heridas de cada unidad que va junta. Se cierra tocando fuera
function fichaM(i) {
  const b = S.bat, us = b && usF(i); if (!us?.[i]) return; cierraFm(); const l = escuadra(us, i).filter(k => F.get(us[k].f)), J = b.j[us[i].j], d = document.createElement('section'); d.id = 'fm'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', nomEsc(us, i));
  const arm = f => { const v = f.ataques || [], x = v.some(a => a.x) ? v.filter(a => a.x) : v; return ['d', 'c'].map(t => [t, [...new Set(x.filter(a => a.tipo === t).map(a => a.n))]]).filter(q => q[1].length).map(([t, n]) => `<small>${t === 'd' ? 'Dispara' : 'Pega'}: ${esc(n.slice(0, 3).join(', '))}${n.length > 3 ? ` y ${n.length - 3} más` : ''}</small>`).join(''); };
  d.innerHTML = `<p class="fmj"><i style="background:${COLM[us[i].j]}"></i><b>${esc(J.nom)}</b><span>${esc(J.fac || F.get(us[i].f)?.faccion || '')}</span><button type="button" data-fx aria-label="Cerrar">✕</button></p><div class="fml">${l.map(k => { const q = us[k], f = F.get(q.f), h = heridasU(q), H = heridasT(q); return `<article>${fotoDe(f) ? `<div class="fmi">${imgF(f)}</div>` : `<button type="button" class="fmi sinb" data-pf="${esc(f.id)}" aria-label="Poner foto a ${esc(f.nombre)}">${imgF(f)}<em>Poner foto</em></button>`}<div class="fmt"><b>${esc(nomU(us, k))}</b><small>${esc([tipoF(f, f.faccion), q.sg && 'Señor de la Guerra'].filter(Boolean).join(' · '))}</small><p>${vivas(q) ? `${q.n > 1 ? `<b>${vivas(q)}</b> de ${q.n} en pie · ` : ''}<b>${h}</b> de ${uno(H, 'herida', 'heridas')}` : 'Destruida'}</p>${barra(h, H)}${us === b.u && esTr(k) ? `<p class="fmc"><b>Dentro:</b> ${esc(nomsC(k).join(', ') || 'nadie')}${plazasC(k) ? ` · ${esc(plazasC(k))}` : ''}</p>` : ''}${arm(f)}</div></article>`; }).join('')}</div>${us === b.u && b.me && !b.fin && modsM(i).length ? `<p class="fmv">${vistaH(veoM(i))}</p>` : ''}`; document.body.append(d);
}
// Durante un ataque las bajas aún no están en la batalla: se enseña lo que lleva el ataque
const usF = i => { const T = S.tir; return T?.bat && T.us?.[i] && !T.fin && T.toca?.includes(i) ? T.us : S.bat.u; }, cierraFm = () => $('#fm')?.remove();
document.addEventListener('pointerdown', e => { const d = $('#fm'); if (d && !d.contains(e.target)) d.remove(); }, true); addEventListener('hashchange', cierraFm);
document.addEventListener('click', e => { if (e.target.closest('[data-fx]')) return cierraFm(); if (e.target.closest('#fm [data-pf]')) return cierraFm(); const b = e.target.closest('[data-fic]'); if (b) conPre(() => fichaM(+b.dataset.fic)); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') cierraFm(); });
// La foto pequeña de una unidad de la batalla: al tocarla sale su tarjeta
const fotoU = (us, i) => { const f = F.get(us[i]?.f); return f ? `<button type="button" class="fu" data-fic="${i}" aria-label="Ver ${esc(nomEsc(us, i))}">${imgF(f)}</button>` : ''; }, titU = i => `<div class="titu">${fotoU(S.bat.u, i)}<h2>${esc(nomEsc(S.bat.u, i))}</h2></div>`;
const versusU = (us, a, d, nA, nD) => us[a] && us[d] ? `<div class="fuv">${fotoU(us, a)}<span aria-hidden="true">➜</span>${fotoU(us, d)}</div>${versus(nA, nD)}` : versus(nA, nD);

// ---- Las pantallas
const cabMe = t => { const b = S.bat; return `<div class="gcab me"><p class="cbp">${t || `Ronda ${b.ronda} · ${FASES[b.fase].n} · Turno de ${esc(b.j[b.turno].nom)}`}</p><div class="mmar">${b.ord.map(j => `<span class="${j === b.turno && !t ? 'es' : ''}"><i style="background:${COLM[j]}"></i><b>${esc(b.j[j].nom)}</b> ${b.j[j].pv}<small> pts</small> ${b.j[j].pm}<small> PM</small></span>`).join('')}<small class="dds">${tagD().slice(3)}</small></div></div>`; };
function pintaMP(x, t, pie = 1) { main.innerHTML = `<div class="cb gue mes">${cabMe(t)}<div id="mesa"></div>${leyT()}${x}${pie ? pieG() : ''}${cierraIA()}</div>`; cuelgaM(); }
const chipsM = (l, k, nota) => `<div class="unis chm">${l.map(i => { const u = S.bat.u[i], n = nota?.(i); return `<button data-g="${k}" data-v="${i}" aria-pressed="${S.gu === i || S.cbp === 1 && S.atU === i}">${fotoDe(F.get(u.f)) ? miniF(F.get(u.f)) : ''}<span><b>${esc(nomEsc(S.bat.u, i))}</b><small>${esc([u.n > 1 ? `${vivas(u)} de ${u.n}` : `${heridasU(u)} H`, n].filter(Boolean).join(' · '))}</small></span></button>`; }).join('')}</div>`;
const todasDe = j => S.bat.u.map((_, i) => i).filter(i => S.bat.u[i].j === j && cabeza(S.bat.u, i) && lista(F.get(S.bat.u[i].f)));
const herrM = (i, li) => { const ms = modsM(i); return `<div class="fila mher">${giraH(i)}${ms.length > 1 ? `<button data-g="mSolo" aria-pressed="${!!S.solo}">Una a una</button><button data-g="mFor">Cambiar formación</button>` : ''}${li.k !== 'dl' && (origM(i, li.k).movida || haGirado(i)) ? '<button data-g="mVol">Volver a su sitio</button>' : ''}</div>${giraN(i)}${coheM(ms) ? '' : '<p class="tir">Esta unidad está demasiado separada: cada miniatura tiene que quedar a 2" o menos de otra de la unidad, y a 9" o menos de todas.</p>'}`; };
const llevaT = (i, R = 3) => { const b = S.bat, u = b.u[i]; return todasDe(u.j).filter(t => t !== i && esTr(t) && enMesa(t) && (R > 90 || minM(modsM(i), modsM(t)) <= R) && !noSube(i, t)); };
const recienB = i => { const L = S.lb, u = S.bat.u; return !!L && L[0] === i && L[2] === turnoDe() && u[i]?.des === L[2] && !u[i].mi && enMesa(L[1]); };
const pasajeros = t => todasDe(S.bat.u[t].j).filter(i => S.bat.u[i].tr === t);
function despliegaM() {
  const b = S.bat, yo = soyJ(b), f = b.j.map((_, j) => j).filter(j => !b.j[j].dl), j = f.includes(yo) ? yo : f.find(puedoM) ?? -1, tit = 'Despliegue', ele = b.j.map((_, k) => k).filter(k => !b.j[k].un.length), n = nomsJ(b, f.length ? f : [b.turno]);
  if (j < 0) return pintaMP(`${banda('Esperando a', n)}<h2>${yo < 0 ? '' : 'Tu ejército ya está en el campo'}</h2>${PREU && ele.length ? `<p>${esc(nomsJ(b, ele))} todavía ${ele.length > 1 ? 'están eligiendo' : 'está eligiendo'} ejército.</p>` : ''}${parada(n)}<div class="fila" style="margin-top:14px">${PREU && yo >= 0 && f.length ? '<button data-g="mRe">Volver a colocar</button>' : ''}<button id="salirB">Salir</button>${PREU && yo >= 0 ? '<button id="finbat">Dejarla</button>' : ''}</div>`, tit, 0);
  if (S.gu != null && (b.u[S.gu]?.j !== j || !cabeza(b.u, S.gu))) S.gu = null; const i = S.gu, nom = esc(b.j[j].nom), T = todasDe(j), fuera = T.filter(k => !enMesa(k)), nota = k => b.u[k].res ? 'en reserva' : b.u[k].tr >= 0 ? 'en ' + nomU(b.u, b.u[k].tr) : esTr(k) ? llevaTx(k) : '';
  if (i != null) { const u = b.u[i], li = limM(i), tr = llevaT(i, 99); return pintaMP(`${titU(i)}${enMesa(i) ? `<p>Arrástrala dentro de tu zona.</p>${herrM(i, li)}` : `<p>Está ${nota(i)}.</p><button class="pri" data-g="mSac">Ponerla en la mesa</button>`}<div class="fila">${u.res ? '' : '<button data-g="mRes">Dejarla en reserva</button>'}${u.tr < 0 ? tr.map(t => `<button data-g="mSub" data-v="${t}">Subir a ${esc(nomU(b.u, t))}</button>`).join('') : ''}</div>${u.tr < 0 && !tr.length ? porqueC(i) : ''}${cargaT(i)}<h3>Todas tus unidades</h3>${chipsM(T, 'uni', nota)}<div class="cbn"><button class="pri" data-g="nou">Hecho</button></div>`, tit, 0); }
  pintaMP(`<h2>${nom}, coloca tu ejército</h2>${PREU && ele.length ? `<p class="gult">${esc(nomsJ(b, ele))} todavía ${ele.length > 1 ? 'están eligiendo' : 'está eligiendo'} ejército. Ve colocando el tuyo.</p>` : ''}<p>Ya está en tu zona. Toca una unidad y arrástrala. Con dos dedos acercas la mesa.</p>${chipsM(T, 'uni', nota)}${fuera.length ? `<p class="nota">Fuera de la mesa: ${fuera.length}. Las de reserva llegan desde la ronda 2.</p>` : ''}<div class="fila">${PREU && ele.length ? '<button data-g="mTr">Cambiar tropas</button>' : ''}<button id="salirB">Salir</button></div><div class="cbn"><button class="pri" data-g="mDes" data-v="${j}">Mi ejército está listo</button></div>`, tit, 0);
}
function muevoM(j, J, nom) {
  const b = S.bat, t = turnoDe(), i = S.gu != null && b.u[S.gu]?.j === j && cabeza(b.u, S.gu) ? S.gu : S.gu = null, T = suyasG(j), fu = todasDe(j).filter(k => !enMesa(k) && b.u[k].res), mov = k => { const li = t + '.1', o = origM(k, li), ms = modsM(k); return o.movida ? Math.max(...ms.map((m, z) => Math.hypot(m.x - o[z][0], m.y - o[z][1]))) : 0; }, nota = k => { const d = mov(k); return [b.u[k].lleg === t ? 'acaba de llegar' : d > .05 && `movida ${pulg(d)}`, chocaA(k) && 'avanza', retG(k) && 'retrocede', !d && trabM(k) && 'trabada', esTr(k) && pasajeros(k).length && llevaTx(k)].filter(Boolean).join(', '); };
  MES.bl = MES.po = null; if (i == null || MES.ct !== i) MES.ct = null; if (enTiro()) ponT(i);
  if (i != null) {
    const u = b.u[i], li = limM(i), tr = u.des === t ? [] : llevaT(i), pas = pasajeros(i), trab = li.no && trabM(i) && !retG(i); return pintaMP(`${titU(i)}<p>${li.llega ? `Llega de la reserva: arrástrala ${deReserva(i) ? 'donde quieras' : 'a 6" o menos de un borde'}, a más de 8" de los enemigos.` : li.no ? esc(li.no) + '.' : `Arrástrala: puede mover <b>${li.L}"</b>${li.av ? ` (${li.M}" y ${li.av}" de avanzar)` : ''}.`}</p>${recienB(i) ? '<button data-g="mLad">Ponerla a otro lado del transporte</button>' : ''}${li.llega || !li.no ? herrM(i, li) : ''}
    ${trab ? `<div class="ops">${opB('mRet', '', 'Retroceder', 'Sale del combate. Este turno no dispara ni carga')}</div>` : ''}${li.M && !li.av && !retG(i) ? `<h3>Avanzar: tira 1 dado</h3><p class="nota">Se suma a su movimiento. Este turno no carga y solo dispara con armas de Asalto.</p>${eligeD6('mAv', 1, 6)}` : ''}
    ${li.M ? `<details class="regla"><summary>Una regla le cambia el movimiento</summary><div class="fila"><span class="paso"><button data-g="mMx" data-v="-1" aria-label="Quitar 1 pulgada">−</button><output>${li.x > 0 ? '+' : ''}${li.x}"</output><button data-g="mMx" data-v="1" aria-label="Añadir 1 pulgada">+</button></span></div></details>` : ''}${tr.length || pas.length ? `<div class="fila" style="margin-top:12px">${tr.map(q => `<button data-g="mSub" data-v="${q}">Subir a ${esc(nomU(b.u, q))}</button>`).join('')}${pas.map(q => `<button data-g="mBaj" data-v="${q}">Bajan: ${esc(nomEsc(b.u, q))}</button>`).join('')}</div>` : ''}${cargaT(i, 0)}<div class="cbn"><button class="pri" data-g="nou">Hecho</button></div>`);
  }
  pintaMP(`<h2>${nom}, mueve tus unidades</h2><p>Toca una unidad en la mesa y arrástrala. La zona azul es hasta donde llega.</p>${chipsM(T, 'uni', nota)}${b.ronda > 1 && fu.length ? `<h3>En reserva</h3>${chipsM(fu, 'mLle', () => 'traerla ahora')}` : ''}${sigueG('Ya he movido: pasar a disparo')}`);
}
// Por qué la unidad i no puede disparar a la k; vacío si puede
const porD = (i, k, n = infoM(i, k)) => { const b = S.bat; if (n.d > alcM(i)) return `a ${pulg(n.d)}, fuera de alcance`; if (!n.ve) return 'no la ve'; if (n.dv > alcM(i) && !tiranM(i, k).some(x => x.ve && x.d <= alcM(i))) return 'las que la ven no llegan'; if (trabM(i) && !trabCon(i, k) && !esMV(F.get(b.u[i].f))) return 'trabada con otra'; if (trabM(k) && !esMV(F.get(b.u[k].f)) && !trabCon(i, k)) return 'está trabada en combate'; return ''; };
function atacoM(j, J, nom) {
  const b = S.bat, d = b.fase === 2, tp = d ? 'd' : 'c', ya = i => yaAt(i), T = suyasG(j).filter(i => tiene(b.u, i, tp)), p = S.cbp && b.u[S.atU]?.j === j && T.includes(S.atU) ? 1 : 0; S.cbp = p; S.gu = null;
  const pis = i => esMV(F.get(b.u[i].f)) || escuadra(b.u, i).some(k => F.get(b.u[k].f).ataques.some(a => (a.kw || []).some(x => /pistol|close.?quarters/i.test(x)))), por = (i, k, n) => d ? porD(i, k, n) : trabCon(i, k) ? '' : 'no está trabada con ella', riv = rivales(j).flatMap(suyasG);
  if (!p) {
    MES.bl = null; MES.ct = null; const ax = d ? accH(j) : ''; if (S.ax && ax) return pintaMP(ax, '', 0); const pu = [], no = []; for (const i of T) { const q = acU(i) && d && ya(i) ? 'hace una acción' : ya(i) ? d ? 'ya ha disparado' : 'ya ha combatido' : !d ? trabM(i) ? '' : 'sin enemigos al lado' : retG(i) ? 'ha retrocedido' : trabM(i) && !pis(i) ? 'trabada, sin pistolas' : riv.some(k => !por(i, k)) ? '' : 'nadie a tiro'; q ? no.push([i, q]) : pu.push(i); } if (!d) pu.sort((x, y) => haCargado(y) - haCargado(x));
    return pintaMP(`${d && b.cola.length ? botonC(j) : ultG()}<h2>${nom}, ¿quién ${d ? 'dispara' : 'combate'}?</h2>${pu.length ? `<p>${d ? 'Toca una de tus unidades. Estas tienen a alguien a tiro.' : 'Os vais alternando. Primero combaten las que han cargado.'}</p>${chipsM(pu, 'at', i => [!d && haCargado(i) && 'ha cargado', d && chocaA(i) && 'ha avanzado: solo Asalto', b.u[i].hecho === marca() && 'le quedan armas sin usar'].filter(Boolean).join(', '))}` : `<p class="tir">No queda ninguna unidad que pueda ${d ? 'disparar' : 'combatir'}.</p>`}${no.length ? `<details class="regla"><summary>Las demás: ${no.length}</summary>${chipsM(no.map(x => x[0]), 'at', i => no.find(x => x[0] === i)[1])}</details>` : ''}${ax}${sigueG(d ? `${b.cola.length ? `Ya he disparado: ${salvanT().toLowerCase().slice(0, 4)}${salvanT().slice(4)}` : `${pu.length ? 'Nadie más dispara: pasar' : 'Pasar'} a carga`}` : `${pu.length ? 'Nadie más combate: ' : ''}${sigT()}`)}`);
  }
  const l = riv.map(k => [k, por(S.atU, k), infoM(S.atU, k)]), si = l.filter(x => !x[1]).sort((x, y) => x[2].d - y[2].d), no = l.filter(x => x[1]); MES.bl = Object.fromEntries(l.map(x => [x[0], x[1] ? 0 : d && x[2].cob ? 2 : 1])); MES.po = d ? Object.fromEntries(l.map(x => [x[0], porT(S.atU, ...x)])) : null; const nt = k => { const x = l.find(q => q[0] === k); return x[1] || [`a ${pulg(x[2].d)}`, d && x[2].cob && 'con cobertura', x[2].obj && 'en un objetivo', heC(k) && `${uno(heC(k), 'herida', 'heridas')} por salvar`, esc(b.j.length > 2 ? b.j[b.u[k].j].nom : '')].filter(Boolean).join(', '); };
  pintaMP(`<h2>¿A quién ${d ? 'dispara' : 'ataca'} ${esc(nomEsc(b.u, S.atU))}?</h2>${d ? botT() : ''}${si.length ? `<p>Toca al enemigo en la mesa o aquí.</p>${chipsM(si.map(x => x[0]), 'de', nt)}` : `<p class="tir">No tiene a nadie ${d ? 'a tiro' : 'al lado'}.</p>`}${!d ? '<button data-g="mAgr">Agruparse: acercarla hasta 3"</button>' : ''}${no.length ? `<details class="regla"><summary>Los demás: ${no.length}</summary><p class="nota">Tócalos solo si una regla lo permite.</p>${chipsM(no.map(x => x[0]), 'de', nt)}</details>` : ''}${barraG('ant')}`, '', 0);
}
function cargoM(j, J, nom) {
  const b = S.bat, t = turnoDe(), i = S.gu != null && b.u[S.gu]?.j === j && enMesa(S.gu) ? S.gu : S.gu = null, riv = rivales(j).flatMap(suyasG); MES.bl = null;
  if (i != null) {
    const A = modsM(i), l = riv.map(k => [k, minM(A, modsM(k))]).filter(x => x[1] <= 12).sort((x, y) => x[1] - y[1]), o = l.find(x => x[0] === S.gt); MES.bl = Object.fromEntries(riv.map(k => [k, o ? +(k === o[0]) : +l.some(x => x[0] === k)])); const av = chocaA(i) || retG(i) ? '<p class="tir">Ha avanzado o retrocedido: solo puede cargar si una regla lo permite.</p>' : '';
    if (o) { const n = Math.max(3, Math.ceil(o[1] - 2)); return pintaMP(`${banda(`Tira ${nom}`, nomEsc(b.u, i))}<h2>Tira 2 dados para cargar</h2>${av}<div class="cif"><div><b>${n}</b><small>o más, sumados</small></div><div><b>${pct(p2d6(n))}</b><small>de las veces</small></div></div><p>${esc(nomEsc(b.u, o[0]))} está a ${pulg(o[1])} y hay que quedar a 2" o menos.</p>${eligeD6('mCg', 2, 12)}<div class="cbn"><button data-g="mOb" data-v="-1">Atrás</button></div>`, '', 0); }
    return pintaMP(`<h2>¿A quién carga ${esc(nomEsc(b.u, i))}?</h2>${av}${l.length ? chipsM(l.map(x => x[0]), 'mOb', k => `a ${pulg(l.find(x => x[0] === k)[1])}`) : '<p class="tir">No tiene enemigos a 12" o menos.</p>'}${barraG('nou')}`, '', 0);
  }
  const pu = suyasG(j).filter(k => b.u[k].cint !== t && !haCargado(k) && Mde(b.u[k]) && !trabM(k) && riv.some(r => minM(modsM(k), modsM(r)) <= 12)), no = k => +(chocaA(k) || retG(k)); pintaMP(`${ultG()}<h2>${nom}, ¿quién carga?</h2>${pu.length ? `<p>Estas tienen un enemigo a 12" o menos.</p>${chipsM(pu.sort((a, c) => no(a) - no(c)), 'uni', k => chocaA(k) ? 'ha avanzado' : retG(k) ? 'ha retrocedido' : '')}` : '<p class="tir">Nadie tiene un enemigo a 12" o menos.</p>'}${sigueG(pu.length ? 'Nadie más carga: pasar a combate' : 'Pasar a combate')}`);
}
// Los objetivos se cuentan solos con lo que hay en la mesa
function objetivosM(nom) { const j = S.bat.turno, l = ctrlM().map((x, i) => x === j ? i + 1 : 0).filter(Boolean), n = l.length; pintaMP(`<h2>${nom} controla ${uno(n, 'objetivo', 'objetivos')}</h2><p>${n ? `Los números ${l.join(', ')}. Son 5 puntos por cada uno, 15 como mucho.` : 'Hay que tener más control que el rival dentro de la zona del objetivo.'}</p><div class="cbn"><button class="pri" data-ob="${Math.min(3, n)}">${n ? `Sumar ${5 * Math.min(3, n)} puntos` : 'Seguir'}</button></div><details class="regla"><summary>No es así</summary><div class="nums gra">${[0, 1, 2, 3].map(k => `<button data-ob="${k}">${k === 3 ? '3 o más' : k}</button>`).join('')}</div></details>`); }
// A quién le toca en el combate: se salta a quien no tiene a nadie trabado
function tocaC() { const b = S.bat, hay = j => suyasG(j).some(i => b.u[i].hecho !== marca() && tiene(b.u, i, 'c') && trabM(i)); let j = okG().cj; for (let k = 0; k < b.j.length; k++) { if (hay(j) && !b.gv.l.includes('np' + j)) return j; j = sigueJ(j); } return b.turno; }
// Si cae un transporte, sus pasajeros salen a su alrededor
function rescataM() { const b = S.bat; if (!puedoM(quienG())) return; for (let i = 0; i < b.u.length; i++) { const u = b.u[i]; if (u.tr < 0 || !cabeza(b.u, i) || vivas(b.u[u.tr])) continue; const l = bajaM(i, u.tr, 6), ids = escuadra(b.u, i); for (const k of ids) Object.assign(b.u[k], { tr: -1, res: l ? 0 : 1, acob: true, cint: turnoDe(), des: turnoDe() }); if (l) guardaM(b.u, l); anotaLog(`${nomEsc(b.u, i)} sale del transporte destruido${l ? '' : ' y va a la reserva, no hay sitio'}. Tirad riesgo por cada miniatura y quitad las heridas a mano`); subirBat(); } }
function pulsaMe(d, ve) {
  if (d.g === 'mEj') { if (!faltaU(S.bat).includes(soyJ(S.bat)) || ejPaso(soyJ(S.bat)).no) return; ponJ(soyJ(S.bat)); if (S.bat.me && !faltaU(S.bat).length) armaMis(S.bat); juntaD(); S.bat = limpiaB(S.bat); colocaPre(); S.gu = null; anotaLog(`${nomJ(S.yo)} trae ${S.bat.j[soyJ(S.bat)].fac}`); subirBat(); return ve(); } if (d.g === 'mVis') { vistoL(); MES.ras = 0; return ve(); }
  const k = d.g, v = d.v, b = S.bat, G = S.gp, us = b?.u, i = S.gu, sube = () => { subirBat(); persistir(); red(); };
  if (k === 'mNue') { pulsaG({ g: 'nueva' }); S.gp.me = 1; S.gp.t = 0; S.gp.m = 'azar'; return persistir(); } const verMp = () => { persistir(); red(); $('.mapv')?.scrollIntoView({ block: 'center' }); }; if (k === 'mTa') { G.w = +v; persistir(); return red(); } if (k === 'mTe') { G.t = +v; G.m = ''; return verMp(); } if (k === 'mMp') { G.m = v; return verMp(); } if (k === 'mDp') { G.dp = +v; persistir(); return red(); }
  if (k === 'mTir') { const i = unT(); MES.ct = MES.ct === i ? null : i; if (S.bat.fase === 1) { MES.bl = MES.po = null; if (enTiro()) ponT(i); } const e = document.querySelector('.vct'); if (e) e.outerHTML = botT(); return pideM(); }
  if (k === 'mReg') { MES.med = MES.med ? null : {}; MES.arr = null; botR(); return pideM(); }
  if (k === 'mZ') { if (+v) zoomM(+v > 0 ? 1.6 : .62); else { MES.z = 1; topeM(); pideM(); } return; } if (!b?.me) return; const t = turnoDe(), ids = i != null && us[i] ? escuadra(us, i) : [];
  if (k === 'mRe' || k === 'mTr') { const yo = soyJ(b), J = b.j[yo]; if (!J || b.u.length) return ve(); if (k === 'mRe') J.dl = 0; else if (faltaU(b).length) { if (J.cmd) J.pm--; J.un = []; J.dl = 0; } S.gu = null; subirBat(); return ve(); }
  if (k === 'mDes') { b.j[+v].dl = 1; S.gu = null; S.solo = false; anotaLog(`${b.j[+v].nom} ya ha desplegado`); if (juntaD()) S.bat = limpiaB(b); if (!desplM()) S.atJ = b.turno; subirBat(); return ve(); }
  if (k === 'mSolo') { S.solo = !S.solo; persistir(); return red(); } if (k === 'mOb') { S.gt = +v; persistir(); red(); return; }
  if (!ids.length && k !== 'mLle' && k !== 'mAgr') return;
  if (k === 'mGi') { if (!puedeG(i)) return; giraM(i, +v, S.solo); persistir(); return red(); }
  if (k === 'mFor') { const li = limM(i), ms = modsM(i), cx = ms.reduce((s, m) => s + m.x, 0) / ms.length, cy = ms.reduce((s, m) => s + m.y, 0) / ms.length, o = origM(i, li.k), z = zonaM(b, us[i].j), ab = z.y > 1 ? 1 : -1; for (let n = 1; n < 4; n++) { const tp = ((S.fo || 0) + n) % 3; for (const [dx, dy] of [[0, 0], [0, 1], [0, -1], [1, 0], [-1, 0], [0, 2], [0, -2], [2, 0], [-2, 0], [3, 0], [-3, 0]]) { const q = formaM(ms, cx + dx, cy + dy, tp, ab); if (q.every((m, y) => Math.hypot(m.x - o[y][0], m.y - o[y][1]) <= li.L + .01) && !noCabe(i, q, li)) { S.fo = tp; dejaM(i, q, li.k); return sube(); } } } return aviso('No hay sitio, o no le llega el movimiento'); }
  if (k === 'mVol') { const q = limM(i).k, o = origM(i, q), ms = modsM(i).map((m, z) => ({ ...m, x: o[z][0], y: o[z][1] })), [W, H] = tamM(b); if (!cabenM(ms, todasM().filter(m => !ids.includes(m.u)), W, H)) { if (ve === 'm') S.mx = null; return aviso('Su sitio ya lo ocupa otra unidad'); } for (const z of ids) if (us[z].mi.startsWith(q + '|')) { us[z].p = us[z].mi.split('|')[1]; us[z].mi = ''; } for (const z of ids) if (us[z].gir.startsWith(t + '|')) { us[z].an = +us[z].gir.split('|')[1]; us[z].gir = ''; } return sube(); }
  if (/^(mAv|mCg)$/.test(k) && !valeD(v)) return;
  if (k === 'mAv') { const n = +v || D6(); for (const z of ids) us[z].av = `${t}|${n}`; anotaLog(`${nomEsc(us, i)} avanza: ${n}" más`); aviso(`Avanza ${n}" más`); return sube(); }
  if (k === 'mRet') { for (const z of ids) Object.assign(us[z], { ret: t, av: '' }); anotaLog(`${nomEsc(us, i)} retrocede`); return sube(); } if (k === 'mMx') { const q = i + '|' + t, n = [q, (S.mx?.[0] === q ? S.mx[1] : 0) + +v], li = limM(i), o = origM(i, li.k); S.mx = n; const l2 = limM(i); if (o.movida && l2.L < 99 && modsM(i).some((m, z) => Math.hypot(m.x - o[z][0], m.y - o[z][1]) > l2.L + .1)) return pulsaMe({ g: 'mVol' }, 'm'); persistir(); return red(); }
  if (k === 'mRes') { for (const z of ids) Object.assign(us[z], { res: 1, tr: -1, p: '' }); return sube(); }
  if (k === 'mSac') { const q = { ...b, u: us }, z = zonaM(b, us[i].j), [W, H] = tamM(b), ms = nuevasM(i), ya = todasM(); if (z.P) { for (const tp of [0, 2]) for (const [x, y] of sitiosM(b)(us[i].j)) { const l = formaM(ms, x, y, tp); if (cabenM(l, ya, W, H, z)) { for (const n of ids) Object.assign(us[n], { res: 0, tr: -1 }); guardaM(us, l); return sube(); } } return aviso('No hay sitio en tu zona: mueve otra antes'); } for (let tp = 0; tp < 3; tp += 2) for (let y = 1.5; y < z.h; y += .8) for (let x = 1; x < z.w; x += .8) { const l = formaM(ms, z.x + x, z.y + y, tp); if (cabenM(l, ya, W, H, z)) { for (const n of ids) Object.assign(us[n], { res: 0, tr: -1 }); guardaM(us, l); return sube(); } } return aviso('No hay sitio en tu zona: mueve otra antes'); }
  if (k === 'mSub') { const no = noSube(i, +v); if (no) return aviso(`No puede subir: ${no}`); for (const z of ids) Object.assign(us[z], { tr: +v, res: 0, p: '' }); anotaLog(`${nomEsc(us, i)} sube a ${nomU(us, +v)}`); if (!desplM()) S.gu = null; return sube(); }
  if (k === 'mBaj') { const q = +v, l = bajaM(q, i, 3), o = origM(i, t + '.1').movida || chocaA(i) || retG(i); if (chocaA(i) || retG(i)) return aviso('El transporte ha avanzado o retrocedido: no pueden bajar'); if (!l) return aviso('No hay sitio alrededor del transporte'); for (const z of escuadra(us, q)) Object.assign(us[z], { tr: -1, des: t, mi: '', cint: o ? t : us[z].cint }); guardaM(us, l); anotaLog(`${nomEsc(us, q)} baja de ${nomU(us, i)}${o ? ': este turno no carga' : ''}`); S.lb = [q, i, t, 0]; S.gu = q; return sube(); }
  // Recién bajada y sin mover: a otro lado del transporte
  if (k === 'mLad') { const L = S.lb; if (!recienB(i)) return; for (const z of ids) us[z].p0 = us[z].p, us[z].p = ''; for (let n = 1; n < 4; n++) { const l = bajaM(i, L[1], 3, L[3] + n); if (l && ids.some(z => escP(l.filter(m => m.u === z).map(m => [m.x, m.y])) !== us[z].p0)) { L[3] = (L[3] + n) % 4; for (const z of ids) delete us[z].p0; guardaM(us, l); return sube(); } } for (const z of ids) { us[z].p = us[z].p0; delete us[z].p0; } return aviso('No cabe en otro lado'); }
  if (k === 'mLle') { const q = +v, [W, H] = tamM(b), ms = nuevasM(q), j = us[q].j, z = zonaM(b, j), li = { llega: 1, L: 999 }, cx = z.cx ?? z.x + z.w / 2, abj = (z.cy ?? z.y + z.h / 2) > H / 2; for (const n of escuadra(us, q)) Object.assign(us[n], { lleg: t, res: 0 }); for (let y = 2; y < 6.5; y += .8) for (let x = 0; x < W; x += .8) for (const s of [1, -1]) for (const c of [abj ? H - y : y]) { const l = formaM(ms, cx + s * x, c, 2); if (!noCabe(q, l, li)) { guardaM(us, l); for (const n of escuadra(us, q)) us[n].mi = `${t}.1|` + us[n].p; anotaLog(`${nomEsc(us, q)} llega de la reserva`); S.gu = q; return sube(); } } for (const n of escuadra(us, q)) Object.assign(us[n], { lleg: '', res: 1 }); return aviso('No hay sitio para que llegue ahora'); }
  if (k === 'mAgr') { const q = S.atU, a = marca() + (us[q].hecho === marca() ? 'c' : 'a'); if (us[q].mi.startsWith(a + '|')) return aviso('Ya se ha agrupado'); const en = enemM(us[q].j), l = acercaM(q, en, 3); if (minM(l, en) > 2 && !haCargado(q)) return aviso('No llega a ningún enemigo con 3"'); dejaM(q, l, a); return sube(); }
  if (k === 'mCg') { const o = S.gt, a = D6(), c = D6(), n = +v || a + c, bl = modsM(o), d = minM(modsM(i), bl), ot = enemM(us[i].j).filter(m => !escuadra(us, o).includes(m.u)), l = n - d >= -2 && n > 2 ? acercaM(i, bl, n, ot) : null, ok = !!l && minM(l, bl) <= 2; for (const z of ids) Object.assign(us[z], { cint: t, ...(ok ? { carg: t } : {}) }); if (ok) dejaM(i, l, marca()); anotaLog(`${nomEsc(us, i)} saca ${v > 0 ? n : `${a} + ${c} = ${n}`} para cargar: ${ok ? 'llega' : 'no llega'}`); aviso(`${n}: ${ok ? '¡llega!' : 'no llega'}`); S.gu = null; S.gt = -1; return sube(); }
}
