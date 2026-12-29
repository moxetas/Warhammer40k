// ---- Unidades en juego: { j: jugador, k: clave en su ejército, f: ficha, n: al empezar, g: [{ v: en pie, h: heridas de la que está herida (0 = ninguna) }] por perfil, con: a quién acompaña, hecho, usado, acob, sg, arm }
const partes = (f, n) => {
  const ms = f?.modelos || []; if (ms.length < 2) return [n];
  const c = ms.map(m => { if (typeof m.x === 'number') return m.x; const q = String(m.x || '').match(/^(\d+)\/(\d+)$/); return q ? Math.round(n * q[1] / q[2]) : null; }), i = c.indexOf(null), d = c.map(x => x ?? 1);
  const z = i >= 0 ? i : 0; d[z] = 0; d[z] = Math.max(0, n - d.reduce((a, b) => a + b, 0)); return d;
};
const nueva = (j, id, n, o = {}) => ({ j, k: '', f: id, n, g: partes(F.get(id), n).map(v => ({ v, h: 0 })), con: -1, hecho: '', usado: [], acob: false, sg: false, arm: null, ops: null, mej: '', ...o });
// Opciones de equipo de la ficha: las marcadas y, si no se ha tocado nada, las que lleva de salida
const opsDe = u => (F.get(u?.f)?.ops || []).filter((o, z) => u.ops?.[z] ?? o.x), opOn = (u, n) => opsDe(u).some(o => o.n === n);
// Heridas de más: las de un equipo opcional y las de una mejora
let mejH = null; const hMej = n => { if (!n) return 0; if (mejH?.de !== base.facciones) mejH = { de: base.facciones, m: new Map(base.facciones.flatMap(f => f.dest.flatMap(d => (d.mejoras || []).filter(m => m.H).map(m => [m.n, m.H])))) }; return mejH.m.get(n) || 0; };
const hMas = u => opsDe(u).reduce((s, o) => s + (o.H || 0), 0) + hMej(u.mej);
const vivas = u => u ? u.g.reduce((s, g) => s + g.v, 0) : 0, Hde = u => (F.get(u.f)?.modelos?.[0]?.H || 1) + hMas(u);
const queda = u => u.n === 1 ? vivas(u) ? u.g[0].h || Hde(u) : 0 : vivas(u);
const escuadra = (us, i) => [i, ...us.map((u, k) => k).filter(k => k !== i && us[k].con === i && vivas(us[k]) && lista(F.get(us[k].f)))];
const cabeza = (us, i) => vivas(us[i]) > 0 && !(us[i].con >= 0 && vivas(us[us[i].con]) > 0);
// Con dos o más unidades iguales en el mismo ejército, cada una lleva su número: Rhino 1, Rhino 2. Va por el orden de la lista y no cambia aunque caiga alguna
const numU = (us, i) => { const u = us[i], l = us.filter(x => x.f === u.f && x.j === u.j); return l.length > 1 ? l.indexOf(u) + 1 : 0; }, nomU = (us, i) => nomF(us[i].f) + (numU(us, i) ? ' ' + numU(us, i) : '');
const nomEsc = (us, i) => escuadra(us, i).map(k => nomU(us, k)).join(' + ');
// Mermada = por debajo de lo que empezó; a mitad o menos chequea acobardamiento; medio = bajo mitad
function merma(us, i) {
  const l = us.filter((u, k) => k === i || u.con === i), n = l.reduce((s, u) => s + u.n, 0), v = l.reduce((s, u) => s + vivas(u), 0);
  const [a, b] = n === 1 ? [queda(us[i]), Hde(us[i])] : [v, n]; return { merm: a < b, mitad: a * 2 <= b, medio: a * 2 < b };
}
function suma(u, d, libre) {
  const H = Hde(u), g = u.g;
  if (u.n === 1 && !(libre && d > 0 && queda(u) === H)) { const h = queda(u) + d; g[0] = h <= 0 ? { v: 0, h: 0 } : { v: 1, h: h >= H ? 0 : h }; return; }
  if (d < 0) { const i = g.findIndex(x => x.v); if (i >= 0) g[i] = { v: g[i].v - 1, h: 0 }; return; }
  if (vivas(u) >= u.n) { if (libre && (F.get(u.f)?.pts?.at(-1)?.[0] || 99) > u.n) { u.n++; g[0].v++; } return; }
  const p = partes(F.get(u.f), u.n); for (let i = g.length - 1; i >= 0; i--) if (g[i].v < p[i] || !i) { g[i] = { v: g[i].v + 1, h: 0 }; return; }
}
// Cuántas miniaturas atacan con cada arma. Cuando hay bajas, caen antes las que llevan el arma básica
function cuenta(f, u, tipo) {
  const tot = vivas(u), p0 = partes(f, u.n), out = f.ataques.map(() => 0), bol = {};
  f.ataques.forEach((a, i) => { if (a.tipo !== tipo) return; let x = u.arm?.[i] ?? a.x; const q = typeof x === 'string' && x.match(/^(\d+)\/(\d+)$/); if (q) x = Math.round((a.g == null ? u.n : p0[a.g] || 0) * q[1] / q[2]); (bol[a.g ?? '*'] ||= []).push([i, x, (a.kw || []).some(k => /^extra attacks/i.test(k))]); });
  for (const b in bol) {
    const v = b === '*' ? tot : u.g[b]?.v || 0, n0 = b === '*' ? u.n : p0[b] || 0, l = bol[b];
    for (const [i, x] of l) out[i] = x === 'n' ? v : x === 'r' ? 0 : u.n === 1 ? v && +x || 0 : v < n0 && +x <= n0 ? Math.min(v, +x) : v && +x || 0;
    const nu = l.filter(([, x, ex]) => !ex && x !== 'n' && x !== 'r').map(([i]) => i), s0 = l.reduce((s, [i, x]) => nu.includes(i) ? s + +x : s, 0); let s = nu.reduce((a, i) => a + out[i], 0);
    const tope = u.n === 1 || v >= n0 ? Infinity : s0 > n0 ? Math.round(s0 * v / n0) : v;
    while (s > tope) { const i = nu.reduce((a, c) => out[c] > out[a] ? c : a); out[i]--; s--; }
    for (const [i, x] of l) if (x === 'r') out[i] = Math.max(0, v - s);
  }
  return u.arm ? ajusta(f, u, tipo, legalT(f, u, tipo, out)) : out;
}
// Lo que deja llevar su ficha. TOP: data/topes.json, sacado con topes.py. b: lo que trae de salida; o: sus opciones de equipo. Las armas van por el índice de su primer perfil
let TOP = {}; const baM = new Map(), raizI = (f, i) => f.ataques.findIndex(a => a.tipo === f.ataques[i].tipo && raizA(a) === raizA(f.ataques[i])), sumaR = (f, c, r) => f.ataques.reduce((s, a, i) => raizI(f, i) === r ? s + c[i] : s, 0);
function baseT(f, n, r) { const k = [f.id, n, r].join('|'); let v = baM.get(k); if (v != null) return v; const [c, q] = TOP[f.id]?.b[r] || [0, 0], a = f.ataques[r]; v = Math.max(c + q * (a.g != null ? partes(f, n)[a.g] || 0 : n), sumaR(f, cuenta(f, nueva(0, f.id, n), a.tipo), r)); baM.set(k, v); return v; }
function capO(f, n, o) { if (o.m && (n < o.m[0] || n > o.m[1])) return 0; const c = o.c + o.k * Math.floor(n / o.n), b = o.d.reduce((s, i) => o.x || !s ? s + baseT(f, n, i) : Math.min(s, baseT(f, n, i)), 0); return b ? Math.min(c, b) : c; }
// Devuelve el arma de la que se lleva más de lo que deja la ficha, o -1. Reparte las armas entre las opciones, moviendo de una a otra si hace falta
function pasaT(f, u, tipo, c) {
  const t = TOP[f.id]; if (!t) return -1; const n = u.n, O = t.o.map(o => ({ a: new Map(o.a), c: capO(f, n, o), u: o.u ? o.u[1] && n >= o.u[1] ? o.u[2] : o.u[0] : 99, l: new Map() })), hue = o => [...o.l].reduce((s, [w, k]) => s + Math.ceil(k / o.a.get(w)), 0);
  const mete = (w, vis) => { for (const o of O) if (!vis.has(o) && o.a.has(w) && o.c && (o.l.get(w) || 0) < o.u * o.a.get(w)) { vis.add(o); o.l.set(w, (o.l.get(w) || 0) + 1); if (hue(o) <= o.c) return true; for (const [x, k] of o.l) if (x !== w && k) { o.l.set(x, k - 1); if (hue(o) <= o.c && mete(x, vis)) return true; o.l.set(x, k); } o.l.set(w, o.l.get(w) - 1); } return false; };
  for (let r = 0; r < f.ataques.length; r++) { if (f.ataques[r].tipo !== tipo || raizI(f, r) !== r || !t.b[r] && !O.some(o => o.a.has(r))) continue; for (let k = sumaR(f, c, r) - baseT(f, n, r); k > 0; k--) if (!mete(r, new Set())) return r; }
  // Un arma de salida que se puede cambiar por otra igual: entre todas no pasan de las que había para cambiar
  for (const [q, o] of t.o.entries()) { if (!o.a.some(([a]) => o.d.includes(a)) || f.ataques[o.d[0]].tipo !== tipo) continue; const l = [...new Set([...o.d, ...o.a.map(x => x[0])])].filter(a => f.ataques[a].tipo === tipo), s = l.reduce((a, r) => a + sumaR(f, c, r), 0), otras = O.reduce((a, y, k) => k !== q && l.some(r => y.a.has(r)) ? a + y.c : a, 0); if (s > o.d.reduce((a, i) => a + baseT(f, n, i), 0) + otras) return l.sort((a, b) => sumaR(f, c, b) - sumaR(f, c, a))[0]; } return -1;
}
// El equipo guardado que se pasa de su ficha: lo que sobra vuelve al arma básica
function legalT(f, u, tipo, c) { const o = [...c]; for (let q = 0; q < 60; q++) { const r = pasaT(f, u, tipo, o); if (r < 0) break; const i = f.ataques.map((a, i) => i).filter(i => raizI(f, i) === r && o[i]).sort((a, b) => o[b] - o[a])[0], b = f.ataques.findIndex((a, i) => a.tipo === tipo && typeof a.x === 'string' && raizI(f, i) !== r); if (i == null) break; o[i]--; if (b >= 0 && u.n > 1) o[b]++; } return o; }
// Vehículos y miniaturas sueltas: un arma que va en lugar de otra la quita, y al dejarla vuelve
function cambioV(f, u, tipo, o, z, d) {
  const t = TOP[f.id]; if (!t) return o; const n = u.n, rz = raizI(f, z), d0 = cuenta(f, nueva(0, f.id, n), tipo), mas = a => baseT(f, n, a) + t.o.reduce((s, x) => x.d.length ? s : s + (x.a.find(y => y[0] === a)?.[1] || 0) * capO(f, n, x), 0);
  for (const i of new Set(t.o.flatMap(x => x.x ? [] : x.d))) {
    if (f.ataques[i].tipo !== tipo) continue; const B = baseT(f, n, i), alt = new Map(); for (const x of t.o) if (!x.x && x.d.includes(i)) for (const [a, q] of x.a) if (a !== i && f.ataques[a].tipo === tipo) alt.set(a, B / Math.max(1, capO(f, n, x) * q)); if (rz !== i && !alt.has(rz)) continue;
    const usa = () => [...alt].reduce((s, [a, p]) => s + p * Math.max(0, sumaR(f, o, a) - mas(a)), 0);
    if (rz === i) { for (let k = 0; k < 40 && d > 0 && sumaR(f, o, i) + usa() > B + .01; k++) { const y = f.ataques.map((a, w) => w).filter(w => alt.has(raizI(f, w)) && o[w] > 0 && sumaR(f, o, raizI(f, w)) > mas(raizI(f, w)))[0]; if (y == null) break; o[y]--; } }
    else { const hay = Math.max(0, Math.floor(B - usa() + .01)); if (d > 0) for (let k = 0; k < 40 && sumaR(f, o, i) > hay; k++) o[f.ataques.findIndex((a, w) => raizI(f, w) === i && o[w] > 0)]--; else if (sumaR(f, d0, i) > sumaR(f, o, i) && sumaR(f, o, i) < hay) o[i] = Math.min(hay, sumaR(f, d0, i)); }
  } return o;
}
// Cada miniatura ataca con un arma: la que coge una especial deja la básica. No cuentan los ataques extra ni las pocas que se llevan además de la suya
const ADEMAS = [[/terminator-squad|kill-team/, /^cyclone/i], [/culto-del-escarabajo/, /hellfyre/i], [/^(intercessor-squad|death-company-marines|fortis-kill-team)/, /^grenade launcher/i], [/^imperial-navy-breachers/, /^demolition/i], [/^beast-snagga-boyz/, /^thump/i], [/^tankbustas/, /^busta rokkit/i], [/^hernkyn-pioneers/, /^(hylas|ion beamer)/i], [/^exterminadores-mortaja/, /escupeplagas/i], [/^dire-avengers/, /^avenger shuriken/i]];
const ademas = (f, a) => a.tipo === 'd' && ADEMAS.some(([i, n]) => (i.test(f.id) || f.de && i.test(f.de)) && n.test(a.n)), suelta1 = (f, a) => ademas(f, a) || (a.kw || []).some(k => /^extra attacks/i.test(k));
// Cuántas armas pueden atacar a la vez: una por miniatura, o las que su ficha ya trae si llevan varias. Sin tope al disparar vehículos, monstruos y miniaturas sueltas
function topeA(f, u, tipo) {
  if (tipo === 'd' && (u.n === 1 || esMV(f))) return Infinity;
  return Math.max(vivas(u), cuenta(f, { ...u, arm: null }, tipo).reduce((s, n, i) => suelta1(f, f.ataques[i]) ? s : s + n, 0));
}
// Quita lo que sobra: primero a quien lleva la básica (z es el arma que se acaba de poner)
function ajusta(f, u, tipo, c, z = -1, t = topeA(f, u, tipo)) {
  const l = f.ataques.map((a, i) => i).filter(i => f.ataques[i].tipo === tipo && !suelta1(f, f.ataques[i])), g = f.ataques[z]?.g, de = z < 0 ? [] : (TOP[f.id]?.o || []).filter(x => x.a.some(y => y[0] === raizI(f, z))).flatMap(x => x.d), p = i => de.includes(raizI(f, i)) ? 1 : 0, b = i => typeof f.ataques[i].x === 'string' ? 1 : 0, o = [...c];
  for (let s = l.reduce((a, i) => a + o[i], 0); s > t; s--) { const q = l.filter(i => i !== z && o[i] > 0).sort((x, y) => (g != null && (f.ataques[y].g === g) - (f.ataques[x].g === g)) || b(y) - b(x) || p(y) - p(x) || o[y] - o[x])[0]; if (q == null) { o[z]--; continue; } o[q]--; }
  return o;
}
// Pone o quita una: al poner, se resta de otra; al quitar, si atacaban todas, vuelve a la básica
let noMas = ''; function cambiaN(f, u, tipo, c, z, d) {
  noMas = ''; const o = cambiaS(f, u, tipo, c, z, d); if (gastoU(u)) return o; if (d < 0) { if (pasaT(f, u, tipo, o) < 0 || pasaT(f, u, tipo, c) >= 0) return o; const s = [...c]; s[z] = Math.max(0, s[z] - 1); return s; } const r = pasaT(f, u, tipo, o); if (r < 0 || r !== raizI(f, z) && pasaT(f, u, tipo, c) >= 0) return o; noMas = `Su ficha no deja llevar más${u.n > 1 ? `, siendo ${u.n}` : ''}`; return c;
}
function cambiaS(f, u, tipo, c, z, d) {
  // Con parte de la unidad ya disparada, solo queda lo que no se ha usado
  if (gastoU(u)) { const q = resto(f, u, tipo, cuenta(f, u, tipo)), r = raizA(f.ataques[z]), s = l => f.ataques.reduce((a, x, i) => x.tipo === tipo && raizA(x) === r ? a + l[i] : a, 0), o = [...c]; o[z] = Math.max(0, o[z] + d); return s(o) > s(q) && d > 0 ? c : o; }
  const a = f.ataques[z], o = [...c], v = vivas(u); o[z] = Math.max(0, o[z] + d); if (d > 0 && a.g != null) o[z] = Math.max(c[z], Math.min(o[z], u.g[a.g]?.v || 0)); if (suelta1(f, a)) { if (ademas(f, a)) o[z] = Math.min(o[z], v + (a.x === 'n' ? 1 : 0)); return o; }
  const l = f.ataques.map((x, i) => i).filter(i => f.ataques[i].tipo === tipo && !suelta1(f, f.ataques[i])), t = topeA(f, u, tipo); if (t === Infinity) return cambioV(f, u, tipo, o, z, d);
  if (d < 0 && c[z] > 0 && l.reduce((s, i) => s + c[i], 0) >= t) { const d0 = cuenta(f, { ...u, arm: null }, tipo), q = l.filter(i => i !== z && typeof f.ataques[i].x === 'string' && d0[i] > 0).sort((x, y) => (a.g != null && (f.ataques[y].g === a.g) - (f.ataques[x].g === a.g)) || d0[y] - d0[x])[0]; if (q != null && typeof a.x !== 'string') o[q]++; }
  return ajusta(f, u, tipo, o, z);
}
// Cada arma ataca una vez por fase. u.dis: 'ronda.turno.fase|arma:cuántas,…', lo que esa unidad ya ha usado. Devuelve null si nada
function gastoU(u) {
  if (!S.bat || !u.dis && !u.hecho) return null; const m = marca(), [k, l] = String(u.dis || '').split('|'); if (k === m) return Object.fromEntries((l || '').split(',').filter(Boolean).map(x => x.split(':')).map(([w, n]) => [w, +n]));
  return u.hecho === m ? { todo: 1 } : null;
}
// Qué miniaturas de la unidad han disparado ya en esta fase: '1101…'
const dispU = u => { const [k, , e] = String(u.dis || '').split('|'); return k === marca() ? e || '' : ''; };
function resto(f, u, tipo, c) {
  const g = gastoU(u); if (!g) return c; if (g.todo) return c.map(() => 0); const o = [...c]; let s = 0;
  for (const w in g) { const a = f.ataques[w]; if (!a || a.tipo !== tipo) continue; if (!suelta1(f, a)) s += g[w]; let n = g[w]; for (const i of [+w, ...f.ataques.map((x, i) => i).filter(i => i !== +w && f.ataques[i].tipo === tipo && raizA(f.ataques[i]) === raizA(a))]) { const q = Math.min(n, o[i]); o[i] -= q; n -= q; } }
  return ajusta(f, u, tipo, o, -1, Math.max(0, topeA(f, u, tipo) - s));
}
const quedaAt = (i, t) => { const us = S.bat.u; return escuadra(us, i).some(k => resto(F.get(us[k].f), us[k], t, cuenta(F.get(us[k].f), us[k], t)).some(n => n)); };
const yaAt = (i, t = S.bat.fase === 4 ? 'c' : 'd') => S.bat.u[i].hecho === marca() && (!quedaAt(i, t) || S.bat.fase === 2 && acU(i));
// Al acabar de atacar: lo usado, y el equipo elegido se queda para el resto de la batalla
function apuntaG(T) {
  const us = S.bat.u; for (const i of escuadra(T.us, T.at)) {
    const u = us[i], f = F.get(u.f), g = gastoU(u), n = {}; for (const p of T.ps) { const [k, w] = p.w.split('.'); if (+k === i) n[w] = (n[w] || 0) + p.n; }
    if (!g) for (const w in n) { const a = f.ataques[w]; if (!a) continue; const c = cuenta(f, u, a.tipo), r = l => f.ataques.reduce((s, x, q) => x.tipo === a.tipo && raizA(x) === raizA(a) ? s + (l[q] || 0) : s, 0), d = r(n) - r(c); if (d > 0) u.arm = { ...(u.arm || {}), [w]: c[w] + d }; }
    const t = { ...(g || {}) }, e = T.tm?.[i] && Object.values(n).some(x => x) ? unoS(T.tm[i], dispU(u)) : dispU(u); delete t.todo; for (const w in n) t[w] = (t[w] || 0) + n[w]; u.dis = marca() + '|' + Object.entries(t).map(x => x.join(':')).join(',') + (e ? '|' + e : ''); u.hecho = marca();
  }
  T.nA0 = S.nAt; S.nAt = {};
}
// Lo mismo en el ataque que se está preparando
function ponN(id, d) {
  const sc = escena(), [i, w] = id.split('.'), u = sc.us[i], f = F.get(u.f), l = filas(sc).filter(x => x.i === +i), y = l.find(x => x.id === id); if (!y) return; if (w === 'm') { S.nAt[id] = Math.max(0, y.n + d); return; }
  const c = f.ataques.map((a, k) => l.find(x => x.id === i + '.' + k)?.n || 0), o = cambiaN(f, u, sc.modo, c, +w, d); if (o.every((n, k) => n === c[k])) { if (d > 0) aviso(noMas ? noMas : gastoU(u) ? 'Esa arma ya ha atacado en esta fase' : `Ya atacan ${vivas(u) > 1 ? 'las ' + vivas(u) : 'todas'}`); return; }
  if (d > 0 && !cabeT(+i, o)) return aviso('Las demás no llegan o no lo ven. Quita antes otra arma');
  o.forEach((n, k) => { if (n !== c[k]) S.nAt[i + '.' + k] = n; });
}
const raizA = a => a.n.split(/ [–-] /)[0];
// Mejora de un destacamento por su nombre: primero en los que lleva el ejército
const mejDe = (ej, n) => { if (!n) return null; const de = l => l.flatMap(d => d.mejoras || []).find(m => m.n === n); return de(destDe(ej)) || de(facDe(ej?.fac)?.dest || []) || null; };
// Las armas de quien ataca, con las que da una mejora
const filas = sc => escuadra(sc.us, sc.at).flatMap(i => { const u = sc.us[i], f = F.get(u.f), ar = mejDe(sc.ej?.[0], u.mej)?.ar, l = resto(f, u, sc.modo, cuenta(f, u, sc.modo)).map((n, w) => ({ id: i + '.' + w, i, f, arma: f.ataques[w], ya: u.usado?.includes('1:' + f.ataques[w].n), n: sc.nAt?.[i + '.' + w] ?? (u.usado?.includes('1:' + f.ataques[w].n) ? 0 : n) })); if (ar) l.push({ id: i + '.m', i, f, arma: ar, ya: false, n: sc.nAt?.[i + '.m'] ?? (vivas(u) && !gastoU(u)?.m && !gastoU(u)?.todo ? 1 : 0) }); return l.filter(x => x.arma.tipo === sc.modo); });

// ---- El blanco, por grupos: la escolta delante y los personajes detrás
function blanco(us, i0, apunta) {
  const l = escuadra(us, i0), lid = l.length > 1 && (F.get(us[i0].f).fx || []).find(x => x.q === 'lid'), fs = l.map(i => F.get(us[i].f)), ofi = fs.flatMap(f => f.fx || []).find(x => x.q === 'ofi');
  // No hay dolor que vale siempre: el de la ficha, el de una mejora y el que solo para heridas mortales
  const fijos = (i, q) => [...(fs[q].fx || []), ...(us[i].mej ? mejDe(ejU(us, i), us[i].mej)?.fx || [] : [])].filter(x => !x.m && !x.si && (!x.op || opOn(us[i], x.op))), saM = l.flatMap((i, q) => fijos(i, q).filter(x => x.saM && (x.q === 'defU' || x.q === 'def' && !q)).map(x => x.saM));
  const g = l.flatMap((i, q) => us[i].g.map((x, z) => { const m = fs[q].modelos[z] || fs[q].modelos[0], SA = [fs[q].sa, apunta && m.sa, apunta && q && lid?.sa, ofi && tieneC(fs[q], 'OFFICER') && ofi.sa, ...fijos(i, q).filter(x => x.q === 'port').map(x => x.sa)].filter(Boolean); return { u: i, z, nom: m.n && us[i].g.length > 1 ? m.n : fs[q].nombre, n: x.v, herido: x.h, SV: m.SV, INV: m.INV || 0, invD: m.invD || 0, invC: m.invC || 0, H: m.H + hMas(us[i]), SA: SA.length ? Math.min(...SA) : 0, SAM: saM.length ? Math.min(...saM) : 0, red: fs[q].red || '', per: us[i].g.length > 1 ? !!m.per : tieneC(fs[q], 'CHARACTER') && !esMV(fs[q]) }; }));
  return { R: Math.max(...us[i0].g.map((x, z) => x.v || us[i0].g.length < 2 ? (fs[0].modelos[z] || fs[0].modelos[0]).R : 0)), claves: [...new Set(fs.flatMap(f => f.claves))], g, sigilo: fs.every(f => f.sigilo), fs };
}

// ---- Efectos: los de la unidad, los de sus líderes, los de unidades amigas cercanas y los del destacamento
// Los demonios que una legión lleva en su códex siguen siendo demonios para las reglas de la legión
const facR = f => f.demL ? CAOS[2] : f.faccion;
const esDe = (f, q, fac) => facR(f) === q || fac === q && (f.vale?.includes(q) && !aliDe(q).some(a => pasa(f, a.par)) || f.culto && q === CAOS[0]);
// Aliados que deja entrar una facción o uno de sus destacamentos: { par: quiénes, x: veces el tope de aliados, max: tope fijo, solo: en lugar de los de la facción }
const aliMemo = new Map(), aliDe = fac => { const f = facDe(fac); if (!f) return []; let m = aliMemo.get(f); if (!m) aliMemo.set(f, m = [f, ...f.dest].filter(d => d.ali).map(d => ({ n: d.n || d.nombre, ...d.ali }))); return m; };
// En su facción, algunas unidades ganan una clave: DEATHWING los Exterminadores, por ejemplo
const tieneG = (f, c, fac) => tieneC(f, c) || !!facDe(fac)?.gana?.[c]?.some(l => l.every(k => tieneC(f, k))), enMemo = new WeakMap(), nomEN = f => { let n = enMemo.get(f); if (n == null) enMemo.set(f, n = norm(f.en || f.nombre)); return n; };
// par puede ser una lista: vale con cumplir una de sus condiciones
const pasa = (f, p, fac) => !p || (Array.isArray(p) ? p.some(q => pasa(f, q, fac)) : (!p.k || p.k.every(c => tieneG(f, c, fac))) && (!p.o || p.o.some(c => tieneG(f, c, fac))) && !p.no?.some(c => tieneG(f, c, fac)) && (!p.f || p.f.some(q => esDe(f, q, fac))) && (!p.en || p.en.some(n => norm(n) === nomEN(f))) && (!p.H || f.modelos.every(m => m.H <= p.H)));
// Una unidad con líder tiene todas las claves de quienes la forman (19.03): una regla «para una unidad X» vale para todos
const pasaU = (fs, p, fac) => !p || (Array.isArray(p) ? p.some(q => pasaU(fs, q, fac)) : (!p.k || p.k.every(c => fs.some(f => tieneG(f, c, fac)))) && (!p.o || p.o.some(c => fs.some(f => tieneG(f, c, fac)))) && !p.no?.some(c => fs.some(f => tieneG(f, c, fac))) && (!p.f || p.f.some(q => fs.some(f => esDe(f, q, fac)))) && (!p.en || p.en.some(n => fs.some(f => norm(n) === nomEN(f)))) && (!p.H || fs.every(f => f.modelos.every(m => m.H <= p.H))));
const propia = x => !x.m && (!!x.cerca || /\(a \d+"/.test(x.n)), facDe = n => base.facciones.find(f => f.nombre === n), destDe = ej => (facDe(ej?.fac)?.dest || []).filter(d => ej.dest?.includes(d.n));
// Distancias que pide una regla: en combate siempre se cumplen; al disparar, si el alcance del arma no da para más o si lo marcáis
const DIST = { a6: 6, a9: 9, a12: 12 }, DOCS = ['asalto', 'devas', 'tact'];
const aTiro = (sc, w, k) => sc.modo === 'c' || (parseInt(w.arma.alc) || 99) <= DIST[k] || Object.keys(DIST).some(q => sc.ctx[q] && DIST[q] <= DIST[k]);
// Enfurecida siempre: lo da una habilidad de la unidad, de quien va con ella o una mejora
const furiaFija = (us, l, ej) => l.some(i => F.get(us[i].f).fx?.some(x => x.furia) || mejDe(ej, us[i].mej)?.fx?.some(x => x.furia));
const ordenesDe = ej => { const d = destDe(ej); return [...(facDe(ej?.fac)?.ord || []), ...d.flatMap(x => x.ord || []), ...d.flatMap(x => (x.mejoras || []).flatMap(m => m.ord || []))]; };
// Quien no se ha movido cumple también lo de las armas pesadas, salvo que la mesa diga que no
const esPes = x => !!(x.pes || x.quieto && !x.noPes);
function efectos(sc, W) {
  const { us, modo, ctx } = sc, [eA, eB] = sc.ej, A = escuadra(us, sc.at), B = escuadra(us, sc.de), fA = A.map(i => F.get(us[i].f)), fB = B.map(i => F.get(us[i].f)), clA = new Set(fA.flatMap(f => f.claves)), clB = new Set(fB.flatMap(f => f.claves)), L = [], nA = A.reduce((s, i) => s + vivas(us[i]), 0);
  const q = merma(us, sc.de), qa = merma(us, sc.at), tres = fA.some(f => f.fx?.some(x => x.doc3)), c = modo === 'c', furia = { at: ctx.furia || furiaFija(us, A, eA), de: ctx.furiaD || furiaFija(us, B, eB) };
  const fl = { carga: c && ctx.carga, choque: c && (ctx.choque || ctx.carga), quieto: !c && ctx.quieto, mitad: !c && ctx.mitad, obj: ctx.obj, objA: ctx.objA, objU: ctx.objU || ctx.obj || ctx.objA, afl: ctx.afl, merm: q.merm, medio: q.medio, acob: ctx.acob, acobA: ctx.acobA, acobM: ctx.acob || q.medio, acobH: ctx.acob || q.mitad, acobR: ctx.acob || q.merm, acobHA: ctx.acobA || qa.mitad, mermA: qa.merm, medioA: qa.medio, pacto: sc.pac, llego: ctx.llego, desemb: ctx.desemb, orden: ctx.ord, ordenFR: /First Rank/.test(ctx.ord || ''), cob: !c && (ctx.cob || fB.every(f => f.sigilo)), pers: fA.some(f => tieneC(f, 'CHARACTER')), r7: fB.every(f => f.modelos.every(m => m.R < 7)) }; for (const k of DOCS) fl[k] = tres || ctx.doc === k;
  const mete = (x, id, lado, sirve, auto, de, i = -1, est = '') => {
    const at = lado === 'at', cl = at ? clB : clA; if (x.furia || x.doc3 || x.ord2 || x.a && x.a !== modo || x.con && !x.con.some(k => cl.has(k)) || x.no?.some(k => cl.has(k)) || at && x.prec && !sc.per && soloPrec(x) || x.gr != null && i >= 0 && !us[i].g[x.gr]?.v || x.dan && queda(us[i]) > x.dan || x.minA && nA < x.minA) return;
    const ap0 = w => (!at || sirve(w.f)) && (!x.kw || x.kw.split('|').some(k => Motor.claves(w.arma.kw)[k])) && (!x.arma || w.arma.n.startsWith(x.arma)), ds = at ? (x.si || []).filter(k => DIST[k]) : [], ap = ds.length ? w => ap0(w) && ds.every(k => aTiro(sc, w, k)) : ap0; if (!W.some(w => w.n && ap0(w))) return;
    if (x.op && i >= 0 && !opOn(us[i], x.op)) auto = false;
    const J = sc.ju?.[at ? 0 : 1], nb = est || x.b || x.n, dura = !!J && !!us[at ? sc.at : sc.de].mk?.includes(marca() + '|' + nb), ya = !!J && !!x.pm && J.est.includes(nb), libre = dura || ya && /\(es el enemigo/.test(x.n), gast = !!x.uso && i >= 0 && us[i].usado.includes(x.n) && !dura;
    const faltan = (x.si || []).filter(k => k === 'dan' ? 0 : k === 'furia' ? !furia[lado] : DIST[k] ? !W.some(w => w.n && ap0(w) && aTiro(sc, w, k)) : !fl[k]); if (x.pm && J && !libre) { if (J.pm < x.pm) faltan.push('pm'); if (ya) faltan.push('fase'); }
    id = `${lado}/${id}/${x.n}`; L.push({ id, x, lado, de, i, ap, ap0, man: !auto, gast, faltan, nb, libre, ok: !gast && !faltan.length, on: auto || !!(sc.on[id] ?? dura), ex: x.g1 || x.b ? `${lado}/${x.g1 || x.b}` : '', por: x.num ? Math.min(x.num, sc.nu?.[id] || 0) : x.xN ? Math.floor(nA / x.xN) : 1 });
  };
  // De la ficha y de la mejora que lleva: lo suyo, lo de su unidad y lo que protege
  const fuentes = (us1, l, fs, ej) => l.flatMap((i, k) => { const m = mejDe(ej, us1[i].mej); return [[fs[k].fx || [], fs[k].id, fs[k].nombre], ...(m?.fx ? [[m.fx, 'm/' + m.n, 'Mejora']] : [])].map(y => [...y, i, k]); });
  for (const [xs, id, n, i, k] of fuentes(us, A, fA, eA)) for (const x of xs) { if (x.q === 'yo') mete(x, id, 'at', f => !k || f === fA[k], !x.m, n, i); else if (x.q === 'un') mete(x, id, 'at', () => true, !x.m, n, i); else if (x.q === 'aura' && propia(x) && pasa(fA[k], x.par, eA.fac)) mete(x, id, 'at', f => pasa(f, x.par, eA.fac), true, n, i); }
  for (const [xs, id, n, i, k] of fuentes(us, B, fB, eB)) for (const x of xs) { if (x.q === 'defU' || x.q === 'port' || x.q === 'def' && (!k || x.op)) mete(x, id, 'de', 0, !x.m, n, i); else if (x.q === 'auraD' && propia(x) && pasa(fB[k], x.par, eB.fac)) mete(x, id, 'de', 0, true, n, i); }
  [[0, fA, eA, 'aura', 'at'], [1, fB, eB, 'auraD', 'de']].forEach(([z, fs, ej, tq, lado]) => {
    const va = (xs, id, n, mia) => { for (const x of xs || []) if (x.q === tq && !(mia && propia(x)) && pasa(fs[0], x.par, ej.fac)) mete(x, 'u/' + id, lado, g => pasa(g, x.par, ej.fac), false, n); };
    for (const id of new Set(sc.am[z])) { const f = F.get(id); if (f) va(f.fx, f.id, f.nombre, fs.includes(f)); } for (const n of new Set(sc.mj?.[z] || [])) va(mejDe(ej, n)?.fx, 'm/' + n, 'Mejora');
  });
  [[eA, fA, 'at'], [eB, fB, 'de']].forEach(([ej, fs, lado]) => {
    const va = (l, id, de, est) => { for (const x of l || []) if (x.q === 'un' || x.q === 'defU') { if ((x.q === 'un') === (lado === 'at') && pasaU(fs, x.par, ej.fac)) mete(x, id, lado, () => true, !x.m, de, -1, est); } else if (/^def/.test(x.q) === (lado === 'de') && fs.some(f => pasa(f, x.par, ej.fac)) && (lado === 'at' || pasa(fs[0], x.par, ej.fac))) mete(x, id, lado, f => pasa(f, x.par, ej.fac), !x.m, de, -1, est); };
    for (const d of destDe(ej)) { va(d.fx, 'd/' + d.n, d.n); for (const e of d.estr || []) va(e.fx, 'e/' + e.n, 'Estratagema', e.n); }
    for (const f of base.facciones) if (f.fx && (f.nombre === ej.fac || ej.casa) && (lado === 'at' || facR(fs[0]) === f.nombre)) for (const x of f.fx) if (/^def/.test(x.q) === (lado === 'de')) mete(x, 'f/' + f.id, lado, g => facR(g) === f.nombre, !x.m, f.nombre);
    const o = lado === 'at' ? ctx.ord : ctx.ordD; if (o) for (const x of ordenesDe(ej).filter(y => o.split('+').includes(y.n)).flatMap(y => y.fx || [])) if (/^def/.test(x.q) === (lado === 'de')) mete(x, 'o', lado, g => facR(g) === ej.fac, true, 'Orden');
  });
  const fuera = new Set(L.filter(e => e.x.vez && e.on && e.ok).map(e => e.x.vez)); return fuera.size ? L.filter(e => !fuera.has(e.x.n)) : L;
}
const NOFX = new Set(['n', 'q', 'a', 'm', 'pm', 'uso', 'prec', 'par', 's', 'b', 'g1', 'con', 'no', 'si', 'arma', 'kw', 'gr', 'op', 'cerca']), soloPrec = x => Object.keys(x).every(k => NOFX.has(k));
function mezcla(c, x, e, us) {
  const f = e?.por ?? 1, mas = (k, v) => { if (v) c[k] = (c[k] || 0) + v * f; }, menor = (k, v) => { if (+v) c[k] = Math.min(c[k] || 9, +v); };
  // Lo que protege solo a quien lo lleva
  if (x.q === 'port' || x.op && x.q === 'def' && !x.saM) return (c.port ||= []).push({ u: e.i, sa: x.sa, saM: x.saM, red: x.red, inv: x.inv, sv: x.sv });
  mas(x.mHit > 0 ? 'hp' : 'hn', Math.abs(x.mHit || 0)); mas(x.mWound > 0 ? 'wp' : 'wn', Math.abs(x.mWound || 0)); for (const k of ['fMas', 'aMas', 'danoMas', 'hpMas', 'fp', 'mR', 'mWF', 'mWR']) mas(k, +x[k] || 0); mas('mR', +x.mRd || 0); mas(x.d1 ? 'mSave1' : 'mSave', +x.mSave || 0);
  c.rrHit = Motor.mejorRR(c.rrHit, x.rrHit); c.rrWound = Motor.mejorRR(c.rrWound, x.rrWound); for (const k of ['critHit', 'critWound']) if (+x[k]) c[k] = Math.min(c[k] || 6, +x[k]); if (+x.inv === 7) c.sinInv = 1; else menor('inv', x.inv); for (const k of ['sa', 'saM', 'sv', 'svM', 'ov']) menor(k, x[k]); for (const k of ['minH', 'aSon', 'riesgo', 'danoFijo']) if (+x[k]) c[k] = Math.max(c[k] || 0, +x[k]);
  if (x.sost && (!c.sost || Motor.media(x.sost) > Motor.media(c.sost))) c.sost = x.sost; for (const k of ['letal', 'dev', 'igcob', 'igmod', 'lanza', 'pesada', 'rrD', 'prec', 'mRie', 'sinArea', 'siMitad']) if (+x[k]) c[k] = 1; if (x.cob) c.sigilo = 1; if (x.red && c.red !== 'mitad') c.red = x.red; if (x.kwMas) c.kwMas = [...(c.kwMas || []), ...x.kwMas];
}
// Las reglas de un arma con las que le añade lo que está activo
const kwCon = (P, w) => Motor.claves(Motor.conMas(w.arma.kw, P.act.filter(e => e.x.kwMas && e.ap(w)).flatMap(e => e.x.kwMas)));
// Todo junto: armas, blanco, efectos y qué hay que sacar con cada arma
function plan(sc) {
  const W = filas(sc), bl = blanco(sc.us, sc.de, sc.ctx.apunta), per = bl.g.some(g => g.per && g.n) && bl.g.some(g => !g.per && g.n), efs = efectos({ ...sc, per }, W), act = efs.filter(e => e.on && e.ok), { cob, mitad, quieto, carga, lejos, ind, over, apunta } = sc.ctx, P = { W, bl, per, efs, act };
  // A media distancia cuenta cada miniatura: si solo lo están algunas, su arma va en dos partes
  const cer = w => { const r = sc.modo === 'd' && mitad && sc.ctx.tir?.[w.i]; if (!r) return -1; const h = r.h[w.id.split('.')[1]]; return h == null ? -1 : h >= r.v ? w.n : h && Math.min(w.n, Math.ceil(h * Math.max(1, w.n / r.v))); }, dosP = W.filter(w => w.n > 0).flatMap(w => { const h = cer(w); return h < 0 || h === w.n ? [[w, w.n, mitad]] : h ? [[w, h, mitad, 1], [w, w.n - h, false]] : [[w, w.n, false]]; });
  P.ps = dosP.map(([w, n, mitad, dos]) => { const c = { cob, mitad, quieto: esPes(sc.ctx), carga, lejos, ind, over, apunta, sigilo: bl.sigilo }, es = act.filter(e => e.ap(w)); if (sc.ctx.trab && sc.modo === 'd' && !kwCon(P, w).pistol && !es.some(e => e.x.sinTrab)) c.hn = 1; if (sc.pac) mezcla(c, sc.pac === 'letal' ? { letal: 1 } : { sost: '1' }); mezcla(c, sc.man || {}); for (const e of es) mezcla(c, e.x, e); return { ...Motor.preparar({ n, arma: w.arma }, bl, c), w: w.id, ...(dos ? { cer: 1, nombre: w.arma.n + ', de cerca' } : {}) }; });
  return P;
}
// La página en la que se está. Sin elegir ninguna: la batalla en marcha y, si no hay, el inicio
const aqui = () => location.hash.slice(1) || (S.bat && !S.bat.fin ? 'batalla' : 'inicio');
const enBat = () => aqui() === 'batalla' && !!S.bat && !S.bat.fin;
const ejDe = id => { const e = E.get(id); return e ? { fac: e.faccion, dest: e.dest || [], casa: e.casa } : null; }, ejU = (us, i) => enBat() ? S.bat.j[us[i].j] : ejDe(S.libE[us[i].j]);
function escena() {
  const b = enBat(), us = b ? S.bat.u : S.lib, a = us[S.atU]?.j || 0, l = [a, b ? us[S.deU]?.j ?? rivales(a)[0] : 1 - a];
  return { us, ju: b ? l.map(j => S.bat.j[j]) : null, at: S.atU, de: S.deU, modo: S.modo, ctx: { ...(b ? deBat(S.bat, S.atU, S.deU) : {}), ...S.ctx }, man: S.man, on: S.on, nu: S.nu || {}, pac: puedePactar(us, S.atU, b ? S.bat.j[a] : ejDe(S.libE[0])) ? S.pac : '', nAt: S.nAt, ej: l.map((j, q) => b ? S.bat.j[j] : ejDe(S.libE[q]) || { fac: F.get(us[q]?.f)?.faccion, dest: [] }), am: l.map((j, q) => b ? us.filter(u => u.j === j && vivas(u)).map(u => u.f) : (E.get(S.libE[q])?.unidades || []).map(u => u.f)), mj: l.map((j, q) => b ? us.filter(u => u.j === j && u.mej && vivas(u)).map(u => u.mej) : (E.get(S.libE[q])?.unidades || []).filter(u => u.mejora).map(u => u.mejora.n)) };
}
function puedePactar(us, i, ej) { if (!us[i]) return false; const l = escuadra(us, i).map(k => F.get(us[k].f)); return l.every(f => f?.pacto) && (!ej || ej.casa || ej.fac === CAOS[0] && !(ej.dest.includes('Renegade Warband') && !l.every(f => tieneC(f, 'DAMNED') || tieneC(f, 'DAEMON'))) || ej.dest.includes('Shadow Legion')); }
const ldDe = (us, i) => Math.min(...escuadra(us, i).flatMap(k => us[k].g.map((g, z) => g.v ? parseInt(F.get(us[k].f)?.modelos?.[z]?.LD) || 7 : 13)));

// ---- Panel de ataque
const SITU = { cob: 'El objetivo tiene cobertura', mitad: 'A media distancia o menos', quieto: 'La unidad no se ha movido', pes: 'Ninguna miniatura se ha movido más de 3"', carga: 'Ha cargado este turno', obj: 'El objetivo está en el alcance de un objetivo de misión', afl: 'El objetivo está Afligido', acob: 'El objetivo está acobardado', acobA: 'Quien ataca está acobardado', lejos: 'Está más lejos de lo que pide Conversión', apunta: 'Apuntar al personaje (Precisión)', furia: 'Quien ataca está enfurecido (Waaagh!)', furiaD: 'Quien defiende está enfurecido (Waaagh!): invulnerable 5+', objA: 'Quien ataca está en el alcance de un objetivo de misión', objU: 'Quien ataca o su objetivo está en el alcance de un objetivo de misión', a6: 'El objetivo está a 6" o menos', a9: 'El objetivo está a 9" o menos', a12: 'El objetivo está a 12" o menos', llego: 'Quien ataca ha llegado a la mesa este turno', desemb: 'Quien ataca ha desembarcado este turno', choque: 'Una de las dos unidades ha cargado este turno', trab: 'Quien dispara o recibe es un monstruo o vehículo trabado (−1)' };
const MODI = [['hpMas', 'HP o HA', [[0, 'normal'], [1, 'mejora 1'], [-1, 'empeora 1']]], ['mHit', 'Impactar', [[0, 'normal'], [1, '+1'], [-1, '−1']]], ['mWound', 'Herir', [[0, 'normal'], [1, '+1'], [-1, '−1']]], ['rrHit', 'Repetir para impactar', [['', 'no'], ['unos', 'los 1'], ['todo', 'los fallos']]], ['rrWound', 'Repetir para herir', [['', 'no'], ['unos', 'los 1'], ['dos', 'los 1 y los 2'], ['todo', 'los fallos']]], ['critHit', 'Impacto crítico con', [[0, 'normal'], [5, '5+'], [4, '4+']]], ['letal', 'Impactos letales', [[0, 'no'], [1, 'sí']]], ['sost', 'Golpes sostenidos', [['', 'no'], ['1', '1'], ['2', '2'], ['D3', 'D3']]], ['dev', 'Heridas devastadoras', [[0, 'no'], [1, 'sí']]], ['fp', 'FP', [[0, 'normal'], [1, 'mejora 1'], [2, 'mejora 2'], [-1, 'empeora 1']]], ['aMas', 'Ataques', [[0, 'normal'], [1, '+1'], [2, '+2'], [3, '+3']]], ['fMas', 'Fuerza', [[0, 'normal'], [1, '+1'], [2, '+2'], [-1, '−1']]], ['danoMas', 'Daño', [[0, 'normal'], [1, '+1']]], ['mSave', 'Salvación del objetivo', [[0, 'normal'], [1, '+1'], [-1, '−1']]], ['inv', 'Invulnerable del objetivo', [[0, 'la suya'], [7, 'ninguna'], [4, '4+'], [5, '5+'], [6, '6+']]], ['sa', 'No hay dolor del objetivo', [[0, 'el suyo'], [4, '4+'], [5, '5+'], [6, '6+']]], ['mR', 'Resistencia del objetivo', [[0, 'normal'], [1, '+1'], [-1, '−1']]]];
const quien = l => enBat() ? S.bat.j[l ? S.bat.u[S.deU]?.j ?? rivales(S.atJ)[0] : S.atJ].nom : l ? 'Quien defiende' : 'Quien ataca';
const paso = (at, v, a, b) => `<div class="paso"><button ${at}="-1" aria-label="${esc(a)}">−</button><output>${v}</output><button ${at}="1" aria-label="${esc(b)}">+</button></div>`;
const filaU = (us, i) => { const u = us[i], f = F.get(u.f), s = u.n === 1; return `<div class="arma"><div><b>${esc(f.nombre)}</b><small>${s ? `Heridas que le quedan, de ${Hde(u)}` : `Miniaturas en pie, de ${u.n}`}${!s && u.g.some(g => g.h) ? `. Una herida, con ${u.g.find(g => g.h).h} H` : ''}${[u.mej && `Mejora: ${u.mej}`, ...opsDe(u).map(o => o.n)].filter(Boolean).map(x => '. ' + esc(x)).join('')}</small></div>${paso(`data-u="${i}" data-d`, queda(u), 'Quitar una', 'Añadir una')}</div>`; };
// Lo que su ficha avisa y cambia los dados: al atacar, las reglas de sus armas; al defender, su R y su invulnerable
const avN = (f, def) => (def ? /distinta R|depende de su habilidad/ : /regla de sus armas|«Hunter»|Conversi[oó]n/).test(f.nota) ? `<p class="nota">${esc(f.nota)}</p>` : '';
// Los trozos del panel. La batalla los pone juntos (duelo); unidad contra unidad, uno por pantalla (3c-pantallas)
const notaAr = (sc, W) => { const l = [...new Set(W.map(w => w.i))].map(i => { const u = sc.us[i], f = F.get(u.f), t = topeA(f, u, sc.modo); return u.n > 1 && t < Infinity && t === vivas(u) ? `${escuadra(sc.us, sc.at).length > 1 ? esc(f.nombre) + ': atacan' : 'Atacan'} ${W.filter(w => w.i === i && !w.id.endsWith('.m') && !suelta1(f, w.arma)).reduce((s, w) => s + w.n, 0)} de ${t}.` : ''; }).filter(Boolean); return l.length ? `${l.join(' ')} Si añades un arma, se resta de otra.` : 'El número es cuántas atacan con esa arma.'; };
function trozos() {
  const sc = escena(), { us } = sc, P = plan(sc), bt = enBat(), fa = F.get(us[sc.at].f), fb = F.get(us[sc.de].f), A = escuadra(us, sc.at), B = escuadra(us, sc.de), md = S.modo;
  const kw = P.W.filter(w => w.n).map(w => kwCon(P, w)), hay = k => kw.some(x => x[k]), si = (k, l) => P.efs.some(e => (!l || e.lado === l) && e.x.si?.includes(k)), lejosA = k => md === 'd' && P.efs.some(e => e.x.si?.includes(k) && P.W.some(w => w.n && e.ap0(w) && !((parseInt(w.arma.alc) || 99) <= DIST[k])));
  const pide = [md === 'd' && !P.bl.sigilo && (si('cob') || kw.some(x => !x.ignorescover && !x.psychic)) && 'cob', md === 'd' && (hay('rapid') || hay('melta') || si('mitad')) && 'mitad', ...Object.keys(DIST).filter(lejosA), md === 'd' && (hay('heavy') || P.act.some(e => e.x.pesada)) && 'pes', md === 'd' && si('quieto') && 'quieto', md === 'c' && (hay('lance') || si('carga') || P.act.some(e => e.x.lanza)) && 'carga', md === 'c' && si('choque') && 'choque', si('furia', 'at') && !furiaFija(us, A, sc.ej[0]) && 'furia', si('furia', 'de') && !furiaFija(us, B, sc.ej[1]) && 'furiaD', si('llego') && 'llego', si('desemb') && 'desemb', si('obj') && 'obj', si('objA') && 'objA', si('objU') && !si('obj') && 'objU', si('afl') && 'afl', ['acob', 'acobM', 'acobH', 'acobR'].some(k => si(k)) && 'acob', ['acobA', 'acobHA'].some(k => si(k)) && 'acobA', md === 'd' && (A.some(i => esMV(F.get(us[i].f))) || esMV(fb)) && 'trab', hay('conv') && 'lejos', P.per && (hay('precision') || P.act.some(e => e.x.prec)) && 'apunta'].filter(Boolean);
  const elige = (l, i) => `<label>Unidad<select id="${l ? 'deU' : 'atU'}">${l && rivales(us[sc.at].j).length > 1 ? rivales(us[sc.at].j).map(j => `<optgroup label="${esc(S.bat.j[j].nom)}">${opU(j, i)}</optgroup>`).join('') : opU(us[i].j, i)}</select></label>`;
  const lids = l => { if (bt) return ''; const f = F.get(us[l].f), fac = ejDe(S.libE[l])?.fac || f.faccion, l0 = ordenF().filter(x => lista(x) && x.id !== f.id && cabe(x, fac)), q = l0.filter(x => lideraA(x, fac).includes(f.id) || apoyaA(x, fac).includes(f.id)), r = l0.filter(x => !q.includes(x) && podria(x, f)), y = us.find((u, k) => k > 1 && u.con === l), op = x => `<option value="${esc(x.id)}" ${y?.f === x.id ? 'selected' : ''}>${esc(x.nombre)}</option>`; return q.length || r.length ? `<label style="margin-top:8px">Va con<select data-ll="${l}"><option value="">nadie</option>${q.map(op).join('')}${r.length ? `<optgroup label="Otros: mirad si pueden">${r.map(op).join('')}</optgroup>` : ''}</select></label>` : ''; };
  const arma = w => `<div class="arma ${w.n ? '' : 'cero'}"><div><b>${esc(w.arma.n)}${A.length > 1 ? ` <small>${esc(w.f.nombre)}</small>` : ''}</b><small>${esc(linea(w.arma))}${w.arma.kw?.length ? '<br>' + esc(w.arma.kw.map(kwES).join(', ')) : ''}${w.ya ? '<br>Ya se ha disparado' : ''}${!w.id.endsWith('.m') && ademas(w.f, w.arma) ? '<br>Se lleva además de la suya: no resta' : ''}</small>${w.n ? P.W.filter(z => z !== w && !z.n && z.i === w.i && raizA(z.arma) === raizA(w.arma)).map(z => `<button class="modo" data-mo="${w.id}" data-a="${z.id}">Usar ${esc(z.arma.n.slice(raizA(z.arma).length + 3) || 'el normal')}</button>`).join('') : ''}</div>${paso(`data-w="${w.id}" data-d`, w.n, 'Quitar ' + w.arma.n, 'Añadir ' + w.arma.n)}</div>`;
  const usa = P.W.filter(w => w.n), no = P.W.filter(w => !w.n), ef = (e, x = '') => `<b>${esc(e.x.n)}</b>: ${esc(fxTxt(e.x))}${x}`, auto = P.act.filter(e => !e.man), grupo = l => [...l.reduce((m, e) => m.set(e.id, [...(m.get(e.id) || []), e]), new Map()).values()], suyaD = e => bt && enLin() && e.lado === 'de' && (e.x.pm || e.x.uso), man = grupo(P.efs.filter(e => e.man && !e.x.pm && !suyaD(e))), est = grupo(P.efs.filter(e => e.x.pm && !suyaD(e)));
  // Una casilla por regla, aunque haga varias cosas. Las que se excluyen (g1, b) van en el mismo grupo
  const chk = l => { const ok = l.filter(e => e.ok), e = ok[0] || l[0], x = e.x, t = [x.s && x.s + '.', !ok.length ? e.gast ? 'Ya se ha usado en esta batalla' : 'Solo ' + e.faltan.map(k => ['pm', 'fase'].includes(k) ? 'si ' + SI[k] : SI[k]).join(', ') : [e.libre ? 'ya pagada esta fase' : x.pm ? `${x.pm} PM` : ![fa.nombre, fb.nombre].includes(e.de) && (e.de === 'Mejora' ? 'es una mejora' : e.de), x.op && !e.gast && `marcadlo si lleva ${x.op}`, x.uso && 'una vez por batalla', e.lado === 'de' && 'defiende ' + quien(1)].filter(Boolean).join(', ')].filter(Boolean).join(' '); return `<label class="ch"><input type="checkbox" data-on="${esc(e.id)}" ${e.ex ? `data-g="${esc(e.ex)}"` : ''} ${ok.some(y => y.on) ? 'checked' : ''} ${ok.length ? '' : 'disabled'}><span><b>${esc(x.n)}</b>: ${esc([...new Set(l.map(y => fxTxt(y.x)))].join('; '))}<small>${esc(May(t))}</small></span></label>`; };
  // Órdenes de la Guardia y doctrinas de los Marines: en la batalla salen puestas solas
  const ords = l => facR(l ? fb : fa) === sc.ej[l].fac ? ordenesDe(sc.ej[l]).filter(o => o.fx?.some(x => /^def/.test(x.q) === !!l && (!x.a || x.a === md))) : [], elO = (k, t, l, v) => l.length ? `<label>${t}<select data-x="${k}"><option value="">ninguna</option>${(/\+/.test(v || '') ? [[v, v.replace('+', ' y ')], ...l] : l).map(([a, n]) => `<option value="${esc(a)}" ${v === a ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>` : '';
  const oA = facR(fa) === sc.ej[0].fac && (ords(0).length || si('orden') || si('ordenFR')) ? ordenesDe(sc.ej[0]) : [], elige2 = elO('ord', 'Orden de quien ataca', oA.map(o => [o.n, o.n]), sc.ctx.ord) + elO('ordD', 'Orden de quien defiende', ords(1).map(o => [o.n, o.n]), sc.ctx.ordD) + (DOCS.some(k => si(k)) && !A.some(i => F.get(us[i].f).fx?.some(x => x.doc3)) ? elO('doc', 'Doctrina de quien ataca', (facDe(sc.ej[0].fac)?.doct || []).map(d => [d.k, d.n]), sc.ctx.doc) : '');
  const q = merma(us, sc.de), pac = puedePactar(us, sc.at, bt ? S.bat.j[us[sc.at].j] : ejDe(S.libE[0])), nMan = MODI.filter(([k, , o]) => (S.man[k] ?? o[0][0]) != o[0][0]).length;
  const X = { sc, P, at: `${lids(0)}${prov(fa)}${A.map(i => filaU(us, i)).join('')}${enlF(fa)}`,
  armas: `${enBat() && yaAt(sc.at, sc.modo) ? `<p class="tir">Ya ha ${md === 'd' ? 'disparado' : 'combatido'} en esta fase.</p><button data-g="otra">Una regla le deja repetir</button>` : enBat() && md === 'd' && chocaA(sc.at) ? '<p class="tir">Ha avanzado: solo dispara con armas de Asalto.</p>' : ''}<div id="armas">${usa.map(arma).join('') || `<p class="nota">${P.W.length ? 'Nadie ataca con estas armas todavía.' : fa.ataques.length ? 'Esta unidad no tiene armas de este tipo.' : 'Esta unidad no lleva armas: no ataca, pero puede ser el objetivo.'}</p>`}</div>${no.length ? `<details id="masarmas" ${S.abA ? 'open' : ''}><summary>${A.length === 1 && us[sc.at].n === 1 ? `Puede llevar también: ${esc([...new Set(no.map(w => raizA(w.arma)))].join(', '))}` : 'Otras armas que puede llevar'}</summary>${no.map(arma).join('')}</details>` : ''}
  <p class="nota">${notaAr(sc, P.W)}${fa.eqp ? ' El equipo lo propone la app: los datos no dicen qué lleva cada una.' : ''}${fa.sineq ? ` El archivo no dice qué arma lleva: ${esc(fa.sineq)}.` : ''}</p>${A.map(i => avN(F.get(us[i].f))).join('')}`,
  de: `${lids(1)}${prov(fb)}${B.map((i, k) => stats(F.get(us[i].f)) + (k ? `<p class="nota">${esc(nomF(us[i].f))} recibe las heridas el último; se usa la R de su escolta.</p>` : '') + filaU(us, i)).join('')}
  ${P.bl.g.some(g => g.SA && g.n) ? `<p class="nota">${P.bl.g.filter(g => g.SA && g.n).map(g => `${esc(g.nom)}: No hay dolor ${g.SA}+`).join('. ')}</p>` : ''}${q.medio ? '<p class="nota">Está bajo mitad de efectivos.</p>' : q.merm ? '<p class="nota">Está mermada.</p>' : ''}${P.bl.sigilo && md === 'd' ? '<p class="nota">Tiene Sigilo: siempre a cubierto.</p>' : ''}${B.map(i => avN(F.get(us[i].f), 1)).join('')}${enlF(fb)}`,
  pacto: `${pac ? `<div class="ctx pacto"><b>Pacto oscuro</b><div class="fila" role="group" aria-label="Pacto oscuro">${[['', 'Sin pacto'], ['letal', 'Impactos letales'], ['sost', 'Golpes sostenidos 1']].map(([k, t]) => `<button data-pac="${k}" aria-pressed="${S.pac === k}" class="${S.pac === k ? 'pri' : ''}">${t}</button>`).join('')}</div></div>` : ''}`,
  situ: `${pide.length || elige2 || hay('indirectfire') ? `<div class="ctx">${pide.map(k => `<label class="ch"><input type="checkbox" data-x="${k}" ${sc.ctx[k] ? 'checked' : ''}><span>${SITU[k]}</span></label>`).join('')}${elige2}${hay('indirectfire') && md === 'd' ? `<label>Armas indirectas<select data-x="ind">${[['', 'ven al objetivo'], ['6', 'no lo ven'], ['4', 'no lo ven, pero un amigo sí y no se han movido']].map(([v, t]) => `<option value="${v}" ${(S.ctx.ind || '') === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>` : ''}</div>` : ''}`,
  auto: `${auto.length ? `<div class="ctx uno"><p class="nota">La app ya lo cuenta sola:</p>${auto.map(e => `<p>${ef(e, `${e.de === 'Mejora' ? ' <small>(mejora)</small>' : ''}${e.lado === 'de' ? ' <small>(defiende)</small>' : ''}`)}</p>${e.x.num ? `<label class="numi">${esc(e.x.numT)}<input type="number" inputmode="numeric" min="0" max="${e.x.num}" data-nu="${esc(e.id)}" value="${sc.nu[e.id] || 0}"></label>` : ''}`).join('')}</div>` : ''}`,
  man: `${man.length ? `<div class="ctx uno"><p class="nota">Marcad lo que se cumpla:</p>${man.map(chk).join('')}</div>` : ''}`, est: `${est.length ? `<div class="ctx uno"><p class="nota">Estratagemas que cambian este ataque${bt ? ' (el PM se resta solo)' : ''}:</p>${est.map(chk).join('')}</div>` : ''}`,
  mas: `<details class="ctx" style="display:block" id="mas" ${S.abM ? 'open' : ''}><summary>Otros modificadores a mano${nMan ? ` (${nMan})` : ''}</summary><div class="grid4 ancha">${MODI.map(([k, t, o]) => `<label>${t}<select data-man="${k}">${o.map(([v, n]) => `<option value="${v}" ${(S.man[k] ?? o[0][0]) == v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`).join('')}${md === 'd' ? `<label>Disparos preventivos<select data-x="over"><option value="">no</option><option value="1" ${S.ctx.over ? 'selected' : ''}>sí: solo con 6</option></select></label>` : ''}</div></details>`,
  calc: calculoHTML(sc, P) };
  if (!bt) return X;
  X.junto = `<div class="duelo"><section class="lado"><h2>${'Ataca ' + esc(quien(0))}</h2>${elige(0, sc.at)}${X.at.replace(enlF(fa), '')}
  <div class="fila" style="margin:12px 0 8px" role="group" aria-label="Tipo de ataque">${[['c', 'Combate'], ['d', 'Disparo']].map(([k, t]) => `<button data-modo="${k}" aria-pressed="${md === k}" class="${md === k ? 'pri' : ''}">${t}</button>`).join('')}</div>
  ${X.armas}${enlF(fa)}</section>${medio}
  <section class="lado def"><h2>${'Defiende ' + esc(quien(1))}</h2>${elige(1, sc.de)}${X.de}</section></div>
  ${X.pacto}${X.situ}${X.auto}${X.man}${X.est}${X.mas}${X.calc}
  <div class="accion"><p id="prev"></p><button class="pri" id="guiado">Atacar paso a paso</button><button id="tirar">Que la app tire todo</button></div><div id="res" class="res"></div>${mortalesHTML(sc)}`; return X;
}
const duelo = () => trozos().junto;
function prev() {
  const sc = escena(), P = plan(sc), v = P.bl.g.reduce((s, g) => s + g.n, 0), no = !P.ps.length || !v, otro = ajeno(); if (!$('#prev')) return; $('#tirar').disabled = $('#guiado').disabled = no || !!otro; if (no || otro) return $('#prev').textContent = otro ? 'Hay un ataque a medias en otro móvil. Lo tenéis arriba.' : v ? 'Añade al menos un arma.' : 'El objetivo está destruido.';
  const s = Motor.simular(P.ps, P.bl, 2000), una = v === 1; $('#prev').innerHTML = `Lo normal: ${una ? '' : `<b>${num(s.bajas)}</b> de ${v} bajas y `}<b>${num(s.dano)}</b> de daño. ${una ? 'Lo destruye' : 'Destruye la unidad'} el <b>${pct(s.destruye)}</b> de las veces.`;
}
