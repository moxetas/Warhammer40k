// ---- Qué puede usar cada uno en la fase en la que va la batalla: regla del ejército, habilidades, mejoras y estratagemas
// Turnos jugados desde el principio. Lo que dura «hasta tu siguiente turno» guarda en h el turno en el que se acaba
const turnoN = (b = S.bat) => (b.ronda - 1) * b.j.length + b.ord.indexOf(b.turno), enMarcha = (x, b = S.bat) => !!x && x.h > turnoN(b), vence = () => turnoN() + S.bat.j.length;
const conWaa = f => !!f && !!facDe(facR(f))?.fx?.some(x => x.si?.includes('furia')), conDoc = f => !!f && familia(facR(f)) === MAR;
// Cómo está una unidad ahora: enfurecida, con una orden o con una doctrina (la suya manda sobre la del ejército)
const enfur = (b, i) => escuadra(b.u, i).some(k => b.u[k].fur > turnoN(b)) || b.j[b.u[i].j].waa > turnoN(b) && conWaa(F.get(b.u[i].f));
const ordenU = (b, i) => escuadra(b.u, i).map(k => b.u[k].ord).find(x => enMarcha(x, b))?.n || '';
// Ursula Creed: su unidad puede tener dos órdenes a la vez, que se guardan juntas con un «+»
const dosOrd = (us, i) => escuadra(us, i).some(k => F.get(us[k].f).fx?.some(x => x.ord2));
const docU = (b, i) => escuadra(b.u, i).map(k => b.u[k].doc).find(x => enMarcha(x, b))?.k || (enMarcha(b.j[b.u[i].j].doc, b) && conDoc(F.get(b.u[i].f)) ? b.j[b.u[i].j].doc.k : '');
// Lo que la batalla ya sabe de un ataque: sale marcado solo y se puede cambiar a mano
function deBat(b, at, de) {
  if (!b.u[at] || !b.u[de]) return {}; const r = {}, t = turnoDe(), o = ordenU(b, at), p = ordenU(b, de), d = docU(b, at);
  if (enfur(b, at)) r.furia = true; if (enfur(b, de)) r.furiaD = true; if (o) r.ord = o; if (p) r.ordD = p; if (d) r.doc = d; if (b.u[at].lleg === t) r.llego = true; if (b.u[at].des === t) r.desemb = true; if (haCargado(at) || haCargado(de)) r.choque = true; if (b.u[at].acob) r.acobA = true; if (b.u[de].acob) r.acob = true; return r;
}
// Fases de una regla. f: fase propia, rN: turno del rival, xN: turno de cualquiera
const tocaF = (f, j) => { const b = S.bat, l = String(f || '').split(' '); return l.includes(b.turno === j ? String(b.fase) : esRival(j, b.turno) ? 'r' + b.fase : '-') || l.includes('x' + b.fase); };
// Las fichas antiguas no traen la fase aparte: se saca de lo que dice el texto
const FASET = [[/(en|inicio de|final de) tu fase de mando|inicio de tu turno/, '0'], [/(en|inicio de|final de) tu (fase de )?movimiento|tras moverse/, '1'], [/cuando un enemigo acaba un movimiento/, 'r1'], [/(en|inicio de|final de) tu (fase de )?disparo|sus disparos|al disparar|armas a distancia|para disparar/, '2'], [/disparo (del )?rival|cuando le disparan/, 'r2'], [/declarar (la|una) carga|tiradas? de carga|(acaba|acaban) (un movimiento de|su|una) carga|puede[n]? cargar/, '3'], [/en combate|fase de combate|al combatir|(armas|ataques) de combate/, 'x4'], [/pacto oscuro/, '2 x4']];
const fasesT = t => { const s = t.toLowerCase(); return FASET.filter(([r]) => r.test(s)).map(x => x[1]).join(' '); };
const cada = s => /una vez por batalla/i.test(s) ? 'b' : /una vez por ronda/i.test(s) ? 'r' : /una vez por turno/i.test(s) ? 't' : /una vez por fase/i.test(s) ? 'f' : '';
const periodo = c => ({ b: 'b', r: 'r' + S.bat.ronda, t: 't' + turnoDe(), f: 'f' + marca() })[c] || '';
const mias = j => S.bat.u.map((u, i) => i).filter(i => S.bat.u[i].j === j && vivas(S.bat.u[i]) && lista(F.get(S.bat.u[i].f))), cabezas = j => mias(j).filter(i => cabeza(S.bat.u, i));
// Habilidades y mejoras de sus unidades en pie. Las que son iguales en varias unidades van juntas
function habsF(j, vale) {
  const b = S.bat, m = new Map();
  for (const i of mias(j)) {
    const f = F.get(b.u[i].f), mj = mejDe(b.j[j], b.u[i].mej), l = [...f.hab.map(h => ({ n: h.n, t: h.t, cu: h.cu || '', f: h.f ?? fasesT(h.t), doc: h.doc, fx: f.fx, esp: f.esp })), ...(mj ? [{ n: mj.n, t: mj.t, cu: mj.cu || '', f: mj.f ?? fasesT(mj.t), mej: 1, es: mj.es, fx: mj.fx, esp: mj.esp }] : [])];
    for (const h of l) if (!/^Transporte$|^Dañado/.test(h.n) && vale(h)) { const k = h.n + '|' + h.t, y = m.get(k); if (y) y.us.push(i); else m.set(k, { ...h, us: [i] }); }
  }
  return [...m.values()].map(h => { const x = (h.fx || []).filter(x => norm(x.n).startsWith(norm(h.n))), c = cada(h.cu + ' ' + h.t); return { ...h, c, mort: h.esp?.some(e => norm(h.n).startsWith(norm(e.n)) || norm(e.n).startsWith(norm(h.n))), marca: x.some(y => y.m), sola: x.length > 0 && !x.some(y => y.m) }; }).sort((a, b) => (a.sola ? 1 : 0) - (b.sola ? 1 : 0));
}
const selDoc = (j, ks, us, mas) => { const D = facDe(S.bat.j[j].fac)?.doct || []; return us.length && D.length ? `<select data-dcu="${j}" ${mas} aria-label="Unidad y doctrina"><option value="">Elige unidad y doctrina</option>${D.filter(d => ks.includes(d.k)).map(d => `<optgroup label="${esc(d.n)}">${us.map(i => `<option value="${d.k}.${i}">${esc(nomEsc(S.bat.u, i))}</option>`).join('')}</optgroup>`).join('')}</select>` : ''; };
function habHTML(h, j) {
  const b = S.bat, J = b.j[j], ej = /ejército/.test(h.cu), quien = [...new Set(h.us.map(i => nomF(b.u[i].f)))].join(', ');
  const usada = i => b.u[i].usado.includes(h.n), llave = i => [periodo(h.c), h.n.replace(/\|/g, ''), ej ? '' : i].join('|'), ns = h.us.map(i => nomF(b.u[i].f)), rot = i => { const n = nomF(b.u[i].f), l = h.us.filter(k => nomF(b.u[k].f) === n); return l.length > 1 ? `${n} ${l.indexOf(i) + 1}` : n; };
  const us = ej ? h.us.slice(0, 1) : h.us, bot = h.c && !h.mort && !h.marca && !h.doc ? us.map(i => { const k = llave(i), ya = J.usos.includes(k); return `<button data-hb="${esc(k)}" data-j="${j}" ${/1 PM menos/.test(h.t) ? 'data-pm="1"' : ''} aria-pressed="${ya}">${ya ? 'Usada' : 'Usar'}${us.length > 1 ? `: ${esc(rot(i))}` : ''}</button>` ; }) : [];
  const dc = h.doc && !(h.c && J.usos.includes(llave(h.us[0]))) ? selDoc(j, DOCS, h.doc.q === 'suya' ? [h.us.map(i => b.u[i].con >= 0 && vivas(b.u[b.u[i].con]) ? b.u[i].con : i)[0]] : cabezas(j), '') : '';
  const nota = h.mort ? 'Se tira en «Heridas mortales»' : h.marca ? h.c === 'b' && h.us.every(usada) ? 'Ya usada' : 'Márcala al atacar' : h.sola ? 'La app ya la cuenta' : '';
  return `<div class="arma ${bot.length > 1 || dc ? 'alta' : ''}"><div><b>${esc(conES(h))}</b><small>${esc([h.mej ? `Mejora de ${quien}` : quien, h.cu].filter(Boolean).join('. '))}. ${esc(h.t)}${/1 PM menos/.test(h.t) && bot.length ? ' Al pulsar «Usar», la app te devuelve ese PM.' : ''}</small></div>${bot.length > 1 ? `<div class="fila">${bot.join('')}</div>` : bot[0] || dc || (nota ? `<small class="marca">${nota}</small>` : '')}</div>`;
}
// Estratagemas que un jugador puede usar en este momento; si piden un tipo de unidad, solo si le queda alguna
const estrs = j => { const b = S.bat, J = b.j[j]; return [...(base.reglas.basicas || []), ...destDe(J).flatMap(d => (d.estr || []).map(e => ({ ...e, de: d.n })))].filter(e => tocaF(e.f, j) && (!e.par || cabezas(j).some(i => pasaU(escuadra(b.u, i).map(k => F.get(b.u[k].f)), e.par, J.fac)))); };
function estrF(e, j) {
  const b = S.bat, J = b.j[j], ya = J.est.includes(e.n) || e.n === 'Valor insensato' && J.vu.includes(e.n), no = ya || J.pm < (e.c || 0);
  const dc = e.doc && !no ? selDoc(j, e.doc, cabezas(j).filter(i => !b.u[i].acob && (!e.par || pasaU(escuadra(b.u, i).map(k => F.get(b.u[k].f)), e.par, J.fac))), `data-n="${esc(e.n)}" data-c="${e.c || 0}"`) : '';
  return `<div class="arma ${dc ? 'alta' : ''}"><div><b>${esc(conES(e))}, ${pmT(e.c)}</b><small>${esc([e.de, e.cu, e.ob].filter(Boolean).join('. '))}. ${esc(e.t)}${e.c == null ? ' El documento no trae su coste: restad los PM a mano.' : ''}</small></div>${dc || (e.esp && !ya ? '<small class="marca">Se tira en «Heridas mortales»</small>' : e.fx && !ya && e.c != null ? '<small class="marca">Márcala al atacar</small>' : `<button data-es="${j}" data-n="${esc(e.n)}" data-c="${e.c || 0}" ${no ? 'disabled' : ''}>${ya ? 'Usada' : 'Usar'}</button>`)}</div>`;
}
const estadoJ = j => { const J = S.bat.j[j], d = enMarcha(J.doc) && facDe(J.fac)?.doct?.find(x => x.k === J.doc.k); return [d && `${d.n}: ${d.t}`, J.waa > turnoN() && '¡Waaagh!: sus Orkos están enfurecidos.'].filter(Boolean); };
function panelHTML(j) {
  const J = S.bat.j[j], es = estrs(j), hs = habsF(j, h => tocaF(h.f, j)), rg = (facDe(J.fac)?.regla || []).filter(r => tocaF(r.f, j) && !/^x0$/.test(r.f)), fijas = habsF(j, h => !String(h.f || '').trim()), ds = destDe(J), est = estadoJ(j), sec = (t, l) => l.length ? `<h4>${t}</h4>${l.join('')}` : '';
  return `<details class="regla" id="es${j}" ${S.abS?.[j] ? 'open' : ''}><summary>Qué puede usar ${esc(J.nom)} en esta fase<small>${[hs.length && uno(hs.length, 'habilidad', 'habilidades'), es.length && uno(es.length, 'estratagema', 'estratagemas')].filter(Boolean).join(' y ') || 'Nada especial'}</small></summary>
  ${est.map(t => `<p><b>${esc(t)}</b></p>`).join('')}${rg.map(r => `<p><b>${esc(r.n)}.</b> ${esc(r.t)}</p>`).join('')}${sec('Habilidades', hs.map(h => habHTML(h, j)))}
  ${es.length ? `<h4>Estratagemas</h4><p class="nota">Tiene ${J.pm} PM. Cada una, una vez por fase, y nunca sobre unidades acobardadas.</p>${es.map(e => estrF(e, j)).join('')}` : ''}
  ${fijas.length || ds.length ? `<details class="regla" id="fijas${j}"><summary>Lo que vale siempre<small>${[ds.length && 'Destacamento', fijas.length && uno(fijas.length, 'habilidad', 'habilidades')].filter(Boolean).join(' y ')}</small></summary>${ds.map(d => `<p><b>${esc(d.n)}.</b> ${esc(d.t)}</p>`).join('')}${fijas.map(h => habHTML({ ...h, c: h.c }, j)).join('')}</details>` : ''}</details>`;
}
// Lo que hay que decidir en esta fase por la regla del ejército: doctrina, Waaagh! u órdenes
function reglaHTML(j) {
  const b = S.bat, J = b.j[j], fc = facDe(J.fac), out = [], us = cabezas(j), op = i => `<option value="${i}">${esc(nomEsc(b.u, i))}</option>`;
  if (b.fase === 0 && fc?.doct?.length) {
    const max = k => 1 + destDe(J).reduce((s, d) => s + (d.masDoc?.[k] || 0), 0), n = k => J.docU.filter(x => x === k).length, on = enMarcha(J.doc) ? J.doc.k : '';
    out.push(`<p><b>Doctrina de combate.</b> Una para todo el ejército hasta tu siguiente fase de mando; cada una, una vez por batalla.</p><div class="fila" role="group" aria-label="Doctrina de combate">${fc.doct.map(d => `<button data-dc="${d.k}" aria-pressed="${on === d.k}" class="${on === d.k ? 'pri' : ''}" ${on !== d.k && n(d.k) >= max(d.k) ? 'disabled' : ''}>${esc(May(d.n.replace(/^Doctrina (de )?/, '')))}</button>`).join('')}</div>${fc.doct.map(d => `<p class="nota">${esc(May(d.n.replace(/^Doctrina (de )?/, '')))}: ${esc(d.t)}</p>`).join('')}`);
  }
  const wa = us.filter(i => conWaa(F.get(b.u[i].f)));
  if (wa.length && b.fase === 0) { const on = J.waa > turnoN(); out.push(`<p><b>¡Waaagh!</b> Todos tus Orkos quedan enfurecidos hasta el final del turno del rival: invulnerable 5+, disparan y cargan aunque hayan avanzado. Una vez por batalla.</p><button id="waa" class="${on ? 'pri' : ''}" aria-pressed="${on}" ${J.waaU && !on ? 'disabled' : ''}>${on ? '¡Waaagh! en marcha' : J.waaU ? 'Ya habéis gritado el Waaagh!' : 'Gritar ¡Waaagh!'}</button>`); }
  const wu = wa.filter(i => !enfur(b, i)); if (wu.length && b.fase < 4) out.push(`<label>Enfurecer a una sola unidad, por una habilidad<select data-fu="${j}"><option value="">Elige unidad</option>${wu.map(op).join('')}</select></label>`);
  const os = ordenesDe(J), ou = us.filter(i => facR(F.get(b.u[i].f)) === J.fac && !b.u[i].acob); if (os.length && b.fase < 2 && ou.length) { const o = os.find(x => x.n === S.ordn) || os[0]; out.push(`<p><b>Órdenes.</b> Elige la orden y luego a quién se la da un oficial a 6" o menos. Duran hasta tu siguiente fase de mando y cada unidad tiene solo una${us.some(i => dosOrd(b.u, i)) ? ' (la que lleva a Ursula Creed, dos)' : ''}.</p><div class="fila"><label class="crece">Orden<select id="ordn">${os.map(x => `<option ${x === o ? 'selected' : ''}>${esc(x.n)}</option>`).join('')}</select></label><label class="crece">Para<select data-or="${j}"><option value="">Elige unidad</option>${ou.filter(i => !ordenU(b, i).split('+').includes(o.n)).map(op).join('')}</select></label></div><p class="nota">${esc(o.t)}</p>`); }
  return out.length ? `<div class="reglaj">${out.join('')}</div>` : '';
}
// Marcas de una unidad que se pueden quitar a mano
const marcasU = i => { const b = S.bat, u = b.u[i], d = enMarcha(u.doc) && facDe(b.j[u.j].fac)?.doct?.find(x => x.k === u.doc.k); return [[u.fur > turnoN(), 'Enfurecida', 'fur'], [enMarcha(u.ord), u.ord?.n.replace('+', ' y '), 'ord'], [!!d, d?.n, 'doc']].filter(x => x[0]).map(([, n, k]) => `<button class="mini" data-qe="${i}.${k}">${esc(n)}: quitar</button>`).join(''); };
const ponE = (i, k, v) => { for (const z of escuadra(S.bat.u, i)) S.bat.u[z][k] = v; };
// Al cambiar de fase se borra lo que ya ha acabado
function acabaF() {
  const b = S.bat, P = ['b', 'r' + b.ronda, 't' + turnoDe(), 'f' + marca()]; for (const u of b.u) { u.mk = []; if (!(u.fur > turnoN())) u.fur = 0; if (!enMarcha(u.ord)) u.ord = null; if (!enMarcha(u.doc)) u.doc = null; }
  for (const J of b.j) { J.usos = J.usos.filter(k => P.includes(k.split('|')[0])); if (!enMarcha(J.doc)) J.doc = null; }
}
// Lo que se pulsa en esos apartados. Devuelve true si era suyo
function pulsaF(t, d) {
  const b = S.bat; if (!b) return false; const j = b.turno, J = b.j[j];
  if (d.dc) { const on = enMarcha(J.doc) && J.doc.k === d.dc; if (enMarcha(J.doc)) J.docU.splice(J.docU.lastIndexOf(J.doc.k), 1); J.doc = on ? null : { k: d.dc, h: vence() }; if (!on) { J.docU.push(d.dc); anotaLog(`${J.nom}: ${facDe(J.fac).doct.find(x => x.k === d.dc).n.toLowerCase()}`); } }
  else if (t.id === 'waa') { const on = J.waa > turnoN(); J.waa = on ? 0 : vence(); J.waaU = !on; if (!on) anotaLog(`${J.nom} grita ¡Waaagh!`); }
  else if (d.hb) { const K = b.j[d.j], ya = K.usos.includes(d.hb); K.usos = ya ? K.usos.filter(k => k !== d.hb) : [...K.usos, d.hb]; if (d.pm) K.pm = Math.max(0, K.pm + (ya ? -1 : 1)); if (!ya) anotaLog(`${K.nom} usa ${d.hb.split('|')[1]}`); }
  else if (d.qe) { const [i, k] = d.qe.split('.'); ponE(+i, k, k === 'fur' ? 0 : null); }
  else return false;
  suelta(); subirBat(); red(); return true;
}
function eligeF(t, d, v) {
  const b = S.bat; if (!b) return false;
  if (t.id === 'ordn') { S.ordn = v; red(); return true; }
  if (d.fu != null) { if (v === '') return true; ponE(+v, 'fur', vence()); anotaLog(`${nomEsc(b.u, +v)}: enfurecida`); }
  else if (d.or != null) { if (v === '') return true; const n = $('#ordn').value, y = ordenU(b, +v).split('+').filter(x => x && x !== n); ponE(+v, 'ord', { n: dosOrd(b.u, +v) ? [...y.slice(-1), n].join('+') : n, h: vence() }); anotaLog(`${nomEsc(b.u, +v)}: orden ${n}`); }
  else if (d.dcu != null) { if (v === '') return true; const [k, i] = v.split('.'), J = b.j[d.dcu], x = facDe(J.fac).doct.find(y => y.k === k); ponE(+i, 'doc', { k, h: J === b.j[b.turno] ? vence() : turnoN() + 1 }); if (d.n) { J.pm = Math.max(0, J.pm - d.c); J.est.push(d.n); } anotaLog(`${nomEsc(b.u, +i)}: ${x.n.toLowerCase()}${d.n ? ` con ${d.n}` : ''}`); }
  else return false;
  suelta(); subirBat(); red(); return true;
}
