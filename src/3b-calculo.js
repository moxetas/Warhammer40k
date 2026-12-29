// ---- Qué dados tienen que salir: la cuenta exacta de cada arma, paso a paso y con el motivo de cada número
// Probabilidad de cada valor de «D6+2», «2D3», «3»…
const repMem = new Map(), reparto = x => {
  const k = String(x ?? 0); if (repMem.has(k)) return repMem.get(k); const m = k.toUpperCase().replace(/\s/g, '').match(/^(\d*)D(\d+)([+-]\d+)?$/); let r = new Map([[0, 1]]);
  if (!m) r = new Map([[parseInt(k) || 0, 1]]); else { for (let i = 0; i < (+m[1] || 1); i++) { const q = new Map(); for (const [v, p] of r) for (let c = 1; c <= +m[2]; c++) q.set(v + c, (q.get(v + c) || 0) + p / m[2]); r = q; } if (m[3]) r = new Map([...r].map(([v, p]) => [Math.max(0, v + +m[3]), p])); } repMem.set(k, r); return r;
};
const tope = x => Math.max(...reparto(x).keys()), suman = (a, b) => { const q = new Map(); for (const [v, p] of a) for (const [w, s] of b) q.set(v + w, (q.get(v + w) || 0) + p * s); return q; };
// Un dado: con qué probabilidad vale y con cuál es crítico, contando las repeticiones
// «D6+1» y lo que se le suma: los números van juntos en uno solo y los dados, detrás
const sumaD = (...l) => { let k = 0; const d = []; for (const x of l) for (const y of String(x || 0).toUpperCase().match(/[+-]?[^+-]+/g) || []) /D/.test(y) ? d.push(y.replace('+', '')) : k += +y; return d.length ? d.join('+') + (k ? (k > 0 ? '+' : '−') + Math.abs(k) : '') : String(k); };
function unDado(nec, crit, rr) { let s = 0, c = 0, re = 0; for (let v = 1; v < 7; v++) { const ok = v > 1 && (v >= crit || v >= nec); if (ok) { s++; if (v >= crit) c++; } if (rr === 'todo' ? !ok : rr === 'unos' ? v === 1 : rr === 'dos' && v < 3 && !ok) re++; } s /= 6; c /= 6; re /= 6; return { ok: s + re * s, cr: c + re * c }; }
// Daño que hace de verdad una herida sin salvar a ese grupo, y cuántas hacen falta de media para quitar una miniatura
function porHerida(p, i, H, mort) {
  const g = p.gs[i], sa = mort ? g.SAM : g.SA; let d = reparto(p.D); if (p.rrD) { const m = Motor.media(p.D); let re = 0; for (const [v, q] of d) if (v < m) re += q; d = new Map([...d].map(([v, q]) => [v, (v < m ? 0 : q) + re * q])); }
  if (p.fusion) d = suman(d, reparto(p.fusion)); d = new Map([...d].map(([v, q]) => [v + p.dMas, q])); const f = new Map(), pon = (v, q) => f.set(v, (f.get(v) || 0) + q);
  for (let [v, q] of d) { v = g.red === 'mitad' ? Math.ceil(v / 2) : g.red ? Math.max(1, v - 1) : v; if (!sa) { pon(v, q); continue; } const ig = (7 - sa) / 6; let b = Math.pow(1 - ig, v); for (let k = 0; k <= v; k++) { pon(v - k, q * b); b *= (v - k) / (k + 1) * ig / (1 - ig); } }
  let nada = f.get(0) || 0; const n = [0]; for (let h = 1; h <= H; h++) { let s = 1; for (const [v, q] of f) if (v > 0 && v < h) s += q * n[h - v]; n[h] = nada < 1 ? s / (1 - nada) : Infinity; } return { f, n: n[H] };
}
// Lo que quitan de media at ataques que dejan ss heridas sin salvar: cuenta el daño que se pierde al caer cada miniatura y las que hay
function quitan(at, ss, f, n, H) {
  const N = Math.max(1, Math.round(at), Math.ceil(ss)), pr = Math.min(1, ss / N), T = n * H; let e = new Map([[0, 1]]), pk = Math.pow(1 - pr, N), dano = 0, bajas = 0, da = 0, ba = 0, resto = 1; if (!(ss > 0) || !T) return { dano: 0, bajas: 0 };
  const L = pr === 1 ? N : Math.min(N, Math.ceil(ss + 5 * Math.sqrt(ss) + 3));
  for (let k = 0; k <= L; k++) {
    const q = pr === 1 ? +(k === N) : k === L ? resto : pk; dano += q * da; bajas += q * ba; resto -= q; if (k === L) break; pk *= (N - k) / (k + 1) * pr / (1 - pr);
    const s = new Map(); da = ba = 0; for (const [x, p] of e) for (const [v, w] of f) { const y = x >= T ? T : Math.min(x + v, (Math.floor(x / H) + 1) * H); s.set(y, (s.get(y) || 0) + p * w); } e = s; for (const [x, p] of e) { da += x * p; ba += Math.floor(x / H) * p; }
  } return { dano, bajas };
}
function cadena(p, bl) {
  const i = Motor.toca(Motor.mesa(bl), Motor.orden(Motor.mesa(bl), p.prec)), g = bl.g[i] || bl.g[0], at = p.n * (Motor.media(p.A) + Motor.media(p.rapid) + p.area + p.aMas), h = p.auto ? { ok: 1, cr: 0 } : unDado(p.necH, p.critH, p.rrH), w = unDado(p.necW, p.critW, p.rrW);
  const solas = p.letal ? at * h.cr : 0, imp = at * h.ok + (p.sost ? at * h.cr * Motor.media(p.sost) : 0) - solas, mort = p.dev ? imp * w.cr : 0, her = solas + imp * w.ok - mort, sv = p.gs[i < 0 ? 0 : i].sv, falla = sv > 6 ? 1 : (sv - 1) / 6, a = porHerida(p, i < 0 ? 0 : i, g.H), b = p.dev ? porHerida(p, i < 0 ? 0 : i, g.H, 1) : a;
  // Si no queda nadie en ese grupo, cuenta la unidad entera
  const s1 = her * falla, ss = s1 + mort, f = !mort || a === b ? a.f : new Map([...new Set([...a.f.keys(), ...b.f.keys()])].map(v => [v, (s1 * (a.f.get(v) || 0) + mort * (b.f.get(v) || 0)) / ss])), q = quitan(p.n * (tope(p.A) + tope(p.rapid) + p.area + p.aMas) * (1 + tope(p.sost)), ss, f, bl.g.reduce((s, x) => s + x.n, 0), g.H);
  return { i: i < 0 ? 0 : i, at, imp: imp + solas, solas, her: her + mort, mort, sin: ss, ...q };
}

// ---- El motivo de cada número: la ficha, la situación y cada regla con su nombre
// Lo que ya tiene su frase propia (sostenidos, letales, repeticiones, lanza, devastadoras) lleva el nombre de la regla entre paréntesis: porQ
const PASOS = { at: ['aSon', 'sinArea', 'kwMas', 'siMitad'], im: ['mHit', 'hpMas', 'critHit', 'minH', 'igmod', 'igcob', 'cob', 'ov', 'sinTrab'], he: ['mWound', 'critWound'], sa: ['mSave', 'inv', 'sv', 'svM'], da: ['danoFijo', 'danoMas', 'rrD', 'red', 'sa', 'saM'] };
const solo = (x, ks) => { const r = { q: x.q }; let hay = 0; for (const k of ks) if (x[k]) { r[k] = x[k]; hay = 1; } for (const k of ['num', 'numT', 'xN']) if (x[k]) r[k] = x[k]; if (x.d1 && r.mSave) r.d1 = 1; return hay ? r : null; };
function motivos(sc, P, w, k) {
  const l = P.act.filter(e => e.ap(w)).map(e => [solo(e.x, PASOS[k]), e]).filter(([x]) => x).map(([x, e]) => `${May(fxTxt(x))}${x.num || x.xN ? ` (ahora, ${e.por})` : ''}: ${e.x.n}${e.de === 'Orden' ? ' (orden)' : e.de && e.de !== e.x.n && e.de !== w.f.nombre ? `, de ${e.de}` : ''}`);
  const m = solo(Object.fromEntries(Object.entries(sc.man || {}).filter(([, v]) => v)), PASOS[k]); if (m) l.push(`${May(fxTxt({ ...m, q: 'yo' }))}: puesto a mano`); return l;
}
// De dónde sale un número que ha cambiado: «(6 de su ficha, +3 por Might of Titan)»
const conSigno = v => `${v > 0 ? '+' : '−'}${Math.abs(v)}`, sumanR = (sc, P, w, ks) => { const l = P.act.filter(e => e.ap(w)).map(e => [ks.reduce((s, k) => s + (+e.x[k] || 0), 0) * e.por, e.x.n]).filter(([v]) => v), m = ks.reduce((s, k) => s + (+sc.man?.[k] || 0), 0); if (m) l.push([m, '']); return l; };
function deDonde(sc, P, w, ks, base, dice = conSigno) {
  const l = sumanR(sc, P, w, ks); return l.length ? ` (${base} de su ficha${l.map(([v, n]) => `, ${dice(v)} ${n ? 'por ' + n : 'puesto a mano'}`).join('')})` : '';
}
function porQ(sc, P, w, k) { const l = [...new Set(P.act.filter(e => e.x[k] && e.ap(w)).map(e => e.x.n))]; if (sc.man?.[k]) l.push('puesto a mano'); if (sc.pac && k === (sc.pac === 'letal' ? 'letal' : 'sost')) l.push('Pacto oscuro'); return l.length ? ` (${l.join(' y ')})` : ''; }
// Los motivos de cada tirada de un arma (p) contra el grupo i: ataques, impactar, herir, salvar y daño
function porques(sc, P, p, t, i = t.i) {
  const c = sc.modo === 'c', x = sc.ctx, n1 = v => num(v, v < 10 && Math.abs(v - Math.round(v)) > .04 ? 1 : 0);
  const w = P.W.find(q => q.id === p.w), k = kwCon(P, w), g = P.bl.g[i], G = p.gs[i], mo = q => motivos(sc, P, w, q), pq = q => porQ(sc, P, w, q), tope1 = 'En total no se pasa de +1 ni de −1', nec = Math.min(p.necH, p.critH), herir = Math.min(p.necW, p.critW), rr = r => r === 'todo' ? 'se repiten los fallos' : r === 'unos' ? 'se repiten los 1' : r === 'dos' ? 'se repiten los 1 y los 2' : '';
  const R = p.R, cmp = p.F >= 2 * R ? ['es al menos el doble', 2] : p.F > R ? ['es mayor', 3] : p.F === R ? ['son iguales', 4] : 2 * p.F <= R ? ['es la mitad o menos', 6] : ['es menor', 5], uA = p.n === 1 ? '' : `${p.n} × `;
  const solo1 = p.n === 1 && !p.rapid && !p.area && !p.aMas && fijo(p.A), cA = sumaD(p.A, p.rapid, p.area, p.aMas), fA = fijo(p.A) && fijo(p.rapid) ? '' : ' de media', Lat = solo1 ? [`${uno(+p.A, 'ataque', 'ataques')} de su ficha`, ...mo('at')] : [`${p.n > 1 ? 'Cada arma: ' : ''}${[`${p.A} de su ficha`, ...(p.rapid ? [`+${p.rapid} por Fuego rápido a media distancia`] : []), ...(p.area ? [`+${p.area} por ${c ? 'Tajar' : 'Área'}, según el tamaño del objetivo`] : []), ...sumanR(sc, P, w, ['aMas']).map(([v, n]) => `${conSigno(v)} ${n ? 'por ' + n : 'puesto a mano'}`)].join(', ')}`, ...mo('at'), p.n > 1 ? `${p.n} × ${/D|\+/.test(cA) ? `(${cA})` : cA}: ${n1(t.at)} ataques${fA}` : `En total, ${n1(t.at)} ataques${fA}`];
  const Lim = p.auto ? ['Es de Ráfaga: impacta sin tirar'] : [`${c ? 'HA' : 'HP'} ${parseInt(w.arma.HP) || 4}+ de su ficha`, ...(p.cob ? ['Cobertura del objetivo: empeora en 1'] : []), ...((k.heavy || P.act.some(e => e.x.pesada && e.ap(w))) && esPes(x) && !c ? [`Pesada sin moverse${pq('pesada')}: +1 a impactar`] : []), ...(x.trab && !c && !k.pistol && !P.act.some(e => e.x.sinTrab && e.ap(w)) ? ['Monstruo o vehículo trabado: −1 a impactar'] : []), ...(x.over && !c ? [`Disparos preventivos: solo impacta con ${p.necH}`] : []), ...(k.indirectfire && x.ind ? [`Sin ver al objetivo: impacta con ${x.ind}+`] : []), ...(k.conv && x.lejos && !c ? ['Conversión: impacto crítico con 4+'] : []), ...mo('im'), ...(p.topeH ? [tope1] : []), ...(rr(p.rrH) ? [May(rr(p.rrH)) + pq('rrHit')] : []), ...(p.sost ? [`Golpes sostenidos ${p.sost}${pq('sost')}: cada ${p.critH}${p.critH < 6 ? '+' : ''} da ${p.sost} ${p.sost === '1' ? 'impacto' : 'impactos'} más`] : []), ...(p.letal ? [`Impactos letales${pq('letal')}: cada ${p.critH}${p.critH < 6 ? '+' : ''} hiere sin tirar`] : []), `Hace falta ${nec}+`];
  const Lhe = [`Fuerza ${p.F}${deDonde(sc, P, w, ['fMas'], parseInt(w.arma.F) || 0)} contra Resistencia ${R}${deDonde(sc, P, w, ['mR', 'mRd'], P.bl.R)}: ${cmp[0]}, ${cmp[1]}+`, ...((k.lance || P.act.some(e => e.x.lanza && e.ap(w))) && x.carga && c ? [`Lanza al cargar${pq('lanza')}: +1 a herir`] : []), ...k.anti.filter(([q, v]) => p.critW === v && Motor.claves([`Anti-${q} ${v}+`]).anti.length && v < 6).map(([q, v]) => `Anti-${q.split('/').map(claveES).join('/')}: herida crítica con ${v}+`).slice(0, 1), ...mo('he'), ...(p.F > R ? P.act.filter(e => e.x.mWF && e.ap(w)).map(e => `${e.x.mWF > 0 ? '+' : '−'}${Math.abs(e.x.mWF)} a herir porque la F supera su R: ${e.x.n}`) : []), ...(p.F < R ? P.act.filter(e => e.x.mWR && e.ap(w)).map(e => `+${e.x.mWR} a herir porque la F es menor que la R: ${e.x.n}`) : []), ...(p.topeW ? [tope1] : []), ...(rr(p.rrW) ? [May(rr(p.rrW)) + (k.twinlinked && p.rrW === 'todo' ? ' (Acoplada)' : pq('rrWound'))] : []), ...(p.dev ? [`Heridas devastadoras${pq('dev')}: cada ${p.critW}${p.critW < 6 ? '+' : ''} no se puede salvar`] : []), `Hace falta ${herir}+`];
  const FP0 = Math.abs(parseInt(w.arma.FP) || 0), Lsa = [`${g.nom}: salvación ${G.S}+ y FP ${p.FP ? '−' + p.FP : 0}${deDonde(sc, P, w, ['fp'], FP0 ? '−' + FP0 : 0, v => `${v > 0 ? 'mejora' : 'empeora'} ${Math.abs(v)}`)}`, ...mo('sa'), G.sv > 6 ? 'No se puede salvar' : G.inv ? `Con la armadura ${G.arm > 6 ? 'no se salvaría' : `haría falta ${G.arm}+`}; usa la invulnerable, ${G.sv}+` : `Se salva con ${G.sv}+`], Hq = porHerida(p, i, g.H);
  const Lda = [`Cada herida sin salvar hace ${p.D}${p.fusion ? ` más ${p.fusion} por Fusión a media distancia` : ''}${p.dMas ? ` más ${p.dMas}` : ''} de daño`, ...mo('da'), ...(G.red ? [G.red === 'mitad' ? 'El objetivo recibe la mitad, hacia arriba' : 'El objetivo recibe 1 menos (mínimo 1)'] : []), ...(G.SA ? [`No hay dolor: ignora cada punto con ${G.SA}+`] : []), ...(p.dev && G.SAM && G.SAM !== G.SA ? [`Contra las devastadoras, No hay dolor ${G.SAM}+`] : []), g.H > 1 ? `${P.bl.g.reduce((s, y) => s + y.n, 0) > 1 ? 'Cada miniatura' : 'El objetivo'} tiene ${g.H} heridas: ${Math.abs(Hq.n - 1) < .02 ? 'basta una sin salvar' : `hacen falta ${n1(Hq.n)} sin salvar${Math.abs(Hq.n - Math.round(Hq.n)) < .02 ? '' : ' de media'}`} para quitarl${P.bl.g.reduce((s, y) => s + y.n, 0) > 1 ? 'a' : 'o'}` : 'Cada herida que entra quita una miniatura', ...(p.riesgo ? [`De riesgo: al acabar, ${uno(p.n * p.riesgo, 'dado', 'dados')}; con ${p.mRie ? '1' : '1 o 2'} se hace daño a sí mismo`] : [])];
  return [Lat, Lim, Lhe, Lsa, Lda];
}
function calculoHTML(sc, P) {
  if (!P.ps.length || !P.bl.g.some(g => g.n)) return ''; const tot = P.ps.map(p => cadena(p, P.bl)), n1 = v => num(v, v < 10 && Math.abs(v - Math.round(v)) > .04 ? 1 : 0), li = l => l.map(t => `<li>${esc(t)}</li>`).join('');
  const filas = P.ps.map((p, z) => {
    const w = P.W.find(q => q.id === p.w), t = tot[z], G = p.gs[t.i], nec = Math.min(p.necH, p.critH), herir = Math.min(p.necW, p.critW), uA = p.n === 1 ? '' : `${p.n} × `, [Lat, Lim, Lhe, Lsa, Lda] = porques(sc, P, p, t);
    const caja = (n, v, s) => `<div><span>${n}</span><b${String(v).length > 4 ? ' class="lar"' : ''}>${v}</b><small>${s}</small></div>`;
    return `<div class="cal"><h4>${esc(uA + p.nombre)}${sc.modo && P.ps.length > 1 && escuadra(sc.us, sc.at).length > 1 ? ` <small>${esc(w.f.nombre)}</small>` : ''}</h4><div class="p4">${caja('Ataques', p.n === 1 && fijo(p.A) ? n1(t.at) : fijo(p.A) && fijo(p.rapid) ? n1(t.at) : `${uA}${esc(p.A)}`, fijo(p.A) && fijo(p.rapid) ? 'dados' : `${n1(t.at)} de media`)}${caja('Impactar', p.auto ? 'solo' : nec + '+', `${n1(t.imp)} de media`)}${caja('Herir', herir + '+', `${n1(t.her)} de media`)}${caja('Salvar', G.sv > 6 ? 'no' : G.sv + '+', `${n1(t.sin)} ${t.sin > .95 && t.sin < 1.05 ? 'pasa' : 'pasan'}`)}${caja('Daño', esc(sumaD(p.D, p.fusion, p.dMas)), `${n1(t.dano)} de media`)}</div>
    <details class="pq"><summary>Por qué</summary><dl>${[['Ataques', Lat], ['Impactar', Lim], ['Herir', Lhe], ['Salvar', Lsa], ['Daño', Lda]].map(([a, l]) => `<dt>${a}</dt><dd><ul>${li(l)}</ul></dd>`).join('')}</dl></details></div>`;
  });
  return `<section class="calc"><h3>Qué dados tienen que salir</h3>${filas.join('')}</section>`;
}
