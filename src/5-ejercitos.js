// ---- Puntos: tramo por tamaño, precio propio de cada facción y subida si se repite la unidad
const tramo = (t, n) => (t?.find(x => x[0] >= n) || t?.at(-1) || [0, 0])[1];
const tarifa = (f, fac) => f.ptsEn?.[fac]?.pts?.length ? f.ptsEn[fac] : agente(f, fac) ? { pts: f.agente, mas: f.agenteMas } : f;
const precioF = (f, n, fac, k = 1) => { const o = tarifa(f, fac); return tramo(o.mas && k >= o.mas[0] ? o.mas[1] : o.pts, n); };
function precios(e) { const c = {}; return e.unidades.map(u => { const f = F.get(u.f); c[u.f] = (c[u.f] || 0) + 1; return (u.pts || (f ? precioF(f, u.n, e.faccion, c[u.f]) : 0)) + (u.mejora?.p || 0) + extras(u); }); }
const total = e => precios(e).reduce((a, b) => a + b, 0);

// ---- ¿Se pueden juntar? Reglas de tus guías (17 y 21 de diciembre de 2026)
const CAOS = ['Marines Espaciales del Caos', 'Caballeros del Caos', 'Demonios del Caos', 'Devoradores de Mundos', 'Mil Hijos', 'Hijos del Emperador', 'Guardia de la Muerte'];
const LEGION = { 'Devoradores de Mundos': 'Khorne Daemonkin', 'Mil Hijos': 'Changehost of Deceit', 'Hijos del Emperador': 'Carnival of Excess', 'Guardia de la Muerte': 'Tallyband Summoners' };
// Marines Espaciales: las comunes y once capítulos. Son facciones distintas de las del Caos
const MAR = 'Marines Espaciales', CAPITULOS = ['Salamandras', 'Lobos Espaciales', 'Ultramarines', 'Ángeles Sangrientos', 'Ángeles Oscuros', 'Templarios Negros', 'Deathwatch', 'Puños Imperiales', 'Manos de Hierro', 'Guardia del Cuervo', 'Cicatrices Blancas'];
const IMPERIO = ['Astra Militarum', 'Adeptus Custodes', 'Adepta Sororitas', 'Adeptus Mechanicus', 'Caballeros Grises', 'Caballeros Imperiales', 'Agentes del Imperio'], XENOS = ['Orkos', 'Necrones', 'Tiránidos', 'Imperio T’au', 'Aeldari', 'Drukhari', 'Cultos Genestealer', 'Ligas de Votann'];
const FAMS = ['Caos', MAR, 'Imperio', 'Xenos', 'Otras facciones'], familia = fac => CAOS.includes(fac) ? 'Caos' : fac === MAR || CAPITULOS.includes(fac) ? MAR : IMPERIO.includes(fac) ? 'Imperio' : XENOS.includes(fac) ? 'Xenos' : 'Otras facciones';
// Agentes del Imperio que otro ejército imperial puede llevar «asignados», a su precio propio
const agente = (f, fac) => !!f.agente?.length && fac !== f.faccion && [MAR, 'Imperio'].includes(familia(fac));
// ¿Puede entrar, de alguna manera, en un ejército de esa facción? Lo demás ni se ofrece. Si la legión tiene su versión de una unidad, se ofrece esa
const cabe = (f, fac) => {
  if (!fac) return true; if (f.de ? f.faccion !== fac : VER.has(f.id + '|' + fac)) return false; if (f.faccion === fac || f.vale?.includes(fac) || agente(f, fac) || aliDe(fac).some(a => pasa(f, a.par))) return true;
  const g = familia(fac); return g === 'Caos' ? familia(f.faccion) === g : g === MAR && (fac === MAR ? familia(f.faccion) === g : f.faccion === MAR);
};
const extras = u => { const f = F.get(u.f); return Object.entries(u.ext || {}).reduce((s, [i, n]) => s + (f?.ext?.[i]?.p || 0) * (+n || 0), 0); };
// Quién puede llevar una mejora: lo que pide su regla. Las de unidad («Upgrade») no piden personaje; Steel Hammer hace personajes a los TITANIC
const puedeMej = (m, f, e) => !!f && (!f.epico || !!m.heroe) && (m.par ? pasa(f, m.par, e.faccion) || e.dest?.includes('Steel Hammer') && tieneC(f, 'TITANIC') && !m.up : esPers(f) || comoPers(f, e)) && (m.up || esPers(f) || comoPers(f, e));
const destE = e => destDe({ fac: e.faccion, dest: e.dest });
// Los que un destacamento hace personajes: los TITANIC con Steel Hammer, y hasta `n` de los que diga su `pers`
const comoPers = (f, e) => !!f && facR(f) === e.faccion && (!!e.dest?.includes('Steel Hammer') && tieneC(f, 'TITANIC') || destE(e).some(d => d.pers && pasa(f, d.pers.par, e.faccion)));
const mejsDe = e => destE(e).flatMap(d => d.mejoras || []);
const esPers = f => tieneC(f, 'CHARACTER') || f?.sec === 'Personajes', esLinea = (f, fac, e) => !!(f.ptsEn?.[fac]?.linea ?? f.linea) || !!e && destE(e).some(d => d.linea && pasa(f, d.linea, fac));
// Cuántas veces cabe la misma unidad: el doble si es de Línea o un transporte, y lo que permita el destacamento
const topeDe = (f, e, rep) => f.epico ? 1 : Math.max(rep * (esLinea(f, e.faccion, e) || f.transporte ? 2 : 1), ...destE(e).filter(d => d.rep && pasa(f, d.rep.par, e.faccion)).map(d => d.rep.n));
// La mejora que un destacamento obliga a llevar a esta unidad, con su coste
const obliga = (f, e) => mejsDe(e).find(m => m.obliga && pasa(f, m.par, e.faccion));
const lideraA = (f, fac) => [...new Set([...(f?.lidera || []), ...(f?.ptsEn?.[fac]?.lidera || [])])], apoyaA = (f, fac) => [...new Set([...(f?.apoya || []), ...(f?.ptsEn?.[fac]?.apoya || [])])];
// Los archivos no dicen a quién se une cada personaje: además de lo que propone la app, deja elegir cualquier unidad de los suyos
const podria = (x, f) => !!x.lidp && !!(x.lidera?.length || x.apoya?.length) && !esPers(f) && !esMV(f) && (x.faccion === f.faccion || x.vale?.includes(f.faccion) || f.vale?.includes(x.faccion) || familia(x.faccion) === MAR && familia(f.faccion) === MAR && [x.faccion, f.faccion].includes(MAR));
const tamDe = t => { const l = base.reglas.tamanos || []; return l.filter(x => x.p <= t).at(-1) || l[0] || { p: t, pd: 3, mej: 4, rep: 3, ali: 500 }; };
function revisar(e, tam) {
  const r = [], i = [], gs = [], T = tamDe(tam), pr = precios(e), fac = e.faccion, us = e.unidades.map((u, q) => ({ ...u, x: F.get(u.f), p: pr[q] })).filter(u => u.x), t = pr.reduce((a, b) => a + b, 0), ds = destDe({ fac, dest: e.dest }), con = n => ds.some(d => d.n === n), [MEC, CAB, DEM] = CAOS;
  const nm = l => [...new Set(l.map(u => u.x.nombre))].join(', '), sum = l => l.reduce((s, u) => s + u.p, 0), por = k => { const m = new Map(); for (const u of us) { const q = k(u); if (q) m.set(q, [...(m.get(q) || []), u]); } return m; };
  if (t > tam) r.push(`Se pasa ${uno(t - tam, 'punto', 'puntos')}.`);
  const sin = us.filter(u => !u.p); if (sin.length) r.push(`Faltan los puntos de: ${nm(sin)}.`);
  // Tamaño de cada unidad: con menos muñecos cuesta como la pequeña, y los datos no dicen si se puede jugar así
  for (const u of us) { const t = tarifa(u.x, fac).pts?.map(x => x[0]) || []; if (t.length && !u.x.casa && (u.n < t[0] || u.n > t.at(-1))) i.push(`${u.x.nombre}: llevas ${u.n} y la unidad es de ${t.length > 1 ? `${t[0]} a ${t.at(-1)}` : t[0]}. ${u.n < t[0] ? `Cuesta como si fueran ${t[0]}; habladlo antes de jugar.` : 'Repártela en dos.'}`); }
  // Destacamentos
  const pd = ds.reduce((s, d) => s + (d.pd || 0), 0), et = ds.map(d => d.et).filter(Boolean);
  if (e.casa ? ds.length > 1 : T.d ? ds.length > T.d : pd > T.pd && !(T.p === 1000 && ds.length === 1)) r.push(e.casa || T.d ? 'Solo puede llevar un destacamento.' : `Los destacamentos suman ${pd} PD y el máximo es ${T.pd}.`);
  const sPD = ds.filter(d => d.pd == null); if (sPD.length && ds.length > 1 && !e.casa && !T.d) i.push(`Faltan los PD de ${sPD.map(d => d.n).join(' y ')}: el documento oficial no los trae. El máximo es ${T.pd} PD.`);
  if (new Set(et).size < et.length) r.push('Dos destacamentos con la misma etiqueta no se pueden juntar.');
  if (facDe(fac)?.dest.length && !ds.length) i.push('Falta elegir destacamento.');
  // Repetidas, líderes, mejoras y Señor de la Guerra
  for (const [f, l] of por(u => u.f)) { const x = l[0].x, max = topeDe(x, e, T.rep); if (l.length > max) r.push(`${F.get(f).nombre}: llevas ${l.length} y el máximo es ${max}.`); }
  for (const [k, l] of por(u => u.con)) {
    const q = us.find(u => u.k === k); if (!q) continue; const libre = u => podria(u.x, q.x), a = l.filter(u => lideraA(u.x, fac).includes(q.f) || libre(u) && u.x.lidera?.length), b = l.filter(u => !a.includes(u) && (apoyaA(u.x, fac).includes(q.f) || libre(u))), c = l.filter(u => !a.includes(u) && !b.includes(u));
    if (c.length) r.push(`${nm(c)} no puede unirse a ${q.x.nombre}.`); if (a.length > 1) r.push(`${q.x.nombre} solo puede llevar un líder, y tiene a ${nm(a)}.`); if (b.length > 1) r.push(`${q.x.nombre} solo puede llevar un apoyo.`); if (l.filter(u => u.mejora).length > 1) r.push(`${q.x.nombre}: solo una mejora por unidad.`);
  }
  const lp = us.filter(u => u.con && u.x.lidp && !u.x.une?.includes(us.find(q => q.k === u.con)?.f)); if (lp.length) i.push(`Comprobad a quién ${lp.length > 1 ? 'pueden' : 'puede'} unirse ${nm(lp)}: los datos no lo dicen y la app solo lo propone.`);
  const suelto = us.filter(u => !u.con && apoyaA(u.x, fac).length && !lideraA(u.x, fac).length); if (suelto.length) r.push(`${nm(suelto)} es de Apoyo: tiene que ir con una escolta.`);
  const mj = us.filter(u => u.mejora), mias = mejsDe(e), todas = facDe(fac)?.dest.flatMap(d => d.mejoras || []) || [], regla = u => mias.find(m => m.n === u.mejora.n) || todas.find(m => m.n === u.mejora.n), aparte = m => !!m && (!!m.obliga || !!m.cor || ds.some(d => d.mejLibre && d.mejoras.includes(m))), cu = mj.filter(u => !aparte(regla(u))), rep = mj.filter(u => !regla(u)?.obliga).map(u => norm(u.mejora.n));
  if (cu.length > T.mej) r.push(`Llevas ${cu.length} mejoras y el máximo es ${T.mej}.`); if (new Set(rep).size < rep.length) r.push('No se puede repetir una mejora.');
  if (mj.some(u => regla(u)?.cor)) i.push('Las mejoras de Corsario van aparte: una por unidad Anhrathe, todas distintas. El documento no dice si cuentan para el máximo de mejoras: acordadlo antes de jugar.');
  for (const m of mias.filter(m => m.obliga)) { const l = us.filter(u => pasa(u.x, m.par, fac) && u.mejora?.n !== m.n); if (l.length) r.push(`${nm(l)} tiene que llevar ${m.n} (${ptsT(m.p)}): ponlo en su mejora. Lo pide el destacamento ${ds.find(d => d.mejoras.includes(m)).n}.`); }
  for (const d of ds.filter(d => d.pers)) { const l = us.filter(u => pasa(u.x, d.pers.par, fac) && !esPers(u.x) && (u.k === e.sg || u.mejora && !regla(u)?.up)); if (l.length > d.pers.n) r.push(`${d.n}: solo ${d.pers.n} pueden ser personajes, y llevas ${l.length} (${nm(l)}).`); }
  const sp = mj.filter(u => !u.mejora.p && regla(u) && regla(u).p == null); if (sp.length) i.push(`Faltan los puntos de ${sp.length > 1 ? 'las mejoras' : 'la mejora'} ${sp.map(u => u.mejora.n).join(', ')}: el documento oficial no los trae. Ponlos en la unidad.`); const mal = mj.filter(u => u.x.epico && !regla(u)?.heroe || !regla(u)?.up && !esPers(u.x) && !comoPers(u.x, e)); if (mal.length) r.push(`No puede llevar mejoras: ${nm(mal)}.`);
  for (const u of mj) if (!mal.includes(u) && regla(u)) { if (!mejsDe(e).some(m => m.n === u.mejora.n)) r.push(`${u.mejora.n} (${u.x.nombre}) es de un destacamento que no llevas.`); else if (!puedeMej(regla(u), u.x, e)) r.push(`${u.x.nombre} no puede llevar ${u.mejora.n}. Es para: ${regla(u).qn}.`); }
  const sg = us.find(u => u.k === e.sg), ob = us.filter(u => u.x.sg && u.k !== e.sg && facR(u.x) === fac); if (ob.length) r.push(`${nm(ob)} tiene que ser el Señor de la Guerra.`); else if (!sg) i.push('Falta elegir el Señor de la Guerra.'); else if (!esPers(sg.x) && !comoPers(sg.x, e)) r.push('El Señor de la Guerra tiene que ser un personaje.');
  // De otras facciones
  let resto = us.filter(u => facR(u.x) !== fac && (!u.x.vale?.includes(fac) || aliDe(fac).some(a => pasa(u.x, a.par)))); const fuera = [], saca = (fn, libre) => { const l = resto.filter(fn); resto = resto.filter(u => !l.includes(u)); if (!libre) fuera.push(...l); return l; };
  const tope = (n, l, max) => { if (l.length) gs.push({ n, l, s: sum(l), max }); if (sum(l) > max) r.push(`${n}: ${mil(sum(l))} puntos de un máximo de ${mil(max)} (${nm(l)}).`); else if (l.length) i.push(`${n}: ${mil(sum(l))} de ${mil(max)} puntos (${nm(l)}).`); };
  const ve = saca(u => VER.has(u.f + '|' + fac), 1); if (ve.length) r.push(`En ${fac} estas unidades tienen otros números: cambia ${nm(ve)} por ${ve.length > 1 ? 'sus fichas' : 'su ficha'} de esa legión.`);
  const ag = saca(u => agente(u.x, fac)); if (ag.length) gs.push({ n: 'Agentes asignados', l: ag, s: sum(ag), cab: 'Los datos no dicen cuántos caben: miradlo antes de jugar' }); if (ag.length) i.push(`Agentes asignados, a su precio de aliado: ${nm(ag)}, ${mil(sum(ag))} puntos. Tu archivo no dice cuántos caben: miradlo antes de jugar.`);
  // Aliados de un destacamento, que puede dejar sin efecto los de la facción; si no, los de la facción, sin mejoras ni Señor de la Guerra
  const da = ds.filter(d => d.ali), fa = facDe(fac); for (const d of da) { const l = saca(u => pasa(u.x, d.ali.par), 1), s = l.find(u => u.k === e.sg); tope(d.n, l, d.ali.max || d.ali.x * T.ali); if (s && !d.ali.sg) r.push(`${s.x.nombre} es un aliado: no puede ser el Señor de la Guerra.`); }
  if (fa?.ali && !da.some(d => d.ali.solo)) tope(fa.ali.n, saca(u => pasa(u.x, fa.ali.par)), fa.ali.x * T.ali);
  if (CAPITULOS.includes(fac)) saca(u => u.x.faccion === MAR, 1);
  if (fac === MAR) { const l = saca(u => CAPITULOS.includes(u.x.faccion), 1), c = [...new Set(l.map(u => u.x.faccion))]; if (c.length > 1) r.push(`Un ejército solo puede llevar unidades de un capítulo, y llevas de ${c.length}: ${c.map(q => `${q} (${nm(l.filter(u => u.x.faccion === q))})`).join(', ')}.`); else if (c.length) i.push(`Capítulo: ${c[0]} (${nm(l)}).`); }
  if (e.casa && CAOS.includes(fac)) { const l = saca(u => CAOS.includes(u.x.faccion), 1); if (l.length) i.push(`Regla de la casa: entran ${nm(l)}. Acordadla antes de jugar.`); }
  if (con('Shadow Legion')) { tope('Shadow Legion', saca(u => u.x.faccion === MEC && u.x.sombra, 1), 2 * T.ali); const n = us.filter(u => u.x.epico && !/^Be.lakor/.test(u.x.en) || /Daemon Prince/.test(u.x.en)); if (n.length) r.push(`Shadow Legion no permite Príncipes Demonio ni otros héroes épicos: ${nm(n)}.`); }
  if (con('Iconoclast Fiefdom')) tope('Iconoclast Fiefdom', saca(u => u.x.malditos, 1), 500);
  if (LEGION[fac] && con(LEGION[fac])) tope(LEGION[fac], saca(u => u.x.legion?.includes(fac), 1), 2 * T.ali);
  if (CAOS.includes(fac) && fac !== CAB) { const l = saca(u => u.x.faccion === CAB), g = l.filter(u => u.x.grande).length; if (g > 1 || g && l.length > 1 || l.length > 3) r.push(`Dreadblades: 1 caballero titánico o hasta 3 Perros de Guerra, y llevas ${nm(l)}.`); else if (l.length) i.push(`Entran por Dreadblades: ${nm(l)}.`); if (l.length) gs.push({ n: 'Dreadblades', l, s: sum(l), cab: '1 caballero titánico o hasta 3 Perros de Guerra' }); }
  if (fac === MEC) tope('Culto de los Dioses Oscuros', saca(u => u.x.culto), T.ali);
  if (fac === MEC || fac === CAB) { const l = saca(u => u.x.faccion === DEM); tope('Pacto demoníaco', l, T.ali); for (const d of new Set(l.map(u => u.x.dios).filter(Boolean))) { const g = l.filter(u => u.x.dios === d), n = g.filter(u => !u.x.linea); if (n.length > g.length - n.length) r.push(`Pacto demoníaco: por cada unidad de ${d} como ${nm(n)} hace falta una de Línea (${ordenF().find(f => f.linea && f.dios === d && lista(f))?.nombre || 'Línea de batalla'}).`); } }
  const p = fuera.filter(u => u.mejora || u.k === e.sg); if (p.length) r.push(`Los aliados no llevan mejoras ni son Señor de la Guerra: ${nm(p)}.`);
  if (resto.length) {
    const leg = LEGION[fac] && resto.every(u => u.x.legion?.includes(fac)), so = fac === DEM && resto.every(u => u.x.sombra), ic = fac === CAB && resto.every(u => u.x.malditos), al = fa?.dest.find(d => d.ali && resto.every(u => pasa(u.x, d.ali.par)));
    r.push(!fac ? 'Elige la facción del ejército para saber si se pueden juntar.' : leg || so || ic || al ? `${nm(resto)} solo ${resto.length > 1 ? 'entran' : 'entra'} con el destacamento ${leg ? LEGION[fac] : so ? 'Shadow Legion' : al ? al.n : 'Iconoclast Fiefdom'}.` : `No se ${resto.length > 1 ? 'pueden' : 'puede'} juntar con ${fac}: ${nm(resto)}.${['Imperio', 'Xenos'].includes(familia(fac)) ? ' Los datos no traen reglas de aliados para esta facción.' : ''}${CAOS.includes(fac) && resto.every(u => CAOS.includes(u.x.faccion)) ? ' Con la regla de la casa, sí.' : ''}`);
  }
  const cs = us.filter(u => u.x.casa); if (cs.length) i.push(`Ficha de la casa, acordadla antes de jugar: ${nm(cs)}.`);
  return { r, i, g: gs, us, resto, f: us.filter(u => !lista(u.x)).length };
}
const avisos = (e, tam) => { if (!e.unidades.length) return '<p class="nota">Todavía no tiene unidades.</p>'; const { r, i: i0, g, f } = revisar(e, tam), i = i0.filter(x => !g.some(q => q.max && x.startsWith(q.n + ':'))); return (r.length ? `<ul class="mal">${r.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="bien">Se pueden juntar y los puntos caben.</p>') + i.map(x => `<p class="nota">${esc(x)}</p>`).join('') + (f ? `<p class="nota">${uno(f, 'unidad espera', 'unidades esperan')} su ficha completa para poder combatir.</p>` : ''); };

const avisosI = (e, tam) => { if (!e.unidades.length || !e.faccion) return avisos(e, tam); return avisos(e, tam).replace(/<ul class="mal">.*?<\/ul>|<p class="bien">.*?<\/p>/s, ''); };
// ---- Cómo está repartido un ejército: lo propio, lo que entra como aliado con su tope y lo que queda libre. Lo ven todos los del grupo.
// Los topes son siempre los de las reglas: si la lista usa la regla de la casa se avisa de que ahí no cuentan
const cuentaU = l => { const m = new Map(); for (const u of l) { const q = m.get(u.x.nombre) || { n: 0, p: 0 }; q.n += u.n; q.p += u.p; m.set(u.x.nombre, q); } return [...m].sort((a, b) => b[1].p - a[1].p).map(([k, q]) => `${k}${q.n > 1 ? ` × ${q.n}` : ''} (${mil(q.p)})`).join(', '); };
const barra = (v, max, mal) => `<i class="tope${mal ? ' pasa' : ''}"><u style="width:${Math.min(100, max ? v / max * 100 : 0)}%"></u></i>`;
function repartoHTML(e, tam = e.tam || 2000, sol) {
  const { g, us, resto } = revisar({ ...e, casa: false }, tam), t = us.reduce((s, u) => s + u.p, 0), al = [...g.flatMap(x => x.l), ...resto], pro = us.filter(u => !al.includes(u)), sp = pro.reduce((s, u) => s + u.p, 0), papel = SECC.map(k => [k, pro.filter(u => (u.x.sec || SECC[2]) === k).length]).filter(x => x[1]);
  if (!us.length) return '';
  const fila = (n, s, max, l, no, mal) => `<div class="rep"><h4><span>${n}</span><b>${mil(s)}${max ? `<small> de ${mil(max)}</small>` : ''}</b></h4>${max ? barra(s, max, mal) : ''}<p>${esc(cuentaU(l))}</p>${no ? `<p class="nota">${no}</p>` : ''}</div>`;
  const { r } = sol ? { r: [] } : revisar(e, tam), falta = tam - t;
  return `<section class="fase repa"><h3><span>Cómo está repartido</span><span>${mil(t)}<small> de ${mil(tam)}</small></span></h3>${barra(t, tam, t > tam)}
  ${fila(`${esc(e.faccion)}<small>Lo propio</small>`, sp, 0, pro, papel.map(([k, n]) => `${esc(k)}: ${n}`).join(' · '))}
  ${g.map(x => fila(`${esc(x.n)}<small>Aliados${[...new Set(x.l.map(u => u.x.faccion))].filter(f => f !== e.faccion).map(f => ` de ${esc(f)}`).join(' y')}</small>`, x.s, x.max, x.l, x.max ? `${x.s > x.max ? `Se pasa ${uno(x.s - x.max, 'punto', 'puntos')}: el máximo` : `Quedan ${mil(x.max - x.s)} puntos para aliados de este tipo: el máximo`} en partidas de ${mil(tam)} es ${mil(x.max)}.${e.casa ? ' Con vuestra regla de la casa este tope no cuenta.' : ''}` : esc(x.cab) + '.', x.max && x.s > x.max)).join('')}
  ${resto.length ? fila(e.casa ? 'Otras unidades<small>Entran por vuestra regla de la casa</small>' : `No ${resto.length > 1 ? 'entran' : 'entra'} con ${esc(e.faccion)}<small>Van en otro ejército o piden un destacamento</small>`, resto.reduce((s, u) => s + u.p, 0), 0, resto, '') : ''}
  ${sol ? '' : r.length ? `<p class="est no">Hay que arreglarlo antes de jugar</p><ul class="mal">${r.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p class="est">Ejército estable: todo se puede juntar y los puntos caben${falta > 0 ? `. Quedan ${mil(falta)} libres` : ''}</p>`}</section>`;
}
// El ejército que cada uno enseña a los demás: el que ha elegido o, si no, el de más puntos de los que se pueden jugar
const suEj = uid => { const l = suyosDe(uid).filter(e => e.unidades.length && e.faccion); return l.find(e => e.id === U.get(uid)?.ej) || l.map(e => [e, revisar(e, e.tam || 2000).r.length ? 1 : 0, total(e)]).sort((a, b) => a[1] - b[1] || b[2] - a[2])[0]?.[0]; };
// Sin lista hecha, con todo lo que tiene apuntado, como si fuera un ejército de su facción
function todoJ(uid, tam) {
  const c = suyas(uid), fac = U.get(uid)?.fac, k = c.some(o => o.x.faccion === fac || fac && cabe(o.x, fac) && CAPITULOS.includes(fac)) ? fac : facsDe(uid)[0]?.[0]; if (!c.length || !k) return null;
  const e = comoE(c.flatMap(o => reparte(o.x, o.n).l.map(n => ({ x: o.x, n }))), k, tam || 2000); if (!tam) { const t = total(e), T = base.reglas.tamanos.map(x => x.p); e.tam = T.find(x => x >= 1000 && x >= t) || T.at(-1); } return e.unidades.length ? e : null;
}
// ---- Ejércitos
const FACS = [...CAOS, MAR, ...CAPITULOS, ...IMPERIO, ...XENOS];
const porFam = (l, op) => FAMS.map(g => { const x = l.filter(q => familia(q) === g); return x.length ? `<optgroup label="${g}">${x.map(op).join('')}</optgroup>` : ''; }).join('');
const facsF = () => { const h = new Set(ordenF().map(f => f.faccion)); return [...new Set([...FACS, ...h])].filter(x => h.has(x)); }, nomFac = x => x === MAR ? 'Comunes a todos los capítulos' : x;
const opFac = sel => `<option value="">Elige</option>` + porFam([...new Set([...FACS, ...facsF(), sel].filter(Boolean))], x => `<option ${x === sel ? 'selected' : ''}>${esc(x)}</option>`);
// Cada uno tiene aquí solo las suyas. Una es la principal: la única que ven los demás, en su perfil
const ejemploE = e => base.ejercitos.some(x => x.id === e.id), veDe = uid => uid === S.yo || uid?.[0] === '~' ? suyosDe(uid) : [suEj(uid)].filter(Boolean);
const oficial = async id => { const u = yo(), P = S.pre; if (u && P.j[0] === u.id && P.e[0] !== id) { P.e[0] = id; P.sin[0] = []; P.cmd[0] = null; } return u ? guardar('usuarios', { ...nube.usuarios[u.id], id: u.id, ej: id }) : false; };
const ponOfi = async x => { if (x && esMia(x) && await oficial(x.id)) { red(); aviso('Es tu lista principal: ya sale en Mi ejército'); } };
function ejercitos() {
  const of = suEj(S.yo), mios = suyosDe(S.yo).sort((a, b) => (b === of) - (a === of)), sin = [...E.values()].filter(e => !dueno(e) && !ejemploE(e)), ej = [...E.values()].filter(e => !dueno(e) && ejemploE(e));
  main.innerHTML = `<h2>Mis listas</h2>${mios.length ? `<p class="nota">Haz las que quieras para probar. La principal es la que sale en Mi ejército, y la única que ven los demás.</p><div class="rej">${mios.map(e => `<div class="tl">${ejCard(e, e === of)}${e !== of && e.unidades.length && e.faccion ? `<button data-ofi="${esc(e.id)}">Poner como principal</button>` : ''}</div>`).join('')}</div>` : '<p>Todavía no tienes ninguna. Hazla aquí abajo o deja que la app te haga una con <a href="#miniaturas">tus miniaturas</a>.</p>'}
  <section class="ed" style="margin-top:20px"><h3>Nueva lista</h3><div class="fila"><label class="crece">Nombre<input id="n-nom" autocomplete="off"></label></div>${elFac('n-fac', [...new Set([...FACS, ...facsF()])], '')}<button class="pri" id="nuevoE" style="margin-top:12px">Crear</button></section>
  ${sin.length ? `<h3 style="margin-top:22px">Sin dueño</h3><p class="nota">Si alguna la hiciste tú, ábrela y toca «Es mía».</p><div class="rej">${sin.map(e => ejCard(e)).join('')}</div>` : ''}
  ${ej.length ? `<details class="ed" style="margin-top:20px"><summary>Listas de ejemplo</summary><p class="nota">Para mirar o copiar. La copia ya es tuya.</p><div class="rej">${ej.map(e => ejCard(e)).join('')}</div></details>` : ''}`;
}
const idE = n => { const b = slug(n) || 'ejercito'; let id = b, k = 2; while (E.has(id) || base.ejercitos.some(e => e.id === id) || nube.ejercitos[id] && !nube.ejercitos[id].borrado) id = `${b}-${k++}`; return id; };
const ejAct = () => E.get(location.hash.slice(10)), tamsTxt = (f, fac) => tarifa(f, fac).pts.map(([n, p]) => `${n}, ${p}`).join('; ');
function unidadHTML(e, u, p) {
  const f = F.get(u.f), fac = e.faccion, l = lideraA(f, fac), a = apoyaA(f, fac), q = e.unidades.filter(x => x.k !== u.k && (l.includes(x.f) || a.includes(x.f))), k = esc(u.k), con = e.unidades.find(x => x.k === u.con), otras = f?.lidp ? e.unidades.filter(x => x.k !== u.k && !q.includes(x) && F.get(x.f) && podria(f, F.get(x.f))) : [], op = x => `<option value="${esc(x.k)}" ${x.k === u.con ? 'selected' : ''}>${esc(nomF(x.f))}${x.n > 1 ? ` × ${x.n}` : ''}</option>`, quien = e.unidades.filter(x => x.con === u.k), sub = [e.sg === u.k && 'Señor de la Guerra', con && `Con ${nomF(con.f)}`, quien.length && `Lleva a ${quien.map(x => nomF(x.f)).join(' y ')}`, u.mejora && `Mejora: ${u.mejora.n}`, u.nota, !lista(f) && 'Falta su ficha'].filter(Boolean).join('. ');
  const lm = mejsDe(e), mj = lm.filter(m => puedeMej(m, f, e)), ajena = u.mejora && !mj.some(m => m.n === u.mejora.n), bu = lista(f) ? nueva(0, u.f, u.n, { arm: u.arm }) : null, arm = bu && ['d', 'c'].map(t => [t, cuenta(f, bu, t)]);
  return `<details class="uni" id="uni-${k}" ${S.abU === u.k ? 'open' : ''}><summary>${miniF(f)}<span><b>${esc(f?.nombre || u.f)}</b>${u.n > 1 ? ` × ${u.n}` : ''}${sub ? `<small>${esc(sub)}</small>` : ''}</span><b class="n">${mil(p)}</b></summary>
  ${f ? `<a class="abre" href="#ficha-${esc(u.f)}">${fotoG(f)}${lista(f) ? stats(f) : ''}<span class="btn pri">Ver la ficha</span></a>` : ''}<div class="grid4 ancha">${(tarifa(f || {}, fac).pts || []).at(-1)?.[0] > 1 || !f?.pts?.length ? `<label>Miniaturas<input type="number" inputmode="numeric" min="1" data-ue="n" data-k="${k}" value="${u.n}"></label>` : ''}${f?.pts?.length ? '' : `<label>Puntos<input type="number" inputmode="numeric" min="0" data-ue="pts" data-k="${k}" value="${u.pts || ''}"></label>`}
  ${l.length || a.length ? `<label>Va con<select data-ue="con" data-k="${k}"><option value="">nadie</option>${q.map(op).join('')}${otras.length ? `<optgroup label="Otras: mirad si puede">${otras.map(op).join('')}</optgroup>` : ''}</select></label>` : ''}
  ${lm.length && !e.casa ? mj.length || ajena ? `<label>Mejora<select data-ue="mn" data-k="${k}"><option value="">ninguna</option>${ajena ? `<option selected>${esc(u.mejora.n)}</option>` : ''}${mj.map(m => `<option value="${esc(m.n)}" ${u.mejora?.n === m.n ? 'selected' : ''}>${esc(conES(m))}, ${ptsT(m.p)}</option>`).join('')}</select></label>${u.mejora && lm.some(m => m.n === u.mejora.n && m.p == null) ? `<label>Puntos de la mejora<input type="number" inputmode="numeric" min="0" data-ue="mp" data-k="${k}" value="${u.mejora.p || ''}"></label>` : ''}` : '' : esPers(f) && !f.epico ? `<label>Mejora<input data-ue="mn" data-k="${k}" list="mejs" value="${esc(u.mejora?.n || '')}" autocomplete="off"></label><label>Puntos de la mejora<input type="number" inputmode="numeric" min="0" data-ue="mp" data-k="${k}" value="${u.mejora?.p || ''}"></label>` : ''}
  <label>Grupo<input data-ue="fase" data-k="${k}" value="${esc(u.fase)}" autocomplete="off"></label><label>Nota<input data-ue="nota" data-k="${k}" value="${esc(u.nota)}" autocomplete="off"></label></div>
  ${f && tarifa(f, fac).pts?.length > 1 ? `<p class="nota">Miniaturas y puntos: ${esc(tamsTxt(f, fac))}. Un tamaño intermedio paga el siguiente.</p>` : ''}${u.mejora && lm.find(m => m.n === u.mejora.n) ? `<p class="nota"><b>${esc(u.mejora.n)}.</b> ${esc(lm.find(m => m.n === u.mejora.n).t)}</p>` : mj.length && e.casa ? `<p class="nota">Mejoras de sus destacamentos: ${esc(mj.map(m => `${m.n}, ${ptsT(m.p)}`).join('; '))}.</p>` : ''}${f?.ops?.length ? `<p class="nota">Equipo opcional que lleva:</p>${f.ops.map((o, z) => `<label class="ch"><input type="checkbox" data-uo="${z}" data-k="${k}" ${u.ops?.[z] ?? o.x ? 'checked' : ''}><span>${esc(o.n)}<small>${esc(f.hab.find(h => h.n === o.n)?.t || '')}</small></span></label>`).join('')}` : ''}
  ${f?.ext?.length ? `<p class="nota">Extras que cuestan puntos. Al sumar uno, la unidad lleva también esa arma.</p>${f.ext.map((x, z) => `<div class="arma"><div><b>${esc(x.n)}</b><small>+${x.p} puntos cada uno</small></div>${paso(`data-ex="${k}" data-z="${z}" data-d`, u.ext?.[z] || 0, 'Quitar ' + x.n, 'Añadir ' + x.n)}</div>`).join('')}` : ''}
  ${arm ? `<details><summary>Armas que lleva${u.arm ? ' (cambiadas)' : ''}</summary>${f.eq ? `<p class="nota">${esc(f.eq)}</p>` : ''}${f.eqp ? '<p class="nota">Reparto propuesto por la app: los datos no dicen qué lleva cada miniatura. Déjalo como las vuestras.</p>' : ''}${arm.map(([t, c]) => f.ataques.map((w, z) => w.tipo !== t ? '' : `<div class="arma ${c[z] ? '' : 'cero'}"><div><b>${esc(w.n)}</b><small>${esc(linea(w))}</small></div>${paso(`data-ar="${k}" data-z="${z}" data-d`, c[z], 'Quitar ' + w.n, 'Añadir ' + w.n)}</div>`).join('')).join('')}${u.arm ? `<button data-arb="${k}" style="margin:8px 0">Volver al equipo de la ficha</button>` : ''}</details>` : ''}
  <div class="fila" style="margin:10px 0">${(esPers(f) || comoPers(f, e)) && e.sg !== u.k ? `<button data-sg="${k}">Hacerlo Señor de la Guerra</button>` : ''}<button data-du="${k}">Duplicar</button><button data-qu="${k}">Quitar</button>${f?.cod ? `<a class="btn" href="#${cxDe(f)}">Códex</a>` : ''}</div></details>`;
}
// Unir un héroe a una unidad (19.01). lidera/apoya es lo que dice su ficha; podria, lo que los datos no aclaran y se avisa
const guiaU = (f, fac) => [...lideraA(f, fac), ...apoyaA(f, fac)];
const cabenU = (e, u) => { const f = F.get(u.f), g = guiaU(f, e.faccion), pon = con => ({ ...e, unidades: e.unidades.map(x => x.k === u.k ? { ...x, con } : x) }), t = e.tam || 2000, r = con => revisar(pon(con), t).r.length, r0 = r(''); return e.unidades.filter(q => q.k !== u.k && q.k !== e.sg && !q.con && !esPers(F.get(q.f)) && (g.includes(q.f) || F.get(q.f) && podria(f, F.get(q.f))) && (q.k === u.con || r(q.k) <= r0)).map(q => [q, g.includes(q.f)]).sort((a, b) => b[1] - a[1]); };
// El botón, a la vista en cada héroe. Si no lleva a nadie que pueda liderar, propone qué añadir
function unirHTML(e, u, q0 = 0) {
  const f = F.get(u.f), fac = e.faccion, g = f ? guiaU(f, fac) : []; if (!g.length) return ''; const k = esc(u.k), ab = S.unK === u.k, con = e.unidades.find(x => x.k === u.con), n = q => { const l = e.unidades.filter(x => x.f === q.f); return nomF(q.f) + (l.length > 1 ? ' ' + (l.indexOf(q) + 1) : ''); };
  const bt = `<button class="uneb" data-unk="${k}" aria-expanded="${ab}">${con ? `Va con ${esc(n(con))}` : 'Unir a una unidad'}</button>`; if (!ab || q0 === 1) return q0 === 2 ? '' : bt; const op = ([q]) => `<button data-una="${esc(q.k)}" data-k="${k}" aria-pressed="${q.k === u.con}"><b>${esc(n(q))}</b>${q.n > 1 ? `<small>${q.n} minis</small>` : ''}</button>`;
  const l = cabenU(e, u), lib = (e.tam || 2000) - total(e), t = tamDe(e.tam || 2000).rep, mas = l.some(x => x[1]) ? [] : [...new Set(g)].map(i => F.get(i)).filter(x => x && lista(x) && propiaF(x, fac) && !x.legends && !esPers(x) && e.unidades.filter(q => q.f === x.id).length < topeDe(x, e, t)).map(x => [x, precioF(x, tamMt(x, fac), fac)]).filter(x => x[1]);
  const du = l.filter(x => !x[1]); return (q0 ? '' : bt) + `<div class="unel"><b>¿Con quién va ${esc(f.nombre)}?</b>${l.filter(x => x[1]).map(op).join('')}${con ? `<button data-una="" data-k="${k}">Que vaya solo</button>` : ''}${mas.length ? `<p class="nota">No llevas ninguna libre que pueda liderar. Puedes añadir:</p>${mas.map(([x, p]) => `<button data-unn="${esc(x.id)}" data-k="${k}"><b>+ ${esc(x.nombre)}</b><small>${mil(p)} puntos${p > lib ? `, te pasas ${mil(p - lib)}` : ''}</small></button>`).join('')}` : l.length ? '' : '<p class="nota">No hay ninguna unidad libre que pueda liderar.</p>'}${du.length ? `<details ${du.some(x => x[0].k === u.con) ? 'open' : ''}><summary>Otras: mirad en su ficha si puede</summary>${du.map(op).join('')}</details>` : ''}</div>`;
}
function pulsaU(d) {
  if (d.unk) { S.unK = S.unK === d.unk ? '' : d.unk; persistir(); return red(); }
  const mt = montando(), e0 = mt && nvE(S.mtj.key); if (e0) S.mtD = { key: S.mtj.key, e: structuredClone(e0) }; S.unK = '';
  return cambiaE(e => { const u = e.unidades.find(x => x.k === d.k); if (!u) return false; if (d.unn) { const f = F.get(d.unn), k = libreK(e, f.id); e.unidades.splice(e.unidades.indexOf(u) + 1, 0, { k, f: f.id, n: tamMt(f, e.faccion), pts: 0, fase: secF(f, e.faccion), nota: '', con: '', mejora: null }); u.con = k; } else u.con = d.una; });
}
// Los ejércitos que hace la app: cada héroe con una unidad que ya lleven; si no hay, se cambia una (o dos pequeñas) por otra de puntos parecidos que sí pueda liderar
function uneL(e, lim) {
  const fac = e.faccion, sue = () => e.unidades.filter(u => !u.con && !e.unidades.some(x => x.con === u.k) && F.get(u.f) && guiaU(F.get(u.f), fac).length);
  const r0 = revisar(e, lim).r.length, val = () => total(e) <= lim && revisar(e, lim).r.length <= r0, pon = u => { for (const q of e.unidades) if (q !== u && q.k !== e.sg && !q.con && !esPers(F.get(q.f)) && guiaU(F.get(u.f), fac).includes(q.f)) { u.con = q.k; if (val()) return true; u.con = ''; } return false; };
  // Primero quien menos sitios tiene
  for (const u of sue().sort((a, b) => guiaU(F.get(a.f), fac).length - guiaU(F.get(b.f), fac).length)) {
    if (pon(u)) continue; const pr = precios(e), t = pr.reduce((a, b) => a + b, 0), op = [];
    const nue = [...new Set(guiaU(F.get(u.f), fac))].map(i => F.get(i)).filter(x => x && lista(x) && propiaF(x, fac) && !x.legends && !esPers(x) && tarifa(x, fac).pts?.length).flatMap(x => tarifa(x, fac).pts.filter(([n]) => n >= tamMt(x, fac)).map(([n]) => [x, n, precioF(x, n, fac)]));
    const U = e.unidades, L = U.map((q, i) => i).filter(i => { const q = U[i]; return q.k !== e.sg && !q.con && !esPers(F.get(q.f)) && !U.some(x => x.con === q.k); }), prueba = gs => { for (const g of gs) { const v = g.reduce((s, i) => s + pr[i], 0), m = esMV(F.get(U[g[0]].f)); for (const [x, n, p] of nue) if (p && t + p - v <= lim) op.push([g, x, n, Math.abs(p - v) + (m !== esMV(x) ? 40 : 0)]); } for (const [g, x, n] of op.sort((a, b) => a[3] - b[3]).slice(0, 25)) { const k = libreK(e, x.id); e.unidades = U.map((q, i) => i === g[0] ? { k, f: x.id, n, pts: 0, fase: secF(x, fac), nota: '', con: '', mejora: null } : q).filter((q, i) => !g.slice(1).includes(i)); u.con = k; if (val()) return true; e.unidades = U; u.con = ''; } return false; };
    if (!prueba(L.map(i => [i]))) { op.length = 0; prueba(L.flatMap((a, i) => L.slice(i + 1).map(b => [a, b]))); }
  } return e;
}
// Cada uno toca solo lo suyo: de los demás se mira la principal, sin cambiarla. Las de ejemplo se copian
const esMia = e => !!S.yo && dueno(e)?.id === S.yo;
let renE = '';
document.addEventListener('submit', async e => { if (e.target.id !== 'ren') return; e.preventDefault(); const n = $('#e-nom').value.trim(); if (!n) return aviso('Ponle un nombre'); renE = ''; document.activeElement?.blur(); if (await cambiaE(x => { x.nombre = n; })) aviso('Nombre cambiado'); });
// Las unidades de una lista, para mirarlas
function filasE(e) { const pr = precios(e), fs = [...new Set(e.unidades.map(u => u.fase || 'Unidades'))]; return fs.map(x => { const l = e.unidades.map((u, i) => [u, pr[i]]).filter(([u]) => (u.fase || 'Unidades') === x); return `<section class="fase"><h3><span>${esc(x)}</span><span>${mil(l.reduce((s, q) => s + q[1], 0))}</span></h3>${l.map(([u, p]) => { const con = e.unidades.find(q => q.k === u.con), ops = arr(F.get(u.f)?.ops).filter((o, z) => u.ops?.[z] ?? o.x).map(o => o.n), sub = [e.sg === u.k && 'Señor de la Guerra', con && `Con ${nomF(con.f)}`, u.mejora && `Mejora: ${u.mejora.n}`, ops.length && `Equipo: ${ops.join(', ')}`, u.nota].filter(Boolean).join('. '); return `<div class="arma">${miniF(F.get(u.f))}<div><b>${F.has(u.f) ? `<a href="#ficha-${esc(u.f)}">${esc(nomF(u.f))}</a>` : esc(nomF(u.f))}${u.n > 1 ? ` × ${u.n}` : ''}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</div><span class="qd">${mil(p)}<small>puntos</small></span></div>`; }).join('')}</section>`; }).join(''); }
function verE(e) {
  const d = dueno(e);
  if (d && suEj(d.id) !== e) return main.innerHTML = `<a class="btn volver" href="#jugador-${esc(d.id)}">Perfil de ${esc(d.nombre)}</a><p>Esta lista no es la principal de ${esc(d.nombre)}: mira la principal en su perfil.</p>`;
  main.innerHTML = `${d ? `<a class="btn volver" href="#jugador-${esc(d.id)}">Perfil de ${esc(d.nombre)}</a>` : '<a class="btn volver" href="#ejercitos">Mis listas</a>'}<h2>${esc(e.nombre)}</h2><p class="nota">${esc([d && `Lista principal de ${d.nombre}`, !d && (ejemploE(e) ? 'De ejemplo' : 'Sin dueño'), e.faccion, e.dest?.length && `Destacamento: ${e.dest.join(' y ')}`].filter(Boolean).join(' · '))}.${d ? ` Solo puede cambiarla ${esc(d.nombre)}.` : ''}</p>${d ? '' : `<div class="fila">${ejemploE(e) ? '' : '<button class="pri" id="esmia">Es mía</button>'}<button id="copiaE">Hacer una copia para mí</button></div>`}
  ${repartoHTML(e)}${filasE(e)}`;
}
function ejercito(id) {
  const e = E.get(id); if (!e) return main.innerHTML = '<p>Ese ejército no existe.</p><a href="#ejercitos">Ver todos</a>'; if (!esMia(e)) return verE(e);
  const fs = [...new Set(e.unidades.map(u => u.fase || 'Unidades'))], pr = precios(e), D = facDe(e.faccion)?.dest || [], mej = D.filter(d => e.dest?.includes(d.n)).flatMap(d => d.mejoras || []); let ac = 0;
  main.innerHTML = `<a class="btn volver" href="#ejercitos">Mis listas</a>${renE === id ? `<form id="ren" class="fila"><label class="crece">Nombre de la lista<input id="e-nom" value="${esc(e.nombre)}" maxlength="60" autocomplete="off" enterkeyhint="done"></label><button class="pri">Guardar</button><button type="button" id="ren-no">Cancelar</button></form>` : `<div class="titl"><h2>${esc(e.nombre)}</h2><button id="ren-si" aria-label="Cambiar el nombre"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-5L16 4l4 4L9 19z M14 6l4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></button></div>`}${suEj(S.yo) === e ? '<p class="prov">Tu lista principal: la que sale en Mi ejército y ven los demás</p>' : e.unidades.length && e.faccion ? '<button id="oficialE">Ponerla como principal</button>' : ''}<datalist id="mejs">${mej.map(m => `<option>${esc(m.n)}</option>`).join('')}</datalist>
  <p><b class="gr">${mil(total(e))}</b> de ${mil(e.tam || 2000)} puntos</p>${repartoHTML(e)}${avisosI(e, e.tam || 2000)}${(e.notas || []).map(n => `<p class="nota">${esc(n)}</p>`).join('')}
  <details class="ed" id="ajus" ${S.abJ || !e.faccion ? 'open' : ''}><summary>Nombre, facción, tamaño y destacamentos</summary><div class="fila"><label class="crece">Nombre<input data-ee="nombre" value="${esc(e.nombre)}" autocomplete="off"></label><label class="crece">Facción<select data-ee="faccion">${opFac(e.faccion)}</select></label><label class="crece">Tamaño<select data-ee="tam">${opTam(e.tam || 2000)}</select></label></div>
  ${CAOS.includes(e.faccion) ? `<label class="ch"><input type="checkbox" data-ee="casa" ${e.casa ? 'checked' : ''}><span>Regla de la casa: Caos unido<small>Cualquier unidad del Caos, sin límites por familia y con un solo destacamento</small></span></label>` : ''}
  ${D.length ? `<h3 style="margin-top:10px">Destacamentos</h3>${D.map(d => `<label class="ch"><input type="checkbox" data-de="${esc(d.n)}" ${e.dest?.includes(d.n) ? 'checked' : ''}><span>${esc(d.n)}, ${pdT(d)}<small>${esc(d.t.split('\n')[0])}${d.cons ? ` <b>Consejo:</b> ${esc(d.cons)}` : ''}</small></span></label>`).join('')}` : '<p class="nota">De esta facción todavía no tengo destacamentos.</p>'}</details>
  ${fs.map(x => { const l = e.unidades.map((u, i) => [u, i]).filter(([u]) => (u.fase || 'Unidades') === x), s = l.reduce((t, [, i]) => t + pr[i], 0); ac += s; return `<section class="fase"><h3><span>${esc(x)}</span><span>${mil(s)}${fs.length > 1 ? `, total ${mil(ac)}` : ''}</span></h3>${l.map(([u, i]) => unidadHTML(e, u, pr[i]) + unirHTML(e, u)).join('')}</section>`; }).join('')}
  <section class="ed" style="margin-top:16px"><h3>Añadir unidad</h3><label>Buscar<input id="u-q" value="${esc(S.uq || '')}" placeholder="Cazadores grises, Land Raider…" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search"></label><div id="u-l">${catE()}</div></section>
  <div class="fila" style="margin-top:16px"><button id="copiaE">Hacer una copia</button><button id="bejer">${esBase('ejercitos', id) ? 'Dejarlo como estaba al principio' : 'Borrar ejército'}</button></div>`;
}
async function cambiaE(fn) { if (montando()) return cambiaMt(fn); const x = structuredClone(ejAct()); if (!x || !esMia(x)) return false; if (fn(x) === false) return false; const ok = guardar('ejercitos', x); red(); if (!await ok) { red(); return false; } return true; }
const libreK = (e, b) => { let k = b, n = 2; while (e.unidades.some(u => u.k === k)) k = b + n++; return k; };
function cambiaU(x, k, c, v) {
  const u = x.unidades.find(q => q.k === k); if (!u) return false;
  if (c === 'n') u.n = Math.max(1, ent(v)); else if (c === 'pts') u.pts = Math.max(0, ent(v)); else if (c === 'mn') { const m = facDe(x.faccion)?.dest.flatMap(d => d.mejoras || []).find(m => m.n === v.trim()); u.mejora = v.trim() ? { n: v.trim(), p: m ? m.p ?? 0 : u.mejora?.p ?? 0 } : null; } else if (c === 'mp') { if (!u.mejora) return false; u.mejora.p = Math.max(0, ent(v)); } else u[c] = v.trim();
}
// Cambiar cuántas llevan un arma: las que llevaban todas pasan a ser «el resto»
function cambiaA(x, k, z, d) {
  const u = x.unidades.find(q => q.k === k), f = F.get(u?.f); if (!f) return false; const w = f.ataques[z], de = a => cuenta(f, nueva(0, u.f, u.n, { arm: a }), w.tipo), c = de(u.arm), o = cambiaN(f, nueva(0, u.f, u.n, { arm: u.arm }), w.tipo, c, +z, d);
  if (o.every((n, i) => n === c[i])) { if (d > 0) aviso(noMas || 'Ya están todas con arma'); return false; }
  const m = { ...(u.arm || {}) }; m[z] = o[z];
  f.ataques.forEach((a, i) => { if (i === +z || a.tipo !== w.tipo) return; if ((a.g ?? -1) === (w.g ?? -1) && (m[i] ?? a.x) === 'n' && !suelta1(f, a) && u.n > 1) m[i] = 'r'; else if (o[i] !== c[i] && typeof (m[i] ?? a.x) !== 'string') m[i] = o[i]; });
  // Si con «el resto» no sale justo ese reparto, se apunta con números
  const v = de(m); if (o.some((n, i) => n !== v[i])) f.ataques.forEach((a, i) => { if (a.tipo === w.tipo && (o[i] || m[i] != null || v[i])) m[i] = o[i]; });
  u.arm = m;
}
// Un extra de pago suma sus puntos y, si es un arma, la pone o la quita
function cambiaX(x, k, z, d) {
  const u = x.unidades.find(q => q.k === k), f = F.get(u?.f), e = f?.ext?.[z]; if (!e) return false; const a = u.ext?.[z] || 0, n = Math.max(0, a + d); if (n === a) return false;
  u.ext = { ...(u.ext || {}), [z]: n }; const i = f.ataques.findIndex(w => raizA(w) === e.n && !/Hunter/.test(w.n)); if (i >= 0) cambiaA(x, k, i, d);
}
// Al cambiar de facción, cada unidad pasa a la versión de esa legión, si la hay
function cambiaFac(x, fac) { x.faccion = fac; x.dest = []; for (const u of x.unidades) { u.mejora = null; const b = F.get(u.f)?.de || u.f, v = VER.get(b + '|' + fac) || b; if (v !== u.f && F.has(v)) { u.f = v; delete u.arm; delete u.ext; delete u.ops; } } }
