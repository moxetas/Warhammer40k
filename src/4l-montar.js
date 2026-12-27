// ---- Montar el ejército (o la unidad de un combate online) en el momento, de cualquier facción y hasta los puntos que haya puesto quien crea la partida.
// Es un ejército como los de Mis listas pero guardado solo en este móvil (S.nv), uno por jugador y facción, así que valen las mismas fichas de unidad y los mismos avisos
const NV = '~nv', facsL = () => facsF().filter(x => ordenF().some(f => f.faccion === x && lista(f)));
function nvE(key) {
  const q = (S.nv ||= {})[key] ||= { fac: '', L: {} }; if (!q.fac) q.fac = [suEj(key)?.faccion, U.get(key)?.fac].find(x => x && facsL().includes(x)) || ''; if (!q.fac) return null;
  return q.L[q.fac] ||= { id: NV, nombre: 'Montado para esta partida', uid: S.yo, jugador: '', faccion: q.fac, tam: 2000, casa: false, dest: [], notas: [], sg: '', unidades: [] };
}
const montando = () => !!S.mt && !!$('#montado');
// Lo que se toca en las fichas de unidad llega aquí. Nada que se pase del límite entra
function cambiaMt(fn) {
  const a = nvE(S.mt.key); if (!a) return false; const x = structuredClone(a); if (fn(x) === false) return false; const t = total(x), L = S.mt.lim;
  if (L && t > L && t > total(a)) { aviso(`No cabe: serían ${mil(t)} puntos y el límite es ${mil(L)}`); red(); return false; }
  S.nv[S.mt.key].L[a.faccion] = x; persistir(); red(); return true;
}
// Las unidades que se pueden añadir, por apartados o buscando
const propiaF = (f, fac) => f.faccion === fac || !!f.vale?.includes(fac) || CAPITULOS.includes(fac) && f.faccion === MAR, secF = f => SECC.includes(f.sec) ? f.sec : SECC[2];
function catMt() {
  const { key, lim, du } = S.mt, e = nvE(key), fac = e.faccion, todas = ordenF().filter(f => lista(f) && cabe(f, fac)), pro = todas.filter(f => propiaF(f, fac)), ali = du ? [] : todas.filter(f => !propiaF(f, fac) && (e.casa || !revisar({ ...e, sg: '', unidades: [{ k: 'z', f: f.id, n: minis(f) }] }, lim).resto.length)), T = tamDe(lim || 2000), queda = lim ? lim - (du ? 0 : total(e)) : Infinity;
  const ss = [...SECC.filter(s => pro.some(f => secF(f) === s)), ...(ali.length ? ['Aliados'] : [])], s = ss.includes(S.mtS) ? S.mtS : ss[0], q = norm(S.mtQ || ''), l = q ? [...pro, ...ali].filter(f => busca(f, q)) : s === 'Aliados' ? ali : pro.filter(f => secF(f) === s);
  return `${q ? '' : `<div class="fila mtc" role="group" aria-label="Tipo de unidad">${ss.map(x => `<button data-g="mtS" data-v="${esc(x)}" aria-pressed="${x === s}" class="${x === s ? 'pri' : ''}">${esc(x)}</button>`).join('')}</div>`}<div class="unis">${l.sort((a, b) => a.nombre.localeCompare(b.nombre)).map(f => {
    const n = tarifa(f, fac).pts?.[0]?.[0] || minis(f), ya = e.unidades.filter(u => u.f === f.id).length, p = precioF(f, n, fac, ya + 1), max = topeDe(f, e, T.rep), no = p > queda ? 'No cabe' : !du && ya >= max ? `Máximo ${max}` : '';
    return `<button data-g="mtU" data-v="${esc(f.id)}" ${no ? 'disabled' : ''}>${miniF(f)}<span><b>${esc(f.nombre)}</b><small>${[p ? `${mil(p)} puntos` : 'Sin datos de puntos', n > 1 && `${n} miniaturas`, f.legends && 'Legends', !propiaF(f, fac) && f.faccion, ya && !du && `llevas ${ya}`, no].filter(Boolean).map(esc).join(' · ')}</small></span></button>`; }).join('') || '<p class="nota">No la encuentro en esta facción. Prueba con otra palabra.</p>'}</div>`;
}
const buscaMt = () => `<label>Buscar unidad<input id="mt-q" value="${esc(S.mtQ || '')}" placeholder="Nombre de la unidad" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search"></label><div id="mt-l">${catMt()}</div>`;
const destMt = e => { const D = facDe(e.faccion)?.dest || []; return `${CAOS.includes(e.faccion) ? `<label class="ch"><input type="checkbox" data-ee="casa" ${e.casa ? 'checked' : ''}><span>Regla de la casa: Caos unido<small>Cualquier unidad del Caos, sin límites por familia y con un solo destacamento</small></span></label>` : ''}${D.length ? `<details class="ed" id="ajus" ${S.abJ ? 'open' : ''}><summary>Destacamento: ${esc(e.dest.join(' y ') || 'elige')}</summary>${D.map(d => `<label class="ch"><input type="checkbox" data-de="${esc(d.n)}" ${e.dest.includes(d.n) ? 'checked' : ''}><span>${esc(d.n)}, ${pdT(d)}<small>${esc(d.t.split('\n')[0])}</small></span></label>`).join('')}</details>` : '<p class="nota">De esta facción todavía no tengo destacamentos.</p>'}`; };
// El ejército entero, para una guerra
function montaE(key, lim) {
  S.mt = { key, lim }; const e = nvE(key); if (e) e.tam = lim; const t = e ? total(e) : 0, pr = e ? precios(e) : [];
  return `<div id="montado"><label>Facción<select id="mt-fac"><option value="">Elige</option>${porFam(facsL(), x => `<option ${x === e?.faccion ? 'selected' : ''}>${esc(x)}</option>`)}</select></label>${!e ? '' : `${destMt(e)}
  <section class="fase"><h3><span>Tu ejército</span><span>${mil(t)}<small> de ${mil(lim)}</small></span></h3>${barra(t, lim, t > lim)}${e.unidades.map((u, i) => unidadHTML(e, u, pr[i])).join('') || '<p class="nota">Toca las unidades de abajo para añadirlas.</p>'}${e.unidades.length ? avisos(e, lim) + '<div class="fila"><button data-g="mtG">Guardarla en Mis listas</button><button data-g="mtV">Vaciar</button></div>' : ''}</section>
  <h3 style="margin-top:18px">Añadir unidades</h3>${buscaMt()}`}</div>`;
}
const pieMt = e => { const L = S.mt.lim, t = e ? total(e) : 0; return `<p class="mtp"><b>${mil(t)}</b> de ${mil(L)} puntos · ${t > L ? `se pasa ${mil(t - L)}` : `quedan ${mil(L - t)}`}</p>`; };
// Una sola unidad, con quien la acompañe, para un combate online
const ptsD = (e, k) => { const p = precios(e); return e.unidades.reduce((s, u, i) => s + (u.k === k || u.con === k ? p[i] : 0), 0); };
const listaD = id => { if (id?.[0] !== '@') return E.get(id); const f = id.slice(1); if (!facsL().includes(f)) return null; const q = (S.nv ||= {})['du'] ||= { fac: '', L: {} }; q.fac = f; return nvE('du'); };
function montaD(j, lim) {
  S.mt = { key: 'du', lim, du: 1 }; const e = listaD(S.gd); if (!e) return ''; const c = e.unidades.find(u => !u.con); if (!c) return `<div id="montado" class="du">${buscaMt()}</div>`;
  const f = F.get(c.f), fac = e.faccion, pr = precios(e), l = e.unidades.filter(u => u.con === c.k), van = [c, ...l], t = ptsD(e, c.k), hay = g => l.some(u => g(F.get(u.f), fac).includes(c.f)), lid = ordenF().filter(x => lista(x) && cabe(x, fac) && !l.some(u => u.f === x.id) && (lideraA(x, fac).includes(c.f) && !hay(lideraA) || apoyaA(x, fac).includes(c.f) && !hay(apoyaA)));
  return `<div id="montado" class="du">${destMt(e)}<section class="fase"><h3><span>Tu unidad</span><span>${mil(t)}<small>${lim ? ` de ${mil(lim)}` : ' puntos'}</small></span></h3>${van.map(u => unidadHTML(e, u, pr[e.unidades.indexOf(u)])).join('')}</section>${lid.length ? `<details class="ed"><summary>Añadir a quien vaya con ella</summary><div class="unis">${lid.map(x => { const p = precioF(x, minis(x), fac); return `<button data-g="mtU" data-v="${esc(x.id)}" ${lim && t + p > lim ? 'disabled' : ''}>${miniF(x)}<span><b>${esc(x.nombre)}</b><small>${mil(p)} puntos${lim && t + p > lim ? ' · No cabe' : ''}</small></span></button>`; }).join('')}</div></details>` : ''}<div class="cbn"><button data-g="mtV">Elegir otra</button><button class="pri" data-g="dun" data-j="${j}" data-v="${esc(c.k)}" ${lim && t > lim ? 'disabled' : ''}>Con esta</button></div></div>`;
}
function pulsaMt(d) {
  const v = d.v, P = S.pre;
  if (d.g === 'mtM') { P.e[d.j] = +v ? NV : (suEj(P.j[d.j]) || suyosDe(P.j[d.j]).find(e => e.unidades.length) || sueltos().find(e => e.unidades.length))?.id || NV; P.sin[d.j] = []; P.cmd[d.j] = null; persistir(); return red(); }
  if (!S.mt) return; const e = nvE(S.mt.key); if (!e) return;
  if (d.g === 'mtS') { S.mtS = v; const l = $('#mt-l'); if (l) l.innerHTML = catMt(); return persistir(); }
  if (d.g === 'mtU') { const f = F.get(v), c = S.mt.du && e.unidades.find(u => !u.con); if (!f) return; const ok = cambiaMt(x => { const k = libreK(x, f.id); x.unidades.push({ k, f: f.id, n: tarifa(f, x.faccion).pts?.[0]?.[0] || minis(f), pts: 0, fase: secF(f), nota: '', con: c ? c.k : '', mejora: null }); if (esPers(f) && propiaF(f, x.faccion) && (!x.sg || f.sg)) x.sg = k; }); if (ok && S.mt.du) scrollTo(0, 0); return; }
  if (d.g === 'mtV') { cambiaMt(x => { x.unidades = []; x.sg = ''; }); return scrollTo(0, 0); }
  if (d.g === 'mtG') { const nombre = `${e.faccion} ${mil(total(e))}`, x = { ...structuredClone(e), id: idE(nombre), nombre, uid: S.yo, jugador: soyYo().nombre, notas: [] }; return guardar('ejercitos', x).then(ok => ok && aviso('Guardada en Mis listas')); }
}
document.addEventListener('change', x => { if (x.target.id !== 'mt-fac' || !S.mt) return; nvE(S.mt.key); S.nv[S.mt.key].fac = x.target.value; S.mtQ = S.mtS = ''; persistir(); red(); });
document.addEventListener('input', x => { if (x.target.id !== 'mt-q' || !S.mt) return; S.mtQ = x.target.value; $('#mt-l').innerHTML = catMt(); });
