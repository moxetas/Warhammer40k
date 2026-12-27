// ---- Montar el ejército (o la unidad de un combate online) en el momento, de cualquier facción y hasta los puntos que haya puesto quien crea la partida.
// Es un ejército como los de Mis listas pero guardado solo en este móvil (S.nv), uno por jugador y facción, así que valen las mismas fichas de unidad y los mismos avisos
const NV = '~nv', facsL = () => facsF().filter(x => ordenF().some(f => f.faccion === x && lista(f)));
function nvE(key) {
  const q = (S.nv ||= {})[key] ||= { fac: '', L: {} }; if (!q.fac) q.fac = [suEj(key)?.faccion, U.get(key)?.fac].find(x => x && facsL().includes(x)) || ''; if (!q.fac) return null;
  return q.L[q.fac] ||= { id: NV, nombre: 'Montado para esta partida', uid: S.yo, jugador: '', faccion: q.fac, tam: 2000, casa: false, dest: [], notas: [], sg: '', unidades: [] };
}
// El tamaño con el que entra una unidad: el más pequeño, salvo las que pueden ser de 4 o de 5, que se juegan de 5
const tamMt = (f, fac) => { const t = (tarifa(f, fac).pts || []).map(x => x[0]); return t.includes(4) && t.includes(5) ? 5 : t[0] || minis(f); };
const montando = () => !!S.mtj && !!$('#montado');
// Lo que se toca en las fichas de unidad llega aquí. Nada que se pase del límite entra
function cambiaMt(fn) {
  const a = nvE(S.mtj.key); if (!a) return false; const x = structuredClone(a); if (fn(x) === false) return false; const t = total(x), L = S.mtj.lim;
  if (L && t > L && t > total(a)) { aviso(`No cabe: serían ${mil(t)} puntos y el límite es ${mil(L)}`); red(); return false; }
  S.nv[S.mtj.key].L[a.faccion] = x; persistir(); red(); return true;
}
// Las unidades que se pueden añadir, por apartados o buscando
const propiaF = (f, fac) => f.faccion === fac || !!f.vale?.includes(fac) || CAPITULOS.includes(fac) && f.faccion === MAR, secF = f => SECC.includes(f.sec) ? f.sec : SECC[2];
function catMt() {
  const { key, lim, du } = S.mtj, e = nvE(key), fac = e.faccion, todas = ordenF().filter(f => lista(f) && cabe(f, fac)), pro = todas.filter(f => propiaF(f, fac)), ali = du ? [] : todas.filter(f => !propiaF(f, fac) && (e.casa || !revisar({ ...e, sg: '', unidades: [{ k: 'z', f: f.id, n: minis(f) }] }, lim).resto.length)), T = tamDe(lim || 2000), queda = lim ? lim - (du ? 0 : total(e)) : Infinity;
  const ss = [...SECC.filter(s => pro.some(f => secF(f) === s)), ...(ali.length ? ['Aliados'] : [])], s = ss.includes(S.mtS) ? S.mtS : ss[0], q = norm(S.mtQ || ''), l = q ? [...pro, ...ali].filter(f => busca(f, q)) : s === 'Aliados' ? ali : pro.filter(f => secF(f) === s);
  return `${q ? '' : `<div class="fila mtc" role="group" aria-label="Tipo de unidad">${ss.map(x => `<button data-g="mtS" data-v="${esc(x)}" aria-pressed="${x === s}" class="${x === s ? 'pri' : ''}">${esc(SCOR[x] || x)}</button>`).join('')}</div>`}<div class="unis">${l.sort((a, b) => a.nombre.localeCompare(b.nombre)).map(f => {
    const n = tamMt(f, fac), ya = e.unidades.filter(u => u.f === f.id).length, p = precioF(f, n, fac, ya + 1), max = topeDe(f, e, T.rep), no = p > queda ? 'No cabe' : !du && ya >= max ? `Máximo ${max}` : '';
    return `<button data-g="mtU" data-v="${esc(f.id)}" ${no ? 'disabled' : ''}>${miniF(f)}<span><b>${esc(f.nombre)}${n > 1 ? ` × ${n}` : ''}</b><small>${[p ? `${mil(p)} puntos` : 'Sin datos de puntos', f.legends && 'Legends', !propiaF(f, fac) && f.faccion, ya && !du && `llevas ${ya}`, no].filter(Boolean).map(esc).join(' · ')}</small></span></button>`; }).join('') || '<p class="nota">No la encuentro en esta facción. Prueba con otra palabra.</p>'}</div>`;
}
const SCOR = { 'Línea de batalla': 'Línea', 'Montados, bestias y monstruos': 'Monstruos y monturas', 'Vehículos y fortificaciones': 'Vehículos', 'Transportes asignados': 'Transportes' };
const buscaMt = () => `<label>Buscar unidad<input id="mt-q" value="${esc(S.mtQ || '')}" placeholder="Nombre de la unidad" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search"></label><div id="mt-l">${catMt()}</div>`;
const destMt = (e, mas = '') => { const D = facDe(e.faccion)?.dest || [], d = D.find(x => x.n === e.dest[0]); return `<details class="ed" id="mt-mas" ${S.mtO ? 'open' : ''}><summary>Más ajustes</summary>${D.length ? `<label>Destacamento<select id="mt-dest"><option value="">Ninguno</option>${D.map(x => `<option ${x === d ? 'selected' : ''}>${esc(x.n)}</option>`).join('')}</select></label>${d ? `<p class="nota">${esc(d.t.split('\n')[0])}</p>` : ''}` : ''}${CAOS.includes(e.faccion) ? `<label class="ch"><input type="checkbox" data-ee="casa" ${e.casa ? 'checked' : ''}><span>Regla de la casa: Caos unido</span></label>` : ''}${mas}</details>`; };
// Las listas hechas: data/listas.json, sacadas con listas.js. Si el límite no es uno de los tamaños de siempre, se coge la del tamaño anterior y se rellena
let LIS = {}; const hechas = new Map(), ESTL = { e: ['Equilibrado', 'Un poco de todo'], t: ['Muchas tropas', 'Más infantería'], d: ['Blindados y élites', 'Lo más duro'] };
function rellena(e, lim) {
  const c = ordenF().filter(f => lista(f) && propiaF(f, e.faccion) && !f.legends && !f.epico && !esPers(f) && !tieneC(f, 'FORTIFICATION') && tarifa(f, e.faccion).pts?.length);
  for (let v = 0; v < 60; v++) {
    const q = lim - total(e), k = f => e.unidades.filter(u => u.f === f.id).length, l = c.map(f => ({ f, n: tamMt(f, e.faccion) })).map(o => ({ ...o, k: k(o.f), p: precioF(o.f, o.n, e.faccion, k(o.f) + 1) })).filter(o => o.p && o.p <= q && o.k < topeDe(o.f, e, tamDe(lim).rep)).sort((a, b) => a.k - b.k || b.p - a.p);
    if (!l.some(o => { const u = { k: libreK(e, o.f.id), f: o.f.id, n: o.n, pts: 0, fase: secF(o.f), nota: '', con: '', mejora: null }; if (revisar({ ...e, unidades: [...e.unidades, u] }, lim).r.length) return false; e.unidades.push(u); return true; })) break;
  } return e;
}
function hechasDe(fac, lim) {
  const id = fac + '|' + lim; if (hechas.has(id)) return hechas.get(id); const T = LIS[fac]; if (!T) return []; const t = Object.keys(T).map(Number).filter(x => x <= lim).sort((a, b) => b - a)[0]; if (!t) return [];
  const o = Object.entries(T[t]).filter(([, l]) => l.u.every(u => lista(F.get(u[0])))).map(([k, l]) => {
    const e = { id: NV, nombre: ESTL[k][0], uid: S.yo, jugador: '', faccion: fac, tam: lim, casa: false, dest: l.d ? [l.d] : [], notas: [], sg: '', unidades: [] };
    for (const [f, n, , , m] of l.u) { const g = m && mejsDe(e).find(x => x.n === m); e.unidades.push({ k: libreK(e, f), f, n, pts: 0, fase: secF(F.get(f)), nota: '', con: '', mejora: m ? { n: m, p: g?.p || 0 } : null }); } l.u.forEach((u, i) => { if (u[2] >= 0) e.unidades[i].con = e.unidades[u[2]].k; if (u[3]) e.sg = e.unidades[i].k; });
    return { k, e: t < lim ? rellena(e, lim) : e };
  }).filter(o => total(o.e) <= lim); hechas.set(id, o); return o;
}
const malMt = (e, lim) => { const { r } = revisar(e, lim); return r.length ? `<ul class="mal">${r.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''; };
// El ejército entero, para una guerra: facción, una lista hecha y a jugar. Montarlo a mano queda aparte
function montaE(key, lim, mas = () => '') {
  S.mtj = { key, lim }; const e = nvE(key); if (e) e.tam = lim; const fs = `<label>Facción<select id="mt-fac"><option value="">Elige</option>${porFam(facsL(), x => `<option ${x === e?.faccion ? 'selected' : ''}>${esc(x)}</option>`)}</select></label>`, con = x => `<div id="montado">${fs}${x}</div>`; if (!e) return con('');
  if (!e.unidades.length) { const l = hechasDe(e.faccion, lim); return con(l.length && !S.mtA ? `<h3 style="margin-top:16px">Elige un ejército</h3><div class="ops gra">${l.map(o => opB('mtL', o.k, ESTL[o.k][0], `${ESTL[o.k][1]} · ${o.e.unidades.length} unidades · ${mil(total(o.e))} puntos`)).join('')}</div><button data-g="mtA" data-v="1">Montarlo yo</button>` : `${l.length ? '<button data-g="mtA" data-v="" style="margin:12px 0">Ver los ejércitos hechos</button>' : ''}${buscaMt()}`); }
  const pr = precios(e), t = total(e); return con(`<section class="fase"><h3><span>Tu ejército</span><span>${mil(t)}<small> de ${mil(lim)}</small></span></h3>${malMt(e, lim)}${e.unidades.map((u, i) => unidadHTML(e, u, pr[i])).join('')}</section>
  <div class="fila"><button data-g="mtV">Elegir otro</button><button data-g="mtA" data-v="${S.mtA ? '' : 1}" aria-expanded="${!!S.mtA}">${S.mtA ? 'Ya está' : 'Añadir unidades'}</button></div>${S.mtA ? buscaMt() : ''}${destMt(e, mas() + '<button data-g="mtG">Guardarla en Mis listas</button>')}`);
}
const pieMt = e => { if (!e?.unidades.length) return ''; const L = S.mtj.lim, t = e ? total(e) : 0; return `<p class="mtp"><b>${mil(t)}</b> de ${mil(L)} puntos · ${t > L ? `se pasa ${mil(t - L)}` : `quedan ${mil(L - t)}`}</p>`; };
// Una sola unidad, con quien la acompañe, para un combate online
const ptsD = (e, k) => { const p = precios(e); return e.unidades.reduce((s, u, i) => s + (u.k === k || u.con === k ? p[i] : 0), 0); };
const listaD = id => { if (id?.[0] !== '@') return E.get(id); const f = id.slice(1); if (!facsL().includes(f)) return null; const q = (S.nv ||= {})['du'] ||= { fac: '', L: {} }; q.fac = f; return nvE('du'); };
function montaD(j, lim) {
  S.mtj = { key: 'du', lim, du: 1 }; const e = listaD(S.gd); if (!e) return ''; const c = e.unidades.find(u => !u.con); if (!c) return `<div id="montado" class="du">${buscaMt()}</div>`;
  const f = F.get(c.f), fac = e.faccion, pr = precios(e), l = e.unidades.filter(u => u.con === c.k), van = [c, ...l], t = ptsD(e, c.k), hay = g => l.some(u => g(F.get(u.f), fac).includes(c.f)), lid = ordenF().filter(x => lista(x) && cabe(x, fac) && !l.some(u => u.f === x.id) && (lideraA(x, fac).includes(c.f) && !hay(lideraA) || apoyaA(x, fac).includes(c.f) && !hay(apoyaA)));
  return `<div id="montado" class="du"><section class="fase"><h3><span>Tu unidad</span><span>${mil(t)}<small>${lim ? ` de ${mil(lim)}` : ' puntos'}</small></span></h3>${van.map(u => unidadHTML(e, u, pr[e.unidades.indexOf(u)])).join('')}</section>${lid.length ? `<details class="ed"><summary>Añadir a quien vaya con ella</summary><div class="unis">${lid.map(x => { const p = precioF(x, minis(x), fac); return `<button data-g="mtU" data-v="${esc(x.id)}" ${lim && t + p > lim ? 'disabled' : ''}>${miniF(x)}<span><b>${esc(x.nombre)}</b><small>${mil(p)} puntos${lim && t + p > lim ? ' · No cabe' : ''}</small></span></button>`; }).join('')}</div></details>` : ''}${destMt(e)}<div class="cbn"><button data-g="mtV">Elegir otra</button><button class="pri" data-g="dun" data-j="${j}" data-v="${esc(c.k)}" ${lim && t > lim ? 'disabled' : ''}>Con esta</button></div></div>`;
}
function pulsaMt(d) {
  const v = d.v, P = S.pre;
  if (d.g === 'mtM') { P.e[d.j] = +v ? NV : (suEj(P.j[d.j]) || suyosDe(P.j[d.j]).find(e => e.unidades.length) || sueltos().find(e => e.unidades.length))?.id || NV; P.sin[d.j] = []; P.cmd[d.j] = null; persistir(); return red(); }
  if (!S.mtj) return; const e = nvE(S.mtj.key); if (!e) return;
  if (d.g === 'mtS') { S.mtS = v; const l = $('#mt-l'); if (l) l.innerHTML = catMt(); return persistir(); }
  if (d.g === 'mtU') { const f = F.get(v), c = S.mtj.du && e.unidades.find(u => !u.con); if (!f) return; const ok = cambiaMt(x => { const k = libreK(x, f.id); x.unidades.push({ k, f: f.id, n: tamMt(f, x.faccion), pts: 0, fase: secF(f), nota: '', con: c ? c.k : '', mejora: null }); if (esPers(f) && propiaF(f, x.faccion) && (!x.sg || f.sg)) x.sg = k; }); if (ok && S.mtj.du) scrollTo(0, 0); return; }
  if (d.g === 'mtL') { const o = hechasDe(e.faccion, S.mtj.lim).find(x => x.k === v); if (!o) return; S.mtA = ''; cambiaMt(x => { Object.assign(x, structuredClone({ dest: o.e.dest, sg: o.e.sg, casa: false, unidades: o.e.unidades })); }); return scrollTo(0, 0); }
  if (d.g === 'mtA') { S.mtA = v; S.mtQ = ''; persistir(); return red(); }
  if (d.g === 'mtV') { S.mtA = ''; cambiaMt(x => { x.unidades = []; x.sg = ''; }); return scrollTo(0, 0); }
  if (d.g === 'mtG') { const nombre = `${e.faccion} ${mil(total(e))}`, x = { ...structuredClone(e), id: idE(nombre), nombre, uid: S.yo, jugador: soyYo().nombre, notas: [] }; return guardar('ejercitos', x).then(ok => ok && aviso('Guardada en Mis listas')); }
}
document.addEventListener('change', x => { if (x.target.id === 'mt-dest') return S.mtj && cambiaMt(e => { e.dest = x.target.value ? [x.target.value] : []; }); if (x.target.id !== 'mt-fac' || !S.mtj) return; S.mtA = ''; nvE(S.mtj.key); S.nv[S.mtj.key].fac = x.target.value; S.mtQ = S.mtS = ''; persistir(); red(); });
document.addEventListener('toggle', x => { if (x.target.id === 'mt-mas') S.mtO = x.target.open; }, true);
document.addEventListener('input', x => { if (x.target.id !== 'mt-q' || !S.mtj) return; S.mtQ = x.target.value; $('#mt-l').innerHTML = catMt(); });
