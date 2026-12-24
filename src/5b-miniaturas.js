// ---- Mis miniaturas: lo que cada uno tiene en casa, de la facción que sea
const colDe = uid => limpiaC(nube.colecciones[uid] || {}).u, tams = f => f.pts?.length ? f.pts.map(x => x[0]) : [1];
// Cómo se reparten n miniaturas en unidades que se puedan jugar: { l: tamaños, sob: las que sobran }
function reparte(f, n) {
  const t = tams(f), a = t[0], b = t.at(-1); let k = Math.ceil(n / b); if (k * a > n) k = Math.floor(n / a); if (!k) return { l: [], sob: n };
  let q = Math.min(n, k * b); const l = []; for (let i = k; i > 0; i--) { const x = Math.min(b, q - a * (i - 1)); l.push(x); q -= x; } return { l, sob: n - l.reduce((s, x) => s + x, 0) };
}
const ptsCol = (f, n, fac = f.faccion) => reparte(f, n).l.reduce((s, x, i) => s + precioF(f, x, fac, i + 1), 0);
const unid = (f, n) => { const { l, sob } = reparte(f, n), m = new Map(); for (const x of l) m.set(x, (m.get(x) || 0) + 1); return l.length ? (tams(f).at(-1) === 1 ? (n > 1 ? `${n} unidades` : '') : [...m].map(([x, k]) => `${k > 1 ? uno(k, 'unidad', 'unidades') : 'una unidad'} de ${x}`).join(' y ')) + (sob ? `. ${sob > 1 ? 'Sobran' : 'Sobra'} ${sob}` : '') : `${n === 1 ? 'Falta' : 'Faltan'} ${tams(f)[0] - n} para una unidad de ${tams(f)[0]}`.replace(/^Falta /, tams(f)[0] - n > 1 ? 'Faltan ' : 'Falta '); };
async function ponCol(cambios) { const u = { ...colDe(S.yo) }; for (const [f, n] of Object.entries(cambios)) { if (n > 0) u[f] = Math.min(999, n); else delete u[f]; } const ok = guardar('colecciones', { id: S.yo, u }); red(); return ok; }

// ---- Consejero. Mide cada unidad con el motor contra cuatro blancos de la app y compara con lo que pide cada tamaño de partida.
// Es una opinión hecha con números, no una regla: no sabe de despliegues, de la mesa ni de las habilidades que solo están escritas
const BLANCO = { tan: ['predator-destructor', 1], tro: ['intercessor-squad', 10], hor: ['boyz', 20], eli: ['terminator-squad', 5] };
const PAPEL = {
  tan: { n: 'Romper blindados', q: v => `${uno(Math.round(v), 'herida', 'heridas')} por turno a un tanque`, pide: 13, corto: 'rompen blindados', peor: 'daña a los blindados' },
  eli: { n: 'Matar élites', q: v => `${uno(Math.round(v / 3), 'exterminador', 'exterminadores')} por turno`, pide: 13, corto: 'matan élites', peor: 'mata élites' },
  tro: { n: 'Barrer tropas', q: v => `${uno(Math.round(v / 2), 'marine', 'marines')} por turno`, pide: 24, corto: 'barren tropas', peor: 'barre tropas' },
  obj: { n: 'Aguantar objetivos', q: v => uno(Math.round(v), 'unidad que puntúa', 'unidades que puntúan'), pide: 3, corto: 'aguantan objetivos' },
  rap: { n: 'Llegar rápido', q: v => uno(Math.round(v), 'unidad rápida', 'unidades rápidas'), pide: 2, corto: 'llegan rápido' },
  per: { n: 'Mandar', q: v => uno(Math.round(v), 'personaje', 'personajes'), pide: 2, corto: 'mandan' }
}, PAPELES = Object.keys(PAPEL), GOLPE = ['tan', 'eli', 'tro'];
const pideDe = (k, t) => { const p = PAPEL[k].pide; return GOLPE.includes(k) ? p * t / 1000 : k === 'per' ? t <= 500 ? 1 : t <= 1000 ? 2 : 3 : Math.max(k === 'obj' ? 2 : 1, Math.round(p * t / 1000 * (t > 1500 ? .85 : 1))); };
const basi = (f, re) => re.test(f.basicas || ''), rapida = f => (parseInt(f.modelos[0].M) || 0) >= 10 || basi(f, /Despliegue rápido|Infiltradores|Avanzadilla/) || tieneC(f, 'FLY') && (parseInt(f.modelos[0].M) || 0) >= 9;
const puntua = f => !esPers(f) && !tieneC(f, 'AIRCRAFT') && !tieneC(f, 'FORTIFICATION') && (parseInt(f.modelos[0].OC) || 0) > 0 && (tieneC(f, 'INFANTRY') || tieneC(f, 'MOUNTED') || tieneC(f, 'BEAST') || f.linea);
const medM = new Map();
// Daño medio por turno de una unidad entera a cada blanco, contando lo que cuesta llegar
function mide(f, n) {
  const k = f.id + '|' + n; if (medM.has(k)) return medM.get(k); const r = { tan: 0, eli: 0, tro: 0, hor: 0, dis: 0, com: 0 }, M = parseInt(f.modelos[0].M) || 0, lle = Math.min(.85, .5 + (M >= 8 ? .1 : 0) + (M >= 12 ? .1 : 0) + (basi(f, /Despliegue rápido/) ? .1 : 0) + (basi(f, /Infiltradores|Avanzadilla/) ? .1 : 0));
  for (const [t, [id, m]] of Object.entries(BLANCO)) {
    const T = F.get(id); if (!T) continue; const us = [nueva(0, f.id, n), nueva(1, id, m)], tot = partes(T, m).reduce((s, x, i) => s + x * (T.modelos[i] || T.modelos[0]).H, 0);
    const ve = (modo, ctx, peso) => { const P = plan({ us, at: 0, de: 1, modo, ctx, man: {}, on: {}, pac: '', nAt: {}, ej: [{ fac: f.faccion, dest: [] }, { fac: T.faccion, dest: [] }], am: [[], []] }); return Math.min(tot, P.ps.reduce((s, p) => s + cadena(p, P.bl).dano * peso(P.W.find(w => w.id === p.w).arma), 0)); };
    const al = a => { const x = parseInt(a.alc) || 24; return x <= 12 ? .65 : x <= 18 ? .8 : x <= 24 ? .92 : 1; }, d = f.ataques.some(a => a.tipo === 'd') ? (ve('d', {}, al) + ve('d', { mitad: 1 }, al)) / 2 : 0, c = f.ataques.some(a => a.tipo === 'c') ? ve('c', { carga: 1 }, () => lle) : 0;
    r[t] = Math.max(d, c) + .4 * Math.min(d, c); r.dis += d; r.com += c;
  }
  medM.set(k, r); return r;
}
// Lo que aporta una unidad a cada papel
function aporta(f, n) { const m = mide(f, n); return { tan: m.tan, eli: m.eli, tro: (m.tro * 2 + m.hor * 1.4) / 3, obj: puntua(f) ? Math.min(1.5, .5 + (parseInt(f.modelos[0].OC) || 1) * n / 20) : 0, rap: rapida(f) && !tieneC(f, 'AIRCRAFT') ? 1 : 0, per: esPers(f) ? 1 : 0, com: m.com, dis: m.dis }; }
const cubre = (l, tam) => { const v = {}; for (const p of PAPELES) { const s = l.reduce((a, u) => a + aporta(u.x, u.n)[p], 0); v[p] = { v: s, pide: pideDe(p, tam), r: s / pideDe(p, tam) }; } return v; };
// Cuánto vale un ejército: cubrir cada papel cuenta mucho, pasarse cuenta poco
const PESO = { tan: 1, eli: .8, tro: 1, obj: 1.1, rap: .5, per: .6 }, sat = (x, p) => Math.min(1, x) + (p === 'per' ? -.12 : .12) * Math.min(1.5, Math.max(0, x - 1));
const valor = (l, tam) => { const v = cubre(l, tam); return PAPELES.reduce((s, p) => s + PESO[p] * sat(v[p].r, p), 0); };

// Un ejército con lo que se tiene: se empieza por lo que más aporta por punto y luego se prueba a cambiar piezas
const topeR = (f, fac, tam) => f.epico ? 1 : tamDe(tam).rep * (esLinea(f, fac) || f.transporte ? 2 : 1);
const entra = (f, fac, casa) => lista(f) && !!f.pts?.length && (cabe(f, fac) || casa && CAOS.includes(f.faccion));
function comoE(l, fac, tam, casa, dest = []) { const us = l.map((u, i) => ({ k: 'u' + i, f: u.x.id, n: u.n, con: '', fase: '' })); const e = { nombre: '', faccion: fac, tam, casa: !!casa, dest, sg: '', notas: [], unidades: us }; juntaL(e); return e; }
// A quién acompaña cada personaje y quién es el Señor de la Guerra
function juntaL(e) {
  const fac = e.faccion, X = u => F.get(u.f), nom = u => precioF(X(u), u.n, fac), ps = e.unidades.filter(u => esPers(X(u))).sort((a, b) => nom(b) - nom(a)), lib = { l: new Set(), a: new Set() };
  for (const u of ps) { const L = lideraA(X(u), fac), A = apoyaA(X(u), fac), q = (ids, s) => e.unidades.filter(x => x !== u && ids.includes(x.f) && !s.has(x.k)).sort((a, b) => nom(b) - nom(a))[0]; let x = q(L, lib.l); if (x) { u.con = x.k; lib.l.add(x.k); } else if (x = q(A, lib.a)) { u.con = x.k; lib.a.add(x.k); } }
  const pr = ps.filter(u => facR(X(u)) === fac || X(u).vale?.includes(fac) || CAPITULOS.includes(fac) && X(u).faccion === MAR || e.casa), c = pr.find(u => X(u).sg) || pr.find(u => X(u).cmd) || pr.find(u => X(u).epico) || pr[0] || ps[0]; e.sg = c?.k || '';
}
// fij: fichas que tienen que ir sí o sí
function haz(col, fac, tam, casa, fij = [], dest = []) {
  const T = Object.entries(col).map(([id, n]) => ({ x: F.get(id), n })).filter(o => o.x && entra(o.x, fac, casa) && o.n >= tams(o.x)[0]), t0 = performance.now(); if (!T.length) return null;
  const pz = T.flatMap(o => tams(o.x).filter(s => s <= o.n).map(s => ({ x: o.x, n: s, o }))), pts = l => { const c = {}; return l.reduce((s, u) => s + precioF(u.x, u.n, fac, c[u.x.id] = (c[u.x.id] || 0) + 1), 0); };
  const cab = l => { const c = new Map(), m = new Map(); for (const u of l) { c.set(u.o, (c.get(u.o) || 0) + 1); m.set(u.o, (m.get(u.o) || 0) + u.n); } for (const [o, k] of c) if (k > topeR(o.x, fac, tam) || m.get(o) > o.n) return false; return pts(l) <= tam; };
  const memo = new Map(), lim = l => { const k = l.map(u => u.x.id + u.n).sort().join(); if (!memo.has(k)) memo.set(k, revisar(comoE(l, fac, tam, casa, dest), tam).r.filter(x => !/Señor de la Guerra/.test(x)).length); return memo.get(k); };
  const nota = l => valor(l, tam) + 1.6 * pts(l) / tam - (l.some(u => esPers(u.x)) ? 0 : .8); let l = [], v = 0;
  for (const id of fij) { const u = pz.filter(q => q.x.id === id && cab([...l, q])).at(-1); if (u && !lim([...l, u]) ) l = [...l, u]; } const nf = l.length; v = l.length ? nota(l) : 0;
  const prueba = q => { if (!cab(q)) return false; const w = nota(q); if (w <= v + 1e-6 || lim(q)) return false; l = q; v = w; return true; };
  for (;;) { const c = pz.map(u => [...l, u]).filter(cab).map(q => [nota(q) - v, q]).filter(([d]) => d > 1e-6).sort((a, b) => b[0] / (pts(b[1]) - pts(l) + 25) - a[0] / (pts(a[1]) - pts(l) + 25)); if (!c.some(([, q]) => prueba(q))) break; }
  // Cambios de una pieza por otra, y de una por dos, mientras mejoren
  for (let ok = true; ok && performance.now() - t0 < 900;) { ok = false; for (let i = nf; i < l.length && !ok; i++) { const r = l.filter((_, j) => j !== i); for (const u of pz) { if (prueba([...r, u])) { ok = true; break; } } } if (!ok) for (const u of pz) if (prueba([...l, u])) { ok = true; break; } if (!ok && l.length < 26) for (let i = nf; i < l.length && !ok; i++) { const r = l.filter((_, j) => j !== i), c = pz.map(u => [...r, u]).filter(cab).sort((a, b) => nota(b) - nota(a)).slice(0, 5); for (const q of c) for (const u of pz) if (prueba([...q, u])) { ok = true; break; } } }
  return l.length ? { l, pts: pts(l), v: cubre(l, tam), e: comoE(l, fac, tam, casa, dest) } : null;
}

// ---- Qué falta, qué comprar y qué no hace falta
const suyas = (uid, fac, casa) => Object.entries(colDe(uid)).map(([id, n]) => ({ x: F.get(id), n })).filter(o => o.x && lista(o.x)), dentroDe = (l, fac, casa) => l.filter(o => entra(o.x, fac, casa));
const facsC = () => { const m = new Map(); for (const { x, n } of suyas(S.yo)) { const p = ptsCol(x, n); for (const q of new Set([x.faccion, ...(x.faccion === MAR ? CAPITULOS.filter(c => suyas(S.yo).some(o => o.x.faccion === c)) : [])])) m.set(q, (m.get(q) || 0) + p); } return [...m].sort((a, b) => b[1] - a[1]).map(x => x[0]); };
const porque = (p, x, n) => { const a = aporta(x, n); return p === 'tan' ? `quita unas ${num(a.tan, 0)} heridas por turno a un tanque` : p === 'eli' ? `quita ${num(a.eli / 3, 1)} exterminadores por turno` : p === 'tro' ? `quita unos ${num(a.tro / 2, 0)} marines por turno` : p === 'obj' ? `se queda en un objetivo con ${(parseInt(x.modelos[0].OC) || 0) * n} de control` : p === 'rap' ? `llega pronto (${[(parseInt(x.modelos[0].M) || 0) >= 9 && 'mueve ' + x.modelos[0].M, ...['Despliegue rápido', 'Infiltradores', 'Avanzadilla'].filter(q => basi(x, new RegExp(q)))].filter(Boolean).join(', ')})` : 'es personaje'; };
const propias = new Map(), propiasDe = (fac, casa) => { const k = fac + '|' + !!casa; if (!propias.has(k) || propias.get(k).F !== F) propias.set(k, { F, l: ordenF().filter(f => entra(f, fac, casa) && !f.legends && !agente(f, fac) && !tieneC(f, 'FORTIFICATION') && (casa || f.faccion === fac || CAPITULOS.includes(fac) && f.faccion === MAR || f.vale?.includes(fac) || fac === CAOS[0] && f.culto) && !revisar(comoE([{ x: f, n: tams(f)[0] }], fac, 3000, casa), 3000).r.some(x => !/Señor de la Guerra|Apoyo/.test(x))) }); return propias.get(k).l; };
function compras(h, fac, tam, casa, col) {
  const base0 = propiasDe(fac, casa), out = [], ya = { ...col }; let l = [...h.l];
  const pr = q => { const c = {}; return q.reduce((s, u) => s + precioF(u.x, u.n, fac, c[u.x.id] = (c[u.x.id] || 0) + 1), 0); };
  for (let vez = 0; vez < (tam > 1000 ? 8 : 5); vez++) {
    const p0 = pr(l), v0 = valor(l, tam), v = cubre(l, tam), sinL = l.filter(u => !esPers(u.x)), con = u => lideraA(u, fac).concat(apoyaA(u, fac)); let c = [];
    for (const f of base0) for (const n of new Set([tams(f)[0], tams(f).at(-1)])) {
      const k = l.filter(u => u.x === f).length, p = precioF(f, n, fac, k + 1); if (p > tam * (f.modelos[0].H > 18 ? .75 : .45) || k >= topeR(f, fac, tam) || f.epico && ya[f.id] || out.some(o => o.x === f)) continue;
      if (esPers(f) && (con(f).length ? !sinL.some(u => con(f).includes(u.x.id)) : v.per.r >= 1)) continue;
      const u = { x: f, n }; let q = [...l, u], g; if (p0 + p <= tam) g = valor(q, tam) - v0 + 1.2 * p / tam; else { g = -9; for (let i = 0; i < l.length; i++) { const r = l.filter((_, j) => j !== i); if (pr([...r, u]) > tam) continue; const w = valor([...r, u], tam) - v0 + 1.2 * (pr([...r, u]) - p0) / tam; if (w > g) { g = w; q = [...r, u]; } } }
      if (g > .06) c.push({ x: f, n, p, g: g / (p + 70), q, tot: g });
    }
    const malo = q => revisar(comoE(q, fac, tam, casa), tam).r.some(x => !/Señor de la Guerra|Apoyo/.test(x)); c.sort((a, b) => b.g - a.g); while (c.length && malo(c[0].q)) c.shift(); if (!c.length) break; const o = c[0], a = aporta(o.x, o.n), gana = PAPELES.map(p => [p, PESO[p] * (sat((v[p].v + a[p]) / v[p].pide, p) - sat(v[p].r, p))]).sort((x, y) => y[1] - x[1]), pap = gana[0][0];
    o.pap = pap; o.mas = gana.slice(1).filter(x => x[1] > .1).slice(0, 1).map(x => x[0]); o.lleva = esPers(o.x) ? sinL.find(u => con(o.x).includes(u.x.id))?.x : null;
    o.otras = [...new Map(c.slice(1).filter(y => y.x !== o.x && aporta(y.x, y.n)[pap] / v[pap].pide > .15 && esPers(y.x) === esPers(o.x)).map(y => [y.x.id, y])).values()].slice(0, 3); out.push(o); l = o.q; ya[o.x.id] = (ya[o.x.id] || 0) + o.n;
  }
  return { l: out, pts: pr(l), v: cubre(l, tam) };
}
// Lo que cada uno del grupo tiene más duro y con qué se le puede hacer daño
function contra(mias) {
  return miembros().filter(u => u.id !== S.yo).map(u => {
    const l = suyas(u.id).concat(suyosDe(u.id).flatMap(e => e.unidades.map(q => ({ x: F.get(q.f), n: q.n }))).filter(o => o.x && lista(o.x))), d = [...new Map(l.map(o => [o.x.id, { x: o.x, n: Math.min(o.n, tams(o.x).at(-1)) }])).values()].filter(o => !esPers(o.x) || esMV(o.x)).map(o => ({ ...o, d: Math.max(...o.x.modelos.map(m => m.R * 2 + (7 - Math.min(m.SV, m.INV || 7)) * 2 + m.H / 2)) })).sort((a, b) => b.d - a.d)[0]; if (!d) return null;
    const mejor = mias.map(m => { const n = Math.min(m.n, tams(m.x).at(-1)); if (n < tams(m.x)[0]) return null; const us = [nueva(0, m.x.id, n), nueva(1, d.x.id, d.n)], q = ['d', 'c'].map(modo => { const P = plan({ us, at: 0, de: 1, modo, ctx: { carga: 1 }, man: {}, on: {}, pac: '', nAt: {}, ej: [{ fac: m.x.faccion, dest: [] }, { fac: d.x.faccion, dest: [] }], am: [[], []] }); return [P.ps.reduce((s, p) => s + cadena(p, P.bl).dano, 0), modo]; }).sort((a, b) => b[0] - a[0])[0]; return { x: m.x, n, d: q[0], modo: q[1] }; }).filter(Boolean).sort((a, b) => b.d - a.d)[0]; return { u, x: d.x, n: d.n, H: partes(d.x, d.n).reduce((s, k, i) => s + k * (d.x.modelos[i] || d.x.modelos[0]).H, 0), mejor };
  }).filter(Boolean);
}

// ---- La página
const MT = [['tengo', 'Lo que tengo'], ['anadir', 'Añadir'], ['consejos', 'Consejos']];
const pasoN = (f, n) => `<div class="paso"><button data-mi="${esc(f.id)}" data-d="-1" ${n ? '' : 'disabled'} aria-label="Quitar ${esc(f.nombre)}">−</button><input class="nmin" type="number" inputmode="numeric" min="0" max="999" data-mn="${esc(f.id)}" value="${n}" aria-label="Cuántas miniaturas de ${esc(f.nombre)} tienes"><button data-mi="${esc(f.id)}" data-d="1" aria-label="Añadir ${esc(f.nombre)}">+</button></div>`;
const precioT = f => f.pts?.length ? f.pts.map(([n, p]) => `${n > 1 ? n + ' por ' : ''}${mil(p)}`).join(', ') + ' puntos' : 'sin puntos';
function miniaturas() {
  const c = suyas(S.yo), t = S.mt ||= c.length ? 'tengo' : 'anadir', n = c.reduce((s, o) => s + o.n, 0), p = c.reduce((s, o) => s + ptsCol(o.x, o.n), 0);
  main.innerHTML = `<h2>Mis miniaturas</h2>${n ? `<p><b class="gr">${mil(p)}</b> puntos en ${uno(n, 'miniatura', 'miniaturas')}</p>` : '<p>Apunta lo que tienes en casa, de la facción que sea. La app va sumando los puntos, te dice qué te falta y te hace ejércitos.</p>'}
  <div class="seg" role="group" aria-label="Qué quieres ver">${MT.map(([k, x]) => `<button data-mt="${k}" aria-pressed="${t === k}">${x}</button>`).join('')}</div><div id="mt">${t === 'tengo' ? tengoHTML(c) : t === 'anadir' ? anadirHTML() : consejosHTML()}</div>`;
  if (t === 'anadir') listaM(); if (t === 'consejos') setTimeout(pintaCons, 30);
}
function tengoHTML(c) {
  const g = new Map(); for (const o of c) g.set(o.x.faccion, [...(g.get(o.x.faccion) || []), o]); const sum = l => l.reduce((s, o) => s + ptsCol(o.x, o.n), 0), ej = suyosDe(S.yo).filter(e => e.unidades.length);
  return `${[...g].sort((a, b) => sum(b[1]) - sum(a[1])).map(([fac, l]) => `<section class="fase"><h3><span>${esc(fac)}</span><span>${mil(sum(l))}</span></h3>${l.sort((a, b) => ORDEN(a.x) - ORDEN(b.x) || Col.compare(a.x.nombre, b.x.nombre)).map(o => { const q = ptsCol(o.x, o.n); return `<div class="arma"><div><b><a href="#ficha-${esc(o.x.id)}">${esc(o.x.nombre)}</a></b><small>${esc([q && `${mil(q)} puntos`, unid(o.x, o.n)].filter(Boolean).join(', '))}</small></div>${pasoN(o.x, o.n)}</div>`; }).join('')}<div class="fila" style="margin-top:10px"><button data-todo="${esc(fac)}">Hacer un ejército con todo esto</button></div></section>`).join('') || '<p class="tir">Todavía no has apuntado nada.</p>'}
  <div class="fila" style="margin-top:14px"><button class="pri" data-mt="anadir">Añadir miniaturas</button>${c.length ? '<button data-mt="consejos">Qué me falta y qué comprar</button>' : ''}</div>
  ${ej.length ? `<section class="ed" style="margin-top:18px"><h3>Traerlas de un ejército</h3><p class="nota">Apunta como tuyas las unidades de una de tus listas. No quita nada de lo que ya hay.</p><div class="fila"><label class="crece">Ejército<select id="tr-e">${ej.sort((a, b) => /tengo/i.test(b.nombre) - /tengo/i.test(a.nombre)).map(e => `<option value="${esc(e.id)}">${esc(e.nombre)}</option>`).join('')}</select></label><button id="traeE" style="align-self:flex-end">Traer</button></div></section>` : ''}`;
}
const SECC = ['Personajes', 'Línea de batalla', 'Infantería', 'Montados, bestias y monstruos', 'Vehículos y fortificaciones', 'Transportes asignados'], ORDEN = f => { const i = SECC.indexOf(f.sec); return i < 0 ? 2 : i; };
const anadirHTML = () => `<div class="fila" style="margin-top:12px"><label class="crece">Buscar<input id="mq" value="${esc(S.mq || '')}" placeholder="Bersérkeres, Land Raider…" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search"></label><label class="crece">Facción<select id="mf"><option value="">Todas</option>${porFam(facsF(), x => `<option value="${esc(x)}" ${x === S.mf ? 'selected' : ''}>${esc(nomFac(x))}</option>`)}</select></label></div><div id="lm"></div>`;
const busca = (f, q) => { const t = norm([f.nombre, f.en, ...(f.alias || [])].join(' ')); return q.split(' ').every(w => t.includes(w)); };
function listaM() {
  const el = $('#lm'); if (!el) return; const q = norm(S.mq || ''), col = colDe(S.yo), cu = x => ordenF().filter(f => f.faccion === x && lista(f)).length, mias = facsC().filter(x => facsF().includes(x));
  if (!q && !S.mf) return el.innerHTML = `${mias.length ? `<h3 style="margin-top:20px">Tus facciones</h3><div class="rej cor">${mias.map(x => `<button data-mfa="${esc(x)}"><b>${esc(nomFac(x))}</b></button>`).join('')}</div>` : ''}${FAMS.map(g => { const l = facsF().filter(x => familia(x) === g); return l.length ? `<h3 style="margin-top:20px">${g}</h3><div class="rej cor">${l.map(x => `<button data-mfa="${esc(x)}"><b>${esc(nomFac(x))}</b><small>${uno(cu(x), 'unidad', 'unidades')}</small></button>`).join('')}</div>` : ''; }).join('')}`;
  const pr = f => { const a = norm(f.nombre), b = norm(f.en || ''); return a.startsWith(q) || b.startsWith(q) ? 0 : 1; }, l = ordenF().filter(f => lista(f) && (!S.mf || f.faccion === S.mf || f.vale?.includes(S.mf) || CAPITULOS.includes(S.mf) && f.faccion === MAR) && (!q || busca(f, q)) && (!f.legends || q)), fila = f => `<div class="arma"><div><b>${esc(f.nombre)}</b><small>${esc([(!S.mf || f.faccion !== S.mf) && nomFac(f.faccion), f.en && norm(f.en) !== norm(f.nombre) && f.en, precioT(f), f.legends && 'Legends', f.casa && 'ficha de la casa'].filter(Boolean).join(' · '))}</small></div>${pasoN(f, col[f.id] || 0)}</div>`;
  el.innerHTML = q ? (l.length ? `<section class="fase">${l.sort((a, b) => pr(a) - pr(b)).slice(0, 60).map(fila).join('')}</section>${l.length > 60 ? `<p class="nota">Hay ${l.length - 60} más: escribe algo más o elige la facción.</p>` : ''}` : `<p class="tir">No encuentro «${esc(S.mq)}»${S.mf ? ` en ${esc(nomFac(S.mf))}. <button data-mfa="" class="modo">Buscar en todas</button>` : ''}</p>`) : SECC.map((s, i) => { const x = l.filter(f => ORDEN(f) === i); return x.length ? `<section class="fase"><h3><span>${s}</span></h3>${x.map(fila).join('')}</section>` : ''; }).join('');
}

// ---- Consejos
const tamsC = () => (base.reglas.tamanos || []).map(t => t.p), facC = () => { const l = facsC(); return S.cf && (l.includes(S.cf) || facsF().includes(S.cf)) ? S.cf : l[0] || ''; };
function consejosHTML() {
  const l = facsC(), fac = facC(), tam = S.ct || 1000; if (!l.length) return '<p class="tir">Primero apunta lo que tienes en «Añadir». Con eso te digo qué te falta.</p>';
  return `<div class="fila" style="margin-top:12px"><label class="crece">Ejército de<select id="cf"><optgroup label="De lo que tienes">${l.map(x => `<option value="${esc(x)}" ${x === fac ? 'selected' : ''}>${esc(x)}</option>`).join('')}</optgroup>${porFam(facsF().filter(x => !l.includes(x)), x => `<option value="${esc(x)}" ${x === fac ? 'selected' : ''}>${esc(x)}</option>`)}</select></label><label class="crece">Para partidas de<select id="ct">${tamsC().map(t => `<option value="${t}" ${t === tam ? 'selected' : ''}>${mil(t)} puntos</option>`).join('')}</select></label></div>
  ${CAOS.includes(fac) ? `<label class="ch"><input type="checkbox" id="cc" ${S.cc ? 'checked' : ''}><span>Con la regla de la casa<small>Se mezcla cualquier unidad del Caos, como en Filii Mortis</small></span></label>` : ''}<div id="cons"><p class="nota">Calculando…</p></div>`;
}
let consM = { k: '' };
function aconseja(fac, tam, casa) { const col = colDe(S.yo), fij = arr(S.cs).filter(i => col[i]), k = JSON.stringify([col, fac, tam, casa, fij]); if (consM.k !== k) { const h = haz(col, fac, tam, casa, fij) || { l: [], pts: 0, v: cubre([], tam) }; consM = { k, h, c: compras(h, fac, tam, casa, col) }; } return consM; }
const nomN = (x, n) => `${x.nombre}${n > 1 ? ` × ${n}` : ''}`, listaT = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' y ' + l.at(-1) : l[0] || '';
function pintaCons() {
  const el = $('#cons'); if (!el) return; const fac = facC(), tam = S.ct || 1000, casa = !!S.cc && CAOS.includes(fac), { h, c } = aconseja(fac, tam, casa), mias = suyas(S.yo), den = dentroDe(mias, fac, casa), fuera = mias.filter(o => !den.includes(o)), todo = cubre(den.flatMap(o => reparte(o.x, o.n).l.map(n => ({ x: o.x, n }))), tam);
  const est = r => r >= 1.35 ? ['de sobra', 'ok'] : r >= .8 ? ['bien', 'ok'] : r >= .45 ? ['justo', 'va'] : ['te falta', 'no'], quien = p => [...new Map(h.l.map(u => [u.x.id, [u.x.nombre, aporta(u.x, u.n)[p]]])).values()].filter(x => x[1] > (GOLPE.includes(p) ? h.v[p].pide * .12 : .4)).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]);
  const media = den.filter(o => { const r = reparte(o.x, o.n); return r.sob && !o.x.epico; }).map(o => { const t = tams(o.x)[0], n = reparte(o.x, o.n), f = n.l.length ? (n.sob >= t ? 0 : t - n.sob) : t - o.n; return f > 0 && f < t ? `${o.x.nombre}: con ${uno(f, 'miniatura más', 'miniaturas más')} tienes otra unidad de ${t}.` : ''; }).filter(Boolean);
  const topes = den.filter(o => !o.x.epico && reparte(o.x, o.n).l.length >= topeR(o.x, fac, tam)).map(o => `${o.x.nombre}: ya tienes ${uno(reparte(o.x, o.n).l.length, 'unidad', 'unidades')} y a ${mil(tam)} puntos el máximo es ${topeR(o.x, fac, tam)}.`), sobran = PAPELES.filter(p => p !== 'per' && todo[p].r >= 1.35);
  // Lo que se parece a lo que ya tiene y rinde menos por punto
  const ptosDe = (x, n) => precioF(x, n, fac), malas = propiasDe(fac, casa).filter(f => (casa || f.faccion === fac || f.faccion === MAR) && !colDe(S.yo)[f.id] && !esPers(f) && !c.l.some(o => o.x === f || o.otras.some(y => y.x === f))).map(f => { const n = tams(f).at(-1), a = aporta(f, n), p = ptosDe(f, n), pap = GOLPE.map(k => [k, a[k] / pideDe(k, tam)]).sort((x, y) => y[1] - x[1])[0][0]; if (todo[pap].r < 1 || esMV(f) && pap !== 'tan') return null; const m = den.map(o => { const q = Math.min(o.n, tams(o.x).at(-1)); return q < tams(o.x)[0] || esPers(o.x) || esMV(o.x) !== esMV(f) ? null : [o.x, aporta(o.x, q)[pap] / ptosDe(o.x, q)]; }).filter(Boolean).sort((x, y) => y[1] - x[1])[0]; return m && m[1] > 1.3 * a[pap] / p ? { f, m: m[0], pap, r: m[1] / (a[pap] / p) } : null; }).filter(Boolean).sort((x, y) => y.r - x.r).slice(0, 4);
  const agru = l => { const m = new Map(); for (const u of l) { const k = nomN(u.x, u.n); m.set(k, (m.get(k) || 0) + 1); } return [...m].map(([k, n]) => n > 1 ? `${k} (${n} unidades)` : k); }, quedan = den.map(o => { const n = h.l.filter(u => u.x === o.x).reduce((s, u) => s + u.n, 0), q = reparte(o.x, o.n).l.reduce((s, x) => s + x, 0) - n; return q > 0 ? nomN(o.x, q) : ''; }).filter(Boolean), li = l => `<ul class="lis">${l.map(x => `<li>${x}</li>`).join('')}</ul>`, vs = contra(den);
  el.innerHTML = `<section class="tir"><p style="margin:0">${h.l.length ? `Con lo que tienes, mi mejor lista de ${esc(fac)} llega a <b class="gr">${mil(h.pts)}</b> de ${mil(tam)} puntos.` : `Todavía no tienes una unidad completa para un ejército de ${esc(fac)}.`}</p>${h.l.length ? `<p class="nota">${esc(listaT(agru(h.l)))}.</p>${quedan.length ? `<p class="nota">Se quedan fuera: ${esc(listaT(quedan))}.</p>` : ''}<button class="pri" id="haz" style="margin-top:4px">Guardar este ejército</button>` : ''}${den.length > 1 ? `<details id="fijas" ${S.abJF ? 'open' : ''}><summary>Unidades que quiero llevar sí o sí${arr(S.cs).some(i => den.some(o => o.x.id === i)) ? ` (${arr(S.cs).filter(i => den.some(o => o.x.id === i)).length})` : ''}</summary>${den.filter(o => o.n >= tams(o.x)[0]).map(o => `<label class="ch"><input type="checkbox" data-cs="${esc(o.x.id)}" ${arr(S.cs).includes(o.x.id) ? 'checked' : ''}><span>${esc(o.x.nombre)}</span></label>`).join('')}</details>` : ''}</section>
  <h3 style="margin-top:24px">Qué tienes y qué te falta</h3><div class="paps">${PAPELES.map(p => { const x = h.v[p], [t, k] = est(x.r), q = quien(p); return `<div class="pap ${k}"><b>${PAPEL[p].n}</b><em>${t}</em><i><u style="width:${Math.min(100, Math.round(x.r * 74))}%"></u></i><small>${PAPEL[p].q(x.v)}; lo normal son ${num(x.pide / (p === 'eli' ? 3 : p === 'tro' ? 2 : 1), 0)}.${q.length ? ' ' + esc(listaT(q)) + '.' : ''}</small></div>`; }).join('')}</div>
  <h3 style="margin-top:24px">Qué comprar</h3>${c.l.length ? `${c.l.map((o, i) => `<div class="comp"><span class="nu">${i + 1}</span><div><b><a href="#ficha-${esc(o.x.id)}">${esc(nomN(o.x, o.n))}</a></b> <span class="pt">${mil(o.p)} puntos</span><p>${esc(May(PAPEL[o.pap].n))}: ${esc(porque(o.pap, o.x, o.n))}${o.lleva ? ` y puede ir con ${esc(o.lleva.nombre)}` : ''}${o.mas.length ? `. También ${esc(PAPEL[o.mas[0]].corto.replace(/n( |$)/, '$1'))}` : ''}.</p>${o.otras.length ? `<small>Si no: ${esc(listaT(o.otras.map(y => `${nomN(y.x, y.n)} (${mil(y.p)})`)).replace(/ y (?=[^,]*$)/, ' o '))}.</small>` : ''}<button class="modo" data-comp="${esc(o.x.id)}" data-n="${o.n}">Ya la tengo</button></div></div>`).join('')}<p class="nota">Con todo esto tendrías ${mil(c.pts)} puntos para partidas de ${mil(tam)}.</p>` : `${h.pts >= tam * .9 && PAPELES.every(p => h.v[p].r > .75) ? `<p class="bien">Nada: para ${mil(tam)} puntos lo tienes todo cubierto.</p>` : `<p>En ${h.pts < tam ? `los ${mil(tam - h.pts)} puntos que te quedan` : 'esta lista'} no encuentro nada que la mejore.</p>`}${tamsC().find(t => t > tam) ? `<button data-ct="${tamsC().find(t => t > tam)}">Mirar para ${mil(tamsC().find(t => t > tam))} puntos</button>` : ''}`}${media.length ? `<p style="margin:14px 0 0"><b>Completar lo que tienes a medias</b></p>${li(media.map(esc))}` : ''}
  <h3 style="margin-top:24px">Qué no te hace falta</h3>${topes.length || sobran.length || malas.length ? li([...(sobran.length ? [`Más unidades para ${listaT(sobran.map(p => PAPEL[p].n.toLowerCase())).replace(/ y (?=[^,]*$)/, sobran.length > 1 ? ' o ' : ' y ')}: vas de sobra.`] : []), ...topes.map(esc), ...malas.map(m => `${esc(m.f.nombre)}: por los mismos puntos ${PAPEL[m.pap].peor} menos que ${esc(m.m.nombre)}, que ya tienes.`)]) : '<p class="nota">De momento nada te sobra.</p>'}${fuera.length ? `<p class="nota">No entran en un ejército de ${esc(fac)}: ${esc(listaT(fuera.map(o => nomN(o.x, o.n))))}.</p>` : ''}
  ${vs.length ? `<h3 style="margin-top:24px">Contra los de tu grupo</h3>${li(vs.map(q => `<b>${esc(q.u.nombre)}</b>: lo más duro que tiene es ${esc(nomN(q.x, q.n))} (R ${q.x.modelos[0].R}, ${q.H} heridas).${q.mejor?.d > .4 ? ` Lo que más daño le hace de lo tuyo: ${esc(q.mejor.x.nombre)}, unas ${num(q.mejor.d, 0)} heridas ${q.mejor.modo === 'c' ? 'en combate' : 'disparando'}.` : ' No tienes nada que le haga daño.'}`))}` : ''}
  <p class="nota" style="margin-top:20px">Son consejos de la app, sacados de los números de las fichas, no reglas. Mide cada unidad con su equipo de siempre contra un tanque (R 10), diez marines, cinco exterminadores y veinte orkos. No cuenta las habilidades que solo están escritas.</p>`;
}
// Guardar como ejército propio lo que propone la app o todo lo de una facción
async function guardaL(e, nombre, nota) { const id = idE(nombre), x = { ...e, id, nombre, uid: S.yo, jugador: soyYo().nombre, notas: nota ? [nota] : [], unidades: e.unidades.map(u => ({ ...u, fase: 'Unidades' })) }; for (const u of x.unidades) { const k = libreK({ unidades: x.unidades.filter(q => q !== u) }, u.f); for (const q of x.unidades) if (q.con === u.k) q.con = k; if (x.sg === u.k) x.sg = k; u.k = k; } if (await guardar('ejercitos', x)) { location.hash = 'ejercito-' + id; aviso('Ejército guardado: cámbialo a tu gusto'); } }
function todoDe(fac) { const l = suyas(S.yo).filter(o => o.x.faccion === fac).flatMap(o => reparte(o.x, o.n).l.map(n => ({ x: o.x, n }))), e = comoE(l, fac, 2000), p = total(limpiaE(e)); e.tam = tamsC().find(t => t >= p) || tamsC().at(-1); if (!l.length) return aviso('Todavía no tienes ninguna unidad completa'); return guardaL(e, `Todo lo de ${nomFac(fac)}`, 'Hecho por la app con todas tus miniaturas de esta facción.'); }
function mando(f, d) { const n = colDe(S.yo)[f] || 0, t = tams(F.get(f))[0]; return ponCol({ [f]: Math.max(0, n + d * t) }); }
