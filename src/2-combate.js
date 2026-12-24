// ---- Unidades en juego: { j: jugador, k: clave en su ejército, f: ficha, n: al empezar, g: [{ v: en pie, h: heridas de la que está herida (0 = ninguna) }] por perfil, con: a quién acompaña, hecho, usado, acob, sg, arm }
const partes = (f, n) => {
  const ms = f?.modelos || []; if (ms.length < 2) return [n];
  const c = ms.map(m => { if (typeof m.x === 'number') return m.x; const q = String(m.x || '').match(/^(\d+)\/(\d+)$/); return q ? Math.round(n * q[1] / q[2]) : null; }), i = c.indexOf(null), d = c.map(x => x ?? 1);
  const z = i >= 0 ? i : 0; d[z] = 0; d[z] = Math.max(0, n - d.reduce((a, b) => a + b, 0)); return d;
};
const nueva = (j, id, n, o = {}) => ({ j, k: '', f: id, n, g: partes(F.get(id), n).map(v => ({ v, h: 0 })), con: -1, hecho: '', usado: [], acob: false, sg: false, arm: null, ...o });
const vivas = u => u ? u.g.reduce((s, g) => s + g.v, 0) : 0, Hde = u => F.get(u.f)?.modelos?.[0]?.H || 1;
const queda = u => u.n === 1 ? vivas(u) ? u.g[0].h || Hde(u) : 0 : vivas(u);
const escuadra = (us, i) => [i, ...us.map((u, k) => k).filter(k => k !== i && us[k].con === i && vivas(us[k]) && lista(F.get(us[k].f)))];
const cabeza = (us, i) => vivas(us[i]) > 0 && !(us[i].con >= 0 && vivas(us[us[i].con]) > 0);
const nomEsc = (us, i) => escuadra(us, i).map(k => nomF(us[k].f)).join(' + ');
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
  f.ataques.forEach((a, i) => { if (a.tipo === tipo) (bol[a.g ?? '*'] ||= []).push([i, u.arm?.[i] ?? a.x, (a.kw || []).some(k => /^extra attacks/i.test(k))]); });
  for (const b in bol) {
    const v = b === '*' ? tot : u.g[b]?.v || 0, n0 = b === '*' ? u.n : p0[b] || 0, l = bol[b];
    for (const [i, x] of l) out[i] = x === 'n' ? v : x === 'r' ? 0 : u.n === 1 ? v && +x || 0 : v < n0 && +x <= n0 ? Math.min(v, +x) : v && +x || 0;
    const nu = l.filter(([, x, ex]) => !ex && x !== 'n' && x !== 'r').map(([i]) => i), s0 = l.reduce((s, [i, x]) => nu.includes(i) ? s + +x : s, 0); let s = nu.reduce((a, i) => a + out[i], 0);
    const tope = u.n === 1 || v >= n0 ? Infinity : s0 > n0 ? Math.round(s0 * v / n0) : v;
    while (s > tope) { const i = nu.reduce((a, c) => out[c] > out[a] ? c : a); out[i]--; s--; }
    for (const [i, x] of l) if (x === 'r') out[i] = Math.max(0, v - s);
  }
  return out;
}
const raizA = a => a.n.split(/ [–-] /)[0];
const filas = sc => escuadra(sc.us, sc.at).flatMap(i => { const u = sc.us[i], f = F.get(u.f); return cuenta(f, u, sc.modo).map((n, w) => ({ id: i + '.' + w, i, f, arma: f.ataques[w], ya: u.usado?.includes('1:' + f.ataques[w].n), n: sc.nAt?.[i + '.' + w] ?? (u.usado?.includes('1:' + f.ataques[w].n) ? 0 : n) })).filter(x => x.arma.tipo === sc.modo); });

// ---- El blanco, por grupos: la escolta delante y los personajes detrás
function blanco(us, i0, apunta) {
  const l = escuadra(us, i0), lid = l.length > 1 && (F.get(us[i0].f).fx || []).find(x => x.q === 'lid'), fs = l.map(i => F.get(us[i].f));
  const g = l.flatMap((i, q) => us[i].g.map((x, z) => { const m = fs[q].modelos[z] || fs[q].modelos[0], SA = [fs[q].sa, apunta && m.sa, apunta && q && lid?.sa].filter(Boolean); return { u: i, z, nom: m.n && us[i].g.length > 1 ? m.n : fs[q].nombre, n: x.v, herido: x.h, SV: m.SV, INV: m.INV || 0, invD: m.invD || 0, invC: m.invC || 0, H: m.H, SA: SA.length ? Math.min(...SA) : 0, red: fs[q].red || '', per: us[i].g.length > 1 ? !!m.per : tieneC(fs[q], 'CHARACTER') && !esMV(fs[q]) }; }));
  return { R: Math.max(...us[i0].g.map((x, z) => x.v || us[i0].g.length < 2 ? (fs[0].modelos[z] || fs[0].modelos[0]).R : 0)), claves: [...new Set(fs.flatMap(f => f.claves))], g, sigilo: fs.every(f => f.sigilo), fs };
}

// ---- Efectos: los de la unidad, los de sus líderes, los de unidades amigas cercanas y los del destacamento
// Los demonios que una legión lleva en su códex siguen siendo demonios para las reglas de la legión
const facR = f => f.demL ? CAOS[2] : f.faccion;
const esDe = (f, q, fac) => facR(f) === q || fac === q && (f.vale?.includes(q) || f.culto && q === CAOS[0]);
const pasa = (f, p, fac) => !p || (!p.k || p.k.every(c => tieneC(f, c))) && (!p.o || p.o.some(c => tieneC(f, c))) && !p.no?.some(c => tieneC(f, c)) && (!p.f || p.f.some(q => esDe(f, q, fac))) && (!p.en || p.en.includes(f.en));
const propia = x => !x.m && /\(a \d+"/.test(x.n), facDe = n => base.facciones.find(f => f.nombre === n), destDe = ej => (facDe(ej?.fac)?.dest || []).filter(d => ej.dest?.includes(d.n));
function efectos(sc, W) {
  const { us, modo, ctx } = sc, [eA, eB] = sc.ej, A = escuadra(us, sc.at), B = escuadra(us, sc.de), fA = A.map(i => F.get(us[i].f)), fB = B.map(i => F.get(us[i].f)), clB = new Set(fB.flatMap(f => f.claves)), L = [];
  const q = merma(us, sc.de), fl = { carga: modo === 'c' && ctx.carga, quieto: modo === 'd' && ctx.quieto, obj: ctx.obj, afl: ctx.afl, merm: q.merm, medio: q.medio, pacto: sc.pac };
  const mete = (x, id, lado, sirve, auto, de, i = -1) => {
    if (x.a && x.a !== modo || lado === 'at' && (x.con && !x.con.some(c => clB.has(c)) || x.no?.some(c => clB.has(c)) || x.prec && !sc.per) || x.gr != null && i >= 0 && !us[i].g[x.gr]?.v || x.dan && queda(us[i]) > x.dan) return;
    const ap = w => (lado === 'de' || sirve(w.f)) && (!x.kw || Motor.claves(w.arma.kw)[x.kw]) && (!x.arma || w.arma.n.startsWith(x.arma)); if (!W.some(w => w.n && ap(w))) return;
    const J = sc.ju?.[lado === 'at' ? 0 : 1], gast = !!x.uso && i >= 0 && us[i].usado.includes(x.n), faltan = (x.si || []).filter(k => k !== 'dan' && !fl[k]); if (x.pm && J) { if (J.pm < x.pm) faltan.push('pm'); if (J.est.includes(x.n)) faltan.push('fase'); } L.push({ id, x, lado, de, i, ap, man: !auto, gast, faltan, ok: !gast && !faltan.length, on: auto || !!sc.on[id] });
  };
  A.forEach((i, k) => (fA[k].fx || []).forEach((x, z) => { const id = `a/${fA[k].id}/${z}`, n = fA[k].nombre; if (x.q === 'yo') mete(x, id, 'at', f => !k || f === fA[k], !x.m, n, i); else if (x.q === 'un') mete(x, id, 'at', () => true, !x.m, n, i); else if (x.q === 'aura' && propia(x) && pasa(fA[k], x.par, eA.fac)) mete(x, id, 'at', f => pasa(f, x.par, eA.fac), true, n, i); }));
  B.forEach((i, k) => (fB[k].fx || []).forEach((x, z) => { const id = `b/${fB[k].id}/${z}`, n = fB[k].nombre; if (x.q === 'defU' || x.q === 'def' && !k) mete(x, id, 'de', 0, !x.m, n, i); else if (x.q === 'auraD' && propia(x) && pasa(fB[k], x.par, eB.fac)) mete(x, id, 'de', 0, true, n, i); }));
  [[sc.am[0], fA, eA, 'aura', 'at'], [sc.am[1], fB, eB, 'auraD', 'de']].forEach(([l, fs, ej, tq, lado]) => { for (const id of new Set(l)) { const f = F.get(id); if (!f || fs.includes(f) && f.epico) continue; (f.fx || []).forEach((x, z) => { if (x.q === tq && !(fs.includes(f) && propia(x)) && pasa(fs[0], x.par, ej.fac)) mete(x, `u/${f.id}/${z}`, lado, g => pasa(g, x.par, ej.fac), false, f.nombre); }); } });
  [[eA, fA, 'at'], [eB, fB, 'de']].forEach(([ej, fs, lado]) => {
    const va = (l, id, de) => (l || []).forEach((x, z) => { if (/^def/.test(x.q) === (lado === 'de') && fs.some(f => pasa(f, x.par, ej.fac)) && (lado === 'at' || pasa(fs[0], x.par, ej.fac))) mete(x, `${lado[0]}${id}/${z}`, lado, f => pasa(f, x.par, ej.fac), !x.m, de); });
    for (const d of destDe(ej)) { va(d.fx, 'd/' + d.n, d.n); for (const e of d.estr || []) va(e.fx, 'e/' + e.n, 'Estratagema'); }
    if (lado === 'at') for (const f of base.facciones) if (f.fx && (f.nombre === ej.fac || ej.casa)) f.fx.forEach((x, z) => mete(x, `f/${f.id}/${z}`, 'at', g => facR(g) === f.nombre, !x.m, f.nombre));
  });
  return L;
}
function mezcla(c, x) {
  const mas = (k, v) => { if (v) c[k] = (c[k] || 0) + v; };
  mas(x.mHit > 0 ? 'hp' : 'hn', Math.abs(x.mHit || 0)); mas(x.mWound > 0 ? 'wp' : 'wn', Math.abs(x.mWound || 0)); for (const k of ['fMas', 'aMas', 'danoMas', 'hpMas', 'fp', 'mR', 'mWF']) mas(k, +x[k] || 0); mas('mR', +x.mRd || 0); mas(x.d1 ? 'mSave1' : 'mSave', +x.mSave || 0);
  c.rrHit = Motor.mejorRR(c.rrHit, x.rrHit); c.rrWound = Motor.mejorRR(c.rrWound, x.rrWound); for (const k of ['critHit', 'critWound']) if (+x[k]) c[k] = Math.min(c[k] || 6, +x[k]); for (const k of ['inv', 'sa']) if (+x[k]) k === 'inv' && +x[k] === 7 ? c.sinInv = 1 : c[k] = Math.min(c[k] || 9, +x[k]);
  if (x.sost && (!c.sost || Motor.media(x.sost) > Motor.media(c.sost))) c.sost = x.sost; for (const k of ['letal', 'dev', 'igcob', 'igmod', 'lanza', 'pesada', 'riesgo', 'rrD', 'prec']) if (+x[k]) c[k] = 1; if (x.cob) c.sigilo = 1; if (x.red && c.red !== 'mitad') c.red = x.red;
}
// Todo junto: armas, blanco, efectos y qué hay que sacar con cada arma
function plan(sc) {
  const W = filas(sc), bl = blanco(sc.us, sc.de, sc.ctx.apunta), per = bl.g.some(g => g.per && g.n) && bl.g.some(g => !g.per && g.n), efs = efectos({ ...sc, per }, W), act = efs.filter(e => e.on && e.ok), { cob, mitad, quieto, carga, lejos, ind, over, apunta } = sc.ctx;
  const ps = W.filter(w => w.n > 0).map(w => { const c = { cob, mitad, quieto, carga, lejos, ind, over, apunta, sigilo: bl.sigilo }; if (sc.ctx.trab && sc.modo === 'd' && !Motor.claves(w.arma.kw).pistol) c.hn = 1; if (sc.pac) mezcla(c, sc.pac === 'letal' ? { letal: 1 } : { sost: '1' }); mezcla(c, sc.man || {}); for (const e of act) if (e.ap(w)) mezcla(c, e.x); return { ...Motor.preparar({ n: w.n, arma: w.arma }, bl, c), w: w.id }; });
  return { W, bl, per, efs, act, ps };
}
// La página en la que se está. Sin elegir ninguna: la batalla en marcha y, si no hay, el inicio
const aqui = () => location.hash.slice(1) || (S.bat && !S.bat.fin ? 'batalla' : 'inicio');
const enBat = () => aqui() === 'batalla' && !!S.bat && !S.bat.fin;
const ejDe = id => { const e = E.get(id); return e ? { fac: e.faccion, dest: e.dest || [], casa: e.casa } : null; };
function escena() {
  const b = enBat(), us = b ? S.bat.u : S.lib, a = us[S.atU]?.j || 0, l = [a, 1 - a];
  return { us, ju: b ? l.map(j => S.bat.j[j]) : null, at: S.atU, de: S.deU, modo: S.modo, ctx: S.ctx, man: S.man, on: S.on, pac: puedePactar(us, S.atU, b ? S.bat.j[a] : ejDe(S.libE[0])) ? S.pac : '', nAt: S.nAt, ej: l.map((j, q) => b ? S.bat.j[j] : ejDe(S.libE[q]) || { fac: F.get(us[q]?.f)?.faccion, dest: [] }), am: l.map((j, q) => b ? us.filter(u => u.j === j && vivas(u)).map(u => u.f) : (E.get(S.libE[q])?.unidades || []).map(u => u.f)) };
}
function puedePactar(us, i, ej) { if (!us[i]) return false; const l = escuadra(us, i).map(k => F.get(us[k].f)); return l.every(f => f?.pacto) && (!ej || ej.casa || ej.fac === CAOS[0] && !(ej.dest.includes('Renegade Warband') && !l.every(f => tieneC(f, 'DAMNED') || tieneC(f, 'DAEMON'))) || ej.dest.includes('Shadow Legion')); }
const ldDe = (us, i) => Math.min(...escuadra(us, i).flatMap(k => us[k].g.map((g, z) => g.v ? parseInt(F.get(us[k].f)?.modelos?.[z]?.LD) || 7 : 13)));

// ---- Panel de ataque
const SITU = { cob: 'El objetivo tiene cobertura', mitad: 'A media distancia o menos', quieto: 'La unidad no se ha movido', pesada: 'Ninguna miniatura se ha movido más de 3"', carga: 'Ha cargado este turno', obj: 'El objetivo está en el alcance de un objetivo de misión', afl: 'El objetivo está Afligido', lejos: 'Está más lejos de lo que pide Conversión', apunta: 'Apuntar al personaje (Precisión)', trab: 'Quien dispara o recibe es un monstruo o vehículo trabado (−1)' };
const MODI = [['hpMas', 'HP o HA', [[0, 'normal'], [1, 'mejora 1'], [-1, 'empeora 1']]], ['mHit', 'Impactar', [[0, 'normal'], [1, '+1'], [-1, '−1']]], ['mWound', 'Herir', [[0, 'normal'], [1, '+1'], [-1, '−1']]], ['rrHit', 'Repetir para impactar', [['', 'no'], ['unos', 'los 1'], ['todo', 'los fallos']]], ['rrWound', 'Repetir para herir', [['', 'no'], ['unos', 'los 1'], ['todo', 'los fallos']]], ['critHit', 'Impacto crítico con', [[0, 'normal'], [5, '5+'], [4, '4+']]], ['letal', 'Impactos letales', [[0, 'no'], [1, 'sí']]], ['sost', 'Golpes sostenidos', [['', 'no'], ['1', '1'], ['2', '2'], ['D3', 'D3']]], ['dev', 'Heridas devastadoras', [[0, 'no'], [1, 'sí']]], ['fp', 'FP', [[0, 'normal'], [1, 'mejora 1'], [2, 'mejora 2'], [-1, 'empeora 1']]], ['aMas', 'Ataques', [[0, 'normal'], [1, '+1'], [2, '+2'], [3, '+3']]], ['fMas', 'Fuerza', [[0, 'normal'], [1, '+1'], [2, '+2'], [-1, '−1']]], ['danoMas', 'Daño', [[0, 'normal'], [1, '+1']]], ['mSave', 'Salvación del objetivo', [[0, 'normal'], [1, '+1'], [-1, '−1']]], ['inv', 'Invulnerable del objetivo', [[0, 'la suya'], [7, 'ninguna'], [4, '4+'], [5, '5+'], [6, '6+']]], ['sa', 'No hay dolor del objetivo', [[0, 'el suyo'], [4, '4+'], [5, '5+'], [6, '6+']]], ['mR', 'Resistencia del objetivo', [[0, 'normal'], [1, '+1'], [-1, '−1']]]];
const quien = l => enBat() ? S.bat.j[l ? 1 - S.atJ : S.atJ].nom : l ? 'Quien defiende' : 'Quien ataca';
const paso = (at, v, a, b) => `<div class="paso"><button ${at}="-1" aria-label="${esc(a)}">−</button><output>${v}</output><button ${at}="1" aria-label="${esc(b)}">+</button></div>`;
const filaU = (us, i) => { const u = us[i], f = F.get(u.f), s = u.n === 1; return `<div class="arma"><div><b>${esc(f.nombre)}</b><small>${s ? `Heridas que le quedan, de ${Hde(u)}` : `Miniaturas en pie, de ${u.n}`}${!s && u.g.some(g => g.h) ? `. Una herida, con ${u.g.find(g => g.h).h} H` : ''}</small></div>${paso(`data-u="${i}" data-d`, queda(u), 'Quitar una', 'Añadir una')}</div>`; };
// Lo que su ficha avisa y cambia los dados: al atacar, las reglas de sus armas; al defender, su R y su invulnerable
const avN = (f, def) => (def ? /distinta R|depende de su habilidad/ : /regla de sus armas|«Hunter»|Conversi[oó]n/).test(f.nota) ? `<p class="nota">${esc(f.nota)}</p>` : '';
function duelo() {
  const sc = escena(), { us } = sc, P = plan(sc), bt = enBat(), fa = F.get(us[sc.at].f), fb = F.get(us[sc.de].f), A = escuadra(us, sc.at), B = escuadra(us, sc.de), md = S.modo;
  const kw = P.W.filter(w => w.n).map(w => Motor.claves(w.arma.kw)), hay = k => kw.some(x => x[k]), si = k => P.efs.some(e => e.x.si?.includes(k) && (e.on || e.man));
  const pide = [md === 'd' && !P.bl.sigilo && kw.some(x => !x.ignorescover && !x.psychic) && 'cob', md === 'd' && (hay('rapid') || hay('melta')) && 'mitad', md === 'd' && (hay('heavy') || si('quieto') || P.act.some(e => e.x.pesada)) && 'quieto', md === 'c' && (hay('lance') || si('carga') || P.act.some(e => e.x.lanza)) && 'carga', si('obj') && 'obj', si('afl') && 'afl', md === 'd' && (A.some(i => esMV(F.get(us[i].f))) || esMV(fb)) && 'trab', hay('conv') && 'lejos', P.per && (hay('precision') || P.act.some(e => e.x.prec)) && 'apunta'].filter(Boolean);
  const elige = (l, i, E1) => { const o = bt ? opU(us[i].j, i) : ''; return bt ? `<label>Unidad<select id="${l ? 'deU' : 'atU'}">${o}</select></label>` : `<div class="fila"><label class="crece">Ejército<select data-le="${l}">${opEj(E1)}</select></label><label class="crece">Unidad<select data-lf="${l}">${opciones(E1, us[l].f)}</select></label></div>`; };
  const lids = l => { if (bt) return ''; const f = F.get(us[l].f), fac = ejDe(S.libE[l])?.fac || f.faccion, l0 = ordenF().filter(x => lista(x) && x.id !== f.id && cabe(x, fac)), q = l0.filter(x => lideraA(x, fac).includes(f.id) || apoyaA(x, fac).includes(f.id)), r = l0.filter(x => !q.includes(x) && podria(x, f)), y = us.find((u, k) => k > 1 && u.con === l), op = x => `<option value="${esc(x.id)}" ${y?.f === x.id ? 'selected' : ''}>${esc(x.nombre)}</option>`; return q.length || r.length ? `<label style="margin-top:8px">Va con<select data-ll="${l}"><option value="">nadie</option>${q.map(op).join('')}${r.length ? `<optgroup label="Otros: mirad si pueden">${r.map(op).join('')}</optgroup>` : ''}</select></label>` : ''; };
  const arma = w => `<div class="arma ${w.n ? '' : 'cero'}"><div><b>${esc(w.arma.n)}${A.length > 1 ? ` <small>${esc(w.f.nombre)}</small>` : ''}</b><small>${esc(linea(w.arma))}${w.arma.kw?.length ? '<br>' + esc(w.arma.kw.map(kwES).join(', ')) : ''}${w.ya ? '<br>Ya se ha disparado' : ''}</small>${w.n ? P.W.filter(z => z !== w && !z.n && z.i === w.i && raizA(z.arma) === raizA(w.arma)).map(z => `<button class="modo" data-mo="${w.id}" data-a="${z.id}">Usar ${esc(z.arma.n.slice(raizA(z.arma).length + 3) || 'el normal')}</button>`).join('') : ''}</div>${paso(`data-w="${w.id}" data-d`, w.n, 'Quitar ' + w.arma.n, 'Añadir ' + w.arma.n)}</div>`;
  const usa = P.W.filter(w => w.n), no = P.W.filter(w => !w.n), ef = (e, x = '') => `<b>${esc(e.x.n)}</b>: ${esc(fxTxt(e.x))}${x}`, auto = P.act.filter(e => !e.man), man = P.efs.filter(e => e.man && !e.x.pm), est = P.efs.filter(e => e.x.pm);
  const chk = e => `<label class="ch"><input type="checkbox" data-on="${esc(e.id)}" ${e.on && e.ok ? 'checked' : ''} ${e.ok ? '' : 'disabled'}><span>${ef(e)}<small>${esc(e.gast ? 'Ya se ha usado en esta batalla' : e.faltan.length ? 'Solo ' + e.faltan.map(k => k === 'pm' ? 'si ' + SI[k] : k === 'fase' ? 'si ' + SI[k] : SI[k]).join(', ') : [e.x.pm ? `${e.x.pm} PM` : e.de !== fa.nombre && e.de, e.x.uso && 'una vez por batalla', e.lado === 'de' && 'defiende ' + quien(1)].filter(Boolean).join(', '))}</small></span></label>`;
  const q = merma(us, sc.de), pac = puedePactar(us, sc.at, bt ? S.bat.j[us[sc.at].j] : ejDe(S.libE[0])), nMan = MODI.filter(([k, , o]) => (S.man[k] ?? o[0][0]) != o[0][0]).length;
  return `<div class="duelo"><section class="lado"><h2>${bt ? 'Ataca ' + esc(quien(0)) : 'Ataca'}</h2>${elige(0, sc.at, S.libE[0])}${lids(0)}${prov(fa)}
  ${A.map(i => filaU(us, i)).join('')}
  <div class="fila" style="margin:12px 0 8px" role="group" aria-label="Tipo de ataque">${[['c', 'Combate'], ['d', 'Disparo']].map(([k, t]) => `<button data-modo="${k}" aria-pressed="${md === k}" class="${md === k ? 'pri' : ''}">${t}</button>`).join('')}</div>
  <div id="armas">${usa.map(arma).join('') || `<p class="nota">${P.W.length ? 'Nadie ataca con estas armas todavía.' : fa.ataques.length ? 'Esta unidad no tiene armas de este tipo.' : 'Esta unidad no lleva armas: no ataca, pero puede ser el objetivo.'}</p>`}</div>${no.length ? `<details id="masarmas" ${S.abA ? 'open' : ''}><summary>Otras armas que puede llevar</summary>${no.map(arma).join('')}</details>` : ''}
  <p class="nota">El número es cuántas atacan con esa arma.${fa.eqp ? ' El equipo lo propone la app: tus archivos no dicen qué lleva cada una.' : ''}</p>${A.map(i => avN(F.get(us[i].f))).join('')}${enlF(fa)}</section>${medio}
  <section class="lado def"><h2>${bt ? 'Defiende ' + esc(quien(1)) : 'Defiende'}</h2>${elige(1, sc.de, S.libE[1])}${lids(1)}${prov(fb)}${B.map((i, k) => stats(F.get(us[i].f)) + (k ? `<p class="nota">${esc(nomF(us[i].f))} recibe las heridas el último; se usa la R de su escolta.</p>` : '') + filaU(us, i)).join('')}
  ${P.bl.g.some(g => g.SA && g.n) ? `<p class="nota">${P.bl.g.filter(g => g.SA && g.n).map(g => `${esc(g.nom)}: No hay dolor ${g.SA}+`).join('. ')}</p>` : ''}${q.medio ? '<p class="nota">Está bajo mitad de efectivos.</p>' : q.merm ? '<p class="nota">Está mermada.</p>' : ''}${P.bl.sigilo && md === 'd' ? '<p class="nota">Tiene Sigilo: siempre a cubierto.</p>' : ''}${B.map(i => avN(F.get(us[i].f), 1)).join('')}${enlF(fb)}</section></div>
  ${pac ? `<div class="ctx pacto"><b>Pacto oscuro</b><div class="fila" role="group" aria-label="Pacto oscuro">${[['', 'Sin pacto'], ['letal', 'Impactos letales'], ['sost', 'Golpes sostenidos 1']].map(([k, t]) => `<button data-pac="${k}" aria-pressed="${S.pac === k}" class="${S.pac === k ? 'pri' : ''}">${t}</button>`).join('')}</div></div>` : ''}
  ${pide.length || hay('indirectfire') ? `<div class="ctx">${pide.map(k => `<label class="ch"><input type="checkbox" data-x="${k}" ${S.ctx[k] ? 'checked' : ''}><span>${SITU[k === 'quieto' && !si('quieto') ? 'pesada' : k]}</span></label>`).join('')}${hay('indirectfire') && md === 'd' ? `<label>Armas indirectas<select data-x="ind">${[['', 'ven al objetivo'], ['6', 'no lo ven'], ['4', 'no lo ven, pero un amigo sí y no se han movido']].map(([v, t]) => `<option value="${v}" ${(S.ctx.ind || '') === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>` : ''}</div>` : ''}
  ${auto.length ? `<div class="ctx uno"><p class="nota">La app ya lo cuenta sola:</p>${auto.map(e => `<p>${ef(e, e.lado === 'de' ? ` <small>(defiende)</small>` : '')}</p>`).join('')}</div>` : ''}
  ${man.length ? `<div class="ctx uno"><p class="nota">Marcad lo que se cumpla:</p>${man.map(chk).join('')}</div>` : ''}${est.length ? `<div class="ctx uno"><p class="nota">Estratagemas que cambian este ataque${bt ? ' (el PM se resta solo)' : ''}:</p>${est.map(chk).join('')}</div>` : ''}
  <details class="ctx" style="display:block" id="mas" ${S.abM ? 'open' : ''}><summary>Otros modificadores a mano${nMan ? ` (${nMan})` : ''}</summary><div class="grid4 ancha">${MODI.map(([k, t, o]) => `<label>${t}<select data-man="${k}">${o.map(([v, n]) => `<option value="${v}" ${(S.man[k] ?? o[0][0]) == v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`).join('')}${md === 'd' ? `<label>Disparos preventivos<select data-x="over"><option value="">no</option><option value="1" ${S.ctx.over ? 'selected' : ''}>sí: solo con 6</option></select></label>` : ''}</div></details>
  ${calculoHTML(sc, P)}
  <div class="accion"><p id="prev"></p><button class="pri" id="guiado">Atacar paso a paso</button><button id="tirar">Que la app tire todo</button></div><div id="res" class="res"></div>${mortalesHTML(sc)}`;
}
function prev() {
  const sc = escena(), P = plan(sc), v = P.bl.g.reduce((s, g) => s + g.n, 0), no = !P.ps.length || !v; otro = ajeno(); if (!$('#prev')) return; $('#tirar').disabled = $('#guiado').disabled = no || !!otro; if (no || otro) return $('#prev').textContent = otro ? 'Hay un ataque a medias en otro móvil. Lo tenéis arriba.' : v ? 'Añade al menos un arma.' : 'El objetivo está destruido.';
  const s = Motor.simular(P.ps, P.bl, 2000), una = v === 1; $('#prev').innerHTML = `Lo normal: ${una ? '' : `<b>${num(s.bajas)}</b> de ${v} bajas y `}<b>${num(s.dano)}</b> de daño. ${una ? 'Lo destruye' : 'Destruye la unidad'} el <b>${pct(s.destruye)}</b> de las veces.`;
}
