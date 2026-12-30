// ---- Entrenar contra la máquina: una guerra en el móvil (b.me) con b.ia, en la que el segundo jugador (MAQ) lo lleva la app.
// Juega con las mismas funciones y las mismas reglas que una persona: se pone en su sitio (S.yo), hace una sola cosa y lo deja todo como estaba.
// Se guarda solo en este móvil (fm-ia): no va al grupo ni avisa a nadie. IAA (1-base): 1, está actuando y no se pinta nada; 2, pinta para leer sus botones
const MAQ = '~La máquina'; let iaT = 0, iaG = null; const IA = { m: '', h: {}, d: {}, o: {}, n: 0, mal: [] };
const lasIA = () => { if (!iaG) try { iaG = JSON.parse(localStorage.getItem('fm-ia') || '{}') || {}; } catch { iaG = {}; } return iaG; };
const guardaIA = (b, id = b.id) => { const l = lasIA(); if (b.u) l[id] = JSON.parse(JSON.stringify(b)); else delete l[id]; for (const k of Object.keys(l).sort((x, y) => l[y].t - l[x].t).slice(5)) delete l[k]; try { localStorage.setItem('fm-ia', JSON.stringify(l)); } catch {} };
const todasB = () => ({ ...nube.batallas, ...Object.fromEntries(Object.entries(lasIA()).filter(([, b]) => b.j?.some(j => j.uid === S.yo))) });
const jIA = () => IA.j ?? S.bat.j.findIndex(j => j.uid === MAQ), tocaIA = () => { const b = S.bat; return !!b?.ia && !b.fin && enBat() && !S.gx && soyJ(b) >= 0 && esperaA(b).includes(jIA()); };

// ---- Prepararla
const facsIA = () => facsL().filter(f => hechasDe(f, +S.pre.tam).length);
// Los ejércitos de las últimas guerras del grupo, como listas: '#guerra|jugador'. Cada uno sale una vez, con su última guerra
function jugadosIA() {
  const v = new Set(), r = []; for (const b of [...batsDe(false), ...batsDe(true)].filter(b => !b.ia && !b.du).sort((x, y) => y.t - x.t)) b.j.forEach((J, j) => {
    const us = b.u.length ? b.u.filter(u => u.j === j) : J.un; if (!us.length || us.some(u => !F.get(u.f))) return; const id = J.nom + J.fac + us.map(u => u.f + u.n).sort(); if (v.has(id)) return; v.add(id); r.push({ id: `#${b.id}|${j}`, nom: J.nom, e: listaU(b, j), t: b.ini || b.t, yo: J.uid === S.yo });
  }); return r.slice(0, 12);
}
function listaU(b, j) {
  const J = b.j[j], ix = b.u.length ? b.u.map((u, i) => i).filter(i => b.u[i].j === j) : J.un.map((_, i) => i), us = b.u.length ? b.u : J.un, e = { id: NV, nombre: '', uid: '', jugador: '', faccion: J.fac, tam: b.tam, casa: J.casa, dest: [...J.dest], notas: [], sg: '', unidades: [] };
  const ks = {}; for (const i of ix) { const u = us[i], m = u.mej && mejsDe(e).find(x => x.n === u.mej); e.unidades.push({ k: ks[i] = libreK(e, u.k || u.f), f: u.f, n: u.n, pts: 0, fase: secF(F.get(u.f), J.fac), nota: '', con: '', mejora: u.mej ? { n: u.mej, p: m?.p || 0 } : null, arm: structuredClone(u.arm), ops: structuredClone(u.ops) }); if (u.sg) e.sg = ks[i]; }
  ix.forEach((i, n) => { if (ks[us[i].con]) e.unidades[n].con = ks[us[i].con]; }); return e;
}
const elegidaIA = v => v[0] === '#' ? (([id, j]) => { const b = todasB()[id]; return b?.u ? listaU(limpiaB({ ...b, id }), +j) : null; })(v.slice(1).split('|')) : v && v[0] !== '@' ? E.get(v) || null : null;
function rivalG(cab, G) {
  const v = G.riv || '', lim = +S.pre.tam, fac = !v || v[0] === '@', op = (id, n, e, mas = '') => { const t = total(e); return opB('iaR', id, esc(n), `${esc(e.faccion)} · ${mil(t)} puntos${mas}`, `aria-pressed="${v === id}"`); };
  const ls = [...E.values()].filter(e => e.unidades.length).sort((a, b) => Math.abs(total(a) - lim) - Math.abs(total(b) - lim)), mia = e => dueno(e)?.id === S.yo, su = e => dueno(e)?.nombre || e.jugador || '', otros = ls.filter(e => !mia(e) && su(e)), mias = ls.filter(mia), ej = ls.filter(e => !mia(e) && !su(e)), ju = jugadosIA();
  const caja = (t, l, f) => l.length ? `<details class="ed" ${l.some(x => x.id === v) ? 'open' : ''}><summary>${t} (${l.length})</summary><div class="ops">${l.map(f).join('')}</div></details>` : '';
  return `${cab}<h3>Dificultad</h3><div class="ops tres">${NIVIA.map(([n], k) => opB('iaD', k + 1, n, '', `aria-pressed="${(G.niv || 2) === k + 1}"`)).join('')}</div><p class="nota">${NIVIA[(G.niv || 2) - 1][1]} Tira los mismos dados que tú y lleva tus mismos puntos: si su lista tiene más o menos, se ajusta sola.</p><h3 style="margin-top:20px">Un ejército de los vuestros</h3>${caja('De las últimas partidas', ju, x => op(x.id, x.yo ? 'El tuyo' : x.nom, x.e, `, ${fecha(x.t)}`))}${caja('Listas de tus colegas', otros, e => op(e.id, `${su(e)}: ${e.nombre}`, e))}${caja('Tus listas', mias, e => op(e.id, e.nombre, e))}${caja('Listas de ejemplo', ej, e => op(e.id, e.nombre, e))}${ls.length || ju.length ? '' : '<p class="nota">Todavía no hay ninguno.</p>'}
  <h3 style="margin-top:20px">O uno de la app</h3><div class="ops">${opB('iaR', '', 'Al azar', 'Una facción cualquiera', `aria-pressed="${!v}"`)}</div>${fac ? `<div class="ops dos">${[['e', ESTL.e], ['r', ['Aleatorio', 'Unidades al azar']], ['t', ESTL.t], ['d', ESTL.d]].map(([k, [n, t]]) => opB('iaE', k, n, t, `aria-pressed="${(G.est || 'e') === k}"`)).join('')}</div>` : ''}${elFac('ia-fac', facsIA(), v[0] === '@' ? v.slice(1) : '')}`;
}
// Cerrar un entrenamiento: con dos toques, porque se borra. Lo pedido se recuerda unos segundos, que la máquina repinta mientras juega
const pideX = id => S.iaX?.[0] === id && Date.now() - S.iaX[1] < 6000, cierraIA = (id = S.bat?.ia ? S.bat.id : '') => id ? `<button class="enlb iax" data-g="iaX" data-v="${esc(id)}">${pideX(id) ? 'Pulsa otra vez: se cierra y se borra' : 'Cerrar este entrenamiento'}</button>` : '';
function cierraX(id) {
  if (!pideX(id)) { S.iaX = [id, Date.now()]; return red(); } S.iaX = null; if (iaT) { clearTimeout(iaT); iaT = 0; }
  if (S.bid === id) { S.pend = false; limpia(); S.bat = null; S.bid = ''; S.sb = null; S.gx = ''; S.gu = null; S.tir = null; } guardaIA({}, id); persistir(); dondeYo(); ir(); scrollTo(0, 0);
}
document.addEventListener('change', e => { if (e.target.id === 'ia-fac' && S.gp?.ia) { S.gp.riv = e.target.value ? '@' + e.target.value : ''; persistir(); red(); } });
function pulsaIA(d, ve) {
  if (d.g === 'iaN') { pulsaG({ g: 'nueva' }); Object.assign(S.gp, { ia: 1, me: 1, t: 0, m: 'azar', dd: 1, p: 'tam', riv: '', est: 'e', niv: S.iaN || 2 }); S.pre.j = [S.yo, MAQ]; S.pre.sin = [[], []]; S.pre.cmd = [null, null]; return ve(); }
  if (d.g === 'iaX') return cierraX(d.v); if (d.g === 'iaD') { if (S.gp?.ia) S.gp.niv = S.iaN = +d.v; return ve(); } if (d.g === 'iaE') { if (S.gp?.ia) S.gp.est = d.v; return ve(); } if (d.g === 'iaR') { if (S.gp?.ia) S.gp.riv = d.v; return ve(); } if (d.g === 'iaV') { S.iaR = S.iaR ? 0 : 1; return ve(); }
}
// Dificultad: cada cuánto se despista (0,6, 0,25 o nunca); cambia lo bien que decide, nunca los dados ni los puntos. IA.j e IA.niv son para las pruebas, que la ponen a jugar contra sí misma
const NIVIA = [['Fácil', 'Se despista mucho y no gasta estratagemas.'], ['Normal', 'Va a por los objetivos, con algún despiste.'], ['Difícil', 'Juega lo mejor que sabe y usa estratagemas al atacar.']];
const nivIA = () => IA.niv?.[jIA()] ?? (S.bat.nia || 2), facil = () => nivIA() === 1, dificil = () => nivIA() === 3, despiste = () => RND() < [.6, .25, 0][nivIA() - 1], barajaIA = l => { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const k = Math.floor(RND() * (i + 1)); [r[i], r[k]] = [r[k], r[i]]; } return r; };
// Los mismos puntos que el rival: quita lo que sobra (nunca al Señor de la Guerra) y rellena con unidades de su facción que quepan
function igualaIA(e0, lim) {
  let e = structuredClone(e0); e.id = NV; const nv = e.unidades.filter(u => esMV(F.get(u.f))).length, tv = nv > e.unidades.length / 2 ? 1 : .4, sin = q => ({ ...e, unidades: e.unidades.filter(x => x !== q) }), llena = x => { const y = structuredClone(x); return rellena(y, lim, revisar(y, lim).r.length, tv); };
  for (let v = 0; v < 60; v++) {
    const t = total(e), l = e.unidades.filter(u => u.k !== e.sg && !e.unidades.some(x => x.con === u.k)).map(u => [u, total(sin(u))]).sort((a, b) => b[1] - a[1]); let m = t <= lim ? llena(e) : null;
    // Si no queda clavado, prueba a quitar cada una y rellenar, y se queda con lo que más se acerca
    if (!m || lim - total(m) > 25) for (const [q, r] of l) if (r <= lim) { const x = llena(sin(q)); if (!m || total(x) > total(m)) m = x; }
    if (m) return m; if (!l.length || e.unidades.length < 2) break; e = sin(l.at(-1)[0]);
  } return e;
}
// Un ejército al azar y legal: personajes sueltos o con su escuadra, y como mucho dos de cada cinco unidades de vehículos si la facción tiene otra cosa
function azarIA(fac, lim) {
  const b = hechasDe(fac, lim); if (!b.length) return null; const e = { ...structuredClone(b[Math.floor(RND() * b.length)].e), nombre: 'Al azar', sg: '', unidades: [] }, C = ordenF().filter(f => lista(f) && propiaF(f, fac) && !f.legends && !tieneC(f, 'FORTIFICATION') && tarifa(f, fac).pts?.length), veh = f => esMV(f), raro = C.filter(f => !veh(f)).length < 6;
  const pon = f => { const u = { k: libreK(e, f.id), f: f.id, n: tamMt(f, fac), pts: 0, fase: secF(f, fac), nota: '', con: '', mejora: null }, l = [...e.unidades, u], x = { ...e, sg: e.sg || (esPers(f) ? u.k : ''), unidades: l }; if (total(x) > lim || e.unidades.filter(q => q.f === f.id).length >= topeDe(f, e, tamDe(lim).rep) || x.sg && revisar(x, lim).r.length) return false; Object.assign(e, { sg: x.sg, unidades: l }); return true; };
  for (const f of barajaIA(C.filter(esPers))) if (pon(f)) break; if (!e.sg) return null; const pers = 1 + Math.floor(lim / 800);
  for (let v = 0; v < 4; v++) for (const f of barajaIA(C)) { const U = e.unidades.map(u => F.get(u.f)); if (esPers(f) ? U.filter(esPers).length >= pers : !raro && veh(f) && U.filter(veh).length + 1 > (U.length + 1) * .4) continue; if (lim - total(e) < 40) break; pon(f); }
  for (const u of e.unidades) if (esPers(F.get(u.f)) && !u.con) for (const q of e.unidades) if (lideraA(F.get(u.f), fac).includes(q.f) && !e.unidades.some(x => x.con === q.k)) { u.con = q.k; if (!revisar(e, lim).r.length) break; u.con = ''; }
  return e.unidades.length > 1 ? e : null;
}
// Su ejército: el elegido o una lista hecha de la facción, equilibrada si no se pide otra cosa. Al azar no salen facciones que son casi todo vehículos, salvo que se pidan blindados
function ejIA(G) {
  const P = S.pre, al = l => l[Math.floor(RND() * l.length)], o = elegidaIA(G.riv || ''); P.sin[1] = []; P.cmd[1] = null; delete P.fi?.[1]; delete P.fd?.[1]; let e = o;
  if (!e) { const fs = facsIA(), hace = f => { const l = hechasDe(f, +P.tam); return G.est === 'r' && azarIA(f, +P.tam) || (l.find(x => x.k === (G.est || 'e')) || l[0]).e; }, blin = f => { const u = hace(f).unidades; return u.filter(x => esMV(F.get(x.f))).length > u.length / 2; };
    const f = fs.includes(G.riv?.slice(1)) ? G.riv.slice(1) : al(fs.filter(x => x !== ejP(0)?.faccion && (G.est === 'd' || !blin(x)))) || al(fs); e = hace(f); }
  e = igualaIA(e, total(ejP(0) || e) || +P.tam); P.e[1] = NV; (S.nv ||= {})[MAQ] = { fac: e.faccion, L: { [e.faccion]: { ...structuredClone(e), id: NV } } };
}

// ---- El turno: una cosa cada vez, con una pausa para que se vea
function sigueIA(ms) { if (IAA || iaT || !tocaIA()) return; iaT = setTimeout(pasoIA, ms ?? (S.iaR ? 60 : [700, 650, 750, 900, 900][S.bat.fase])); }
const ESIA = ['yo', 'gu', 'gt', 'gx', 'cbp', 'atU', 'deU', 'modo', 'ctx', 'man', 'on', 'nu', 'nAt', 'pac', 'sb', 'atJ', 'visto', 'vl', 'vt', 'solo', 'ax', 'pm', 'ds', 'mres', 'ant', 'mx', 'lb', 'dfase', 'cbm', 'fo', 'mj', 'gc'];
function pasoIA() {
  iaT = 0; if (!tocaIA()) return; if (MES.arr || MES.pt.size || $('#fm')) return sigueIA(500);
  const g = {}, b = S.bat, m0 = marca(), y = scrollY; for (const k of ESIA) g[k] = S[k]; let cerca = null;
  try { IAA = 1; Object.assign(S, { yo: b.j[jIA()].uid, gu: null, gx: '', cbp: 0, nAt: {}, ctx: {}, man: {}, on: {}, pac: '', ant: null, mres: null, ax: '', pm: null, ds: [], mx: null, solo: false, visto: '', atJ: jIA() }); S.tir = b.tir && !b.tir.fin || b.cs ? b.tir : null; if (IA.m !== b.id + m0) Object.assign(IA, { m: b.id + m0, h: {}, d: {}, o: {}, n: 0 }); cerca = haceIA(); }
  catch (e) { IA.mal.push(String(e.stack || e).slice(0, 400)); try { sinSalida(); } catch (x) { IA.mal.push(String(x.stack || x).slice(0, 400)); } }
  finally {
    const c = S.bat; Object.assign(S, g); IAA = 0; S.tir = c?.tir && (!c.tir.fin || c.tir.id !== S.visto) ? c.tir : null;
    if (c && (c !== b || marca() !== m0)) Object.assign(S, { gu: null, cbp: 0, sb: null, nAt: {}, ctx: {}, man: {}, on: {}, pac: '', mres: null, dfase: null, atJ: c.turno }); subirBat(1);
  }
  if (aqui() !== 'batalla') return; red(); if (cerca != null && MES.z > 1 && S.bat && !S.bat.fin && enMesa(cerca)) miraM(cerca, MES.z); if (!tocaIA()) scrollTo(0, 0); else scrollTo(0, y);
}
// Algo no ha salido como esperaba: que la partida no se quede parada
function sinSalida() { const T = S.bat.tir; if (T && !T.fin) { S.tir = T; pintado = clave(T); if (T.pre === 'cola') { encola(); return subirBat(); } if (T.pre === 'est') { T.pre = ''; avanza(); return pon(); } restoT(); return pon(); } if (S.bat.cs) return sigC(); if (quienM(S.bat) >= 0) return pulsaG({ g: 'qFin' }); pulsaG({ g: 'fase' }); }
// Pinta su pantalla, busca el botón y lo toca, como haría una persona
function tocaBot(...qs) { IAA = 2; try { S.tir = S.bat.tir && !S.bat.tir.fin ? S.bat.tir : null; guerra(); } finally { IAA = 1; } for (const q of qs) { const l = [...main.querySelectorAll(q)].filter(x => !x.disabled); if (l.length) { const x = l[Math.floor(RND() * l.length)]; if (q.startsWith('[data-ch]') && !x.dataset.r) continue; x.click(); return true; } } return false; }
function haceIA() {
  const b = S.bat, j = jIA(); if (++IA.n > 260) { IA.n = 0; return void sinSalida(); }
  if (desplM()) return void despIA(j); if (petA(b)) return void pulsaPe({ g: 'peS' });
  const T = b.tir; if (T && !T.fin) return void tiraIA(T); if (b.cs) { S.tir = null; sigC(); return void subirBat(); }
  rescataM(); fotoT(); okG(); if (quienM(b) >= 0) return void cierreIA(j);
  return [mandoIA, mueveIA, disparaIA, cargaIA, combateIA][b.fase](j);
}
const pasaIA = () => void pulsaG({ g: 'fase' });

// ---- Tirar lo suyo. Al defenderse usa lo que sale gratis y, si el golpe es fuerte, una estratagema
function tiraIA(T) {
  S.tir = T; for (let v = 0; v < 40 && S.tir && !S.tir.fin && dueT(S.tir) === jIA(); v++) {
    const t = S.tir; pintado = clave(t); if (t.pre === 'cola') { encola(); return subirBat(); }
    if (t.pre === 'est') { let q = facil() ? 0 : 1; for (const x of estD(t)) if (!x.si && (!x.pm || q && x.pm <= S.bat.j[jIA()].pm && t.es.reduce((s, e) => s + e.her + e.mort, 0) >= 4)) { ponEstD(t, x.id); if (x.pm) q = 0; } t.pre = ''; avanza(); pon(); continue; }
    restoT(); pon();
  }
}

// ---- Desplegar: la infantería que cabe sube a los transportes, primero la que pelea de cerca
function despIA(j) {
  conPre(() => { const b = S.bat, inf = todasDe(j).filter(i => b.u[i].tr < 0 && !esTr(i)).sort((x, y) => alcM(x) - alcM(y)), T = todasDe(j).filter(t => esTr(t) && enMesa(t)); for (const t of T) for (const i of inf) if (b.u[i].tr < 0 && !pasajeros(t).length && !noSube(i, t)) { for (const z of escuadra(b.u, i)) Object.assign(b.u[z], { tr: t, res: 0, p: '' }); break; } });
  pulsaG({ g: 'mDes', v: j });
}

// ---- Fase de mando
function mandoIA(j) {
  const b = S.bat, g = okG(), m = b.j[j].mi, he = v => pulsaG({ g: 'hecho', v }); if (!g.l.includes('ini')) return void he('ini');
  if (b.mis && m && m.p >= 0) {
    if (m.pe) return void pulsaG({ g: 'qPe' }); if (b.ronda === 1 && !g.l.includes('mis')) return void he('mis');
    const x = mapB(b); if (x && m.p === 14 && b.ronda === 1 && !g.l.includes('loc')) { for (const z of sitiosL(b, j)) if (m.op.length < 5 && !m.op.includes(z)) m.op.push(z); return void he('loc'); }
    if (x && m.p === 7 && !g.l.includes('con')) { m.co = [...condenaL(j)].sort((p, q) => vidaIA(p) - vidaIA(q)).slice(0, condenaN(j) ? 3 : 1); return void he('con'); }
    if (!m.f && m.rob !== turnoDe() && (m.z.length || m.s.length)) return void pulsaG({ g: 'qSa' });
    if (!g.l.includes('sec') && m.s.length) { const no = !m.f && !IA.h.ca && m.s.find(i => gratisM(j, i)); if (no != null && no !== false) { IA.h.ca = 1; return void pulsaG({ g: 'qCa', v: no }); } if (x && m.s.includes(5) && m.ba < 0) { const l = suyasG(j).sort((p, q) => vidaIA(q) - vidaIA(p)); if (l.length) m.ba = l[0]; } return void he('sec'); }
  }
  // La regla del ejército: una doctrina cualquiera de las que le quedan, y el ¡Waaagh! cuando ya está cerca
  if (reglaHTML(j) && !g.l.includes('regla')) { if (!IA.h.re) { IA.h.re = 1; if (!enMarcha(b.j[j].doc) && b.ronda < 5 && tocaBot('[data-dc]')) return; const cer = Math.min(99, ...suyasG(j).map(i => minM(modsM(i), enemM(j)))); if (cer < 16 && !b.j[j].waaU && tocaBot('#waa')) return; } return void he('regla'); }
  if (suyasG(j).some(i => (b.u[i].acob || merma(b.u, i).mitad) && b.u[i].chq !== marca())) { if (tocaBot('[data-ch][data-r="t"]')) return; }
  if (b.mis && b.obj !== marca() && cuentaM(j, 'm', null).length) return void pulsaG({ g: 'qMa' });
  if (!b.mis && b.ronda > 1 && b.obj !== marca() && tocaBot('.cbn [data-ob]', '[data-ob]')) return; pasaIA();
}
function cierreIA(j) { const b = S.bat, m = b.j[j].mi; if (j === b.turno && m && !m.f && m.s.length > 1 && !ultT(b)) { const x = sumaM(j, cuentaM(j, 't', null)), l = m.s.filter(i => !(x.cx[i] > 0)); if (l.length > 1) S.ds = [l[Math.floor(RND() * l.length)]]; } pulsaG({ g: 'qFin' }); }

// ---- Cuánto vale cada cosa, en puntos de ejército
const vidaIA = i => escuadra(S.bat.u, i).reduce((s, k) => s + heridasU(S.bat.u[k]), 0), totIA = i => escuadra(S.bat.u, i).reduce((s, k) => s + heridasT(S.bat.u[k]), 0);
const ptsIA = i => escuadra(S.bat.u, i).reduce((s, k) => { const u = S.bat.u[k], f = F.get(u.f); return s + (precioF(f, u.n, S.bat.j[u.j].fac) || precioF(f, u.n, f.faccion) || 20 * heridasT(u) / 3); }, 0);
const ocIA = i => S.bat.u[i].acob ? 0 : escuadra(S.bat.u, i).reduce((s, k) => s + vivas(S.bat.u[k]) * (parseInt(F.get(S.bat.u[k].f).modelos?.[0]?.OC) || 0), 0);
// Lo que se espera de un ataque. Con mesa, contando distancia, cobertura y quién llega; sin ella, lo que haría de cerca
function esperaIA(i, k, modo, mesa, N = 60) {
  const q = [i, k, modo, mesa ? 1 : 0, vidaIA(i), vidaIA(k), mesa ? S.bat.u[i].dis || '' : ''].join(); if (!mesa && IA.d[q] != null) return IA.d[q];
  S.atJ = S.bat.u[i].j; ponU(0, i); ponU(1, k); S.modo = modo; if (mesa) ctxM(i, k); else S.ctx = {}; let v = 0; const P = plan(escena()); if (P.ps.length) { const r = Motor.simular(P.ps, P.bl, N); v = Math.min(1, r.dano / Math.max(1, vidaIA(k))) * ptsIA(k) * vidaIA(k) / Math.max(1, totIA(k)) + r.destruye * (25 + (modsM(k).some(m => objsM(S.bat).some(o => enO(o, m))) ? 25 : 0)); } return IA.d[q] = v;
}
const tipoIA = (i, t) => tiene(S.bat.u, i, t), rivIA = j => rivales(j).flatMap(suyasG);
const mejorIA = (i, t, E) => tipoIA(i, t) ? Math.max(0, ...E.map(k => esperaIA(i, k, t))) : 0;

// ---- Movimiento: prueba sitios a su alcance y se queda con el que más le conviene
const conPos = (i, ms, fn) => { const us = S.bat.u, ids = escuadra(us, i), v = ids.map(k => us[k].p); guardaM(us, ms); try { return fn(); } finally { ids.forEach((k, z) => { us[k].p = v[z]; }); } };
function notaIA(i, ms, E, x) {
  const b = S.bat, j = b.u[i].j; let v = 0; const ob = x.O.map((o, z) => { const en = ms.some(m => enO(o, m)), d = Math.max(0, Math.min(...ms.map(m => Math.hypot(m.x - o[0], m.y - o[1]))) - 3), w = (x.casa[z] ? 45 : 75) * x.w * (x.otros[z] ? .15 : 1) * (x.ct[z] === j || x.ct[z] < 0 ? 1 : 1.15); return en ? w * Math.min(1, x.oc / 6 + .25) : Math.max(0, w * .5 - d * 1.7 * x.w) * Math.min(1, x.oc / 6 + .1); }); v += Math.max(0, ...ob);
  const D = E.map(k => [k, minM(ms, x.M[k])]); if (x.c > 0 && !x.sale) v += Math.max(0, ...D.map(([k, d]) => { const c = esperaIA(i, k, 'c'); return d <= 12 && !x.av ? c * p2d6(Math.max(3, Math.ceil(d - 2))) : c * .45 - (d - 12) * 1.1; })) * (x.c > x.d ? 1 : .35);
  if (x.d > 0) { const l = D.filter(([, d]) => d <= x.al), t = Math.max(0, ...l.map(([k]) => esperaIA(i, k, 'd'))); v += t * .5; if (!l.length) v -= Math.min(...D.map(q => q[1] - x.al), 40) * .8; } if (x.d > x.c) { const c = Math.min(99, ...D.map(q => q[1])); if (c < 9) v -= (9 - c) * 2.5; }
  return v;
}
function mejorSitio(i, li) {
  const b = S.bat, j = b.u[i].j, E = rivIA(j), O = objsM(b), ct = ctrlM(), ms0 = modsM(i), us = b.u, z = zonaM(b, j), T = terrB(), [W, H] = tamM(b), nuestros = suyasG(j).filter(k => k !== i);
  const x = { w: dificil() ? 2 : 1, O, ct, M: Object.fromEntries(E.map(k => [k, modsM(k)])), oc: ocIA(i), al: alcM(i), av: chocaA(i), sale: retG(i), c: mejorIA(i, 'c', E), d: mejorIA(i, 'd', E), casa: O.map(o => enZona(z, { x: o[0], y: o[1], r: 0 }, 0)), otros: O.map((o, q) => nuestros.some(k => (IA.h['m' + k] || !Mde(us[k])) && modsM(k).some(m => enO(o, m)) && ocIA(k) > 0) || Object.entries(IA.o).some(([k, v]) => +k !== i && v === q)) };
  if (retG(i)) x.d = 0; if (chocaA(i)) x.d *= .3; const vis = E.map(k => [k, x.d > 0 ? esperaIA(i, k, 'd') : 0]).sort((p, q) => q[1] - p[1]).filter(q => q[1] > 1).slice(0, 5); let cand = []; const cx = ms0.reduce((s, m) => s + m.x, 0) / ms0.length, cy = ms0.reduce((s, m) => s + m.y, 0) / ms0.length;
  if (li.llega) { for (let y = 2; y < H; y += 3) for (let X = 2; X < W; X += 3) cand.push(formaM(ms0, X, y, 0)); cand.push(ms0); }
  else {
    const v = [[0, 0]], L = li.L - .06, mas = (dx, dy, l) => { const d = Math.hypot(dx, dy); if (d > .3) v.push([dx / d * Math.min(l, d), dy / d * Math.min(l, d)]); }; for (let a = 0; a < 20; a++) for (const f of [1, .66, .33]) v.push([L * f * Math.cos(a * Math.PI / 10), L * f * Math.sin(a * Math.PI / 10)]);
    for (const o of O) for (const [a, c] of [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]]) mas(o[0] + a - cx, o[1] + c - cy, L); for (const k of E) { const m = x.M[k][0], d = Math.hypot(m.x - cx, m.y - cy) || 1; for (const r of [3.2, 6, x.al * .9]) mas((m.x - cx) * (1 - (r + m.r) / d), (m.y - cy) * (1 - (r + m.r) / d), L); }
    cand = v.map(([a, c]) => ms0.map(m => ({ ...m, x: m.x + a, y: m.y + c }))); const vuela = escuadra(us, i).every(k => tieneC(F.get(us[k].f), 'FLY')), en = enemM(j);
    // Ni a través de los muros ni por encima de los enemigos
    cand = cand.filter(q => !q.some((m, n) => { const a = ms0[n]; if (cruzaMuro(m, [a.x, a.y])) return true; if (vuela) return false; const dx = m.x - a.x, dy = m.y - a.y, d2 = dx * dx + dy * dy; if (d2 < .01) return false; return en.some(e => { const t = Math.max(0, Math.min(1, ((e.x - a.x) * dx + (e.y - a.y) * dy) / d2)); return Math.hypot(a.x + dx * t - e.x, a.y + dy * t - e.y) < e.r + m.r; }); }));
    if (!coheM(ms0)) for (let y = -4; y <= 4; y += 2) for (let X = -4; X <= 4; X += 2) { const q = formaM(ms0, cx + X, cy + y, 0); if (q.every((m, n) => Math.hypot(m.x - ms0[n].x, m.y - ms0[n].y) <= L) && !q.some((m, n) => cruzaMuro(m, [ms0[n].x, ms0[n].y]))) cand.push(q); }
  }
  cand = cand.map(q => q.map(m => ({ ...m, x: Math.round(m.x * 10) / 10, y: Math.round(m.y * 10) / 10 }))); // la mesa guarda décimas
  const mal = coheM(ms0) ? 0 : 60; const falla = despiste(); let l = cand.map(q => [q, notaIA(i, q, E, x) - (coheM(q) ? 0 : mal)]).sort((p, q) => q[1] - p[1]), bue = []; for (const c of l) { if (c[0] === cand[0] && !li.llega || !noCabe(i, c[0], li)) bue.push(c); if (bue.length >= (falla ? 40 : 9)) break; } if (!bue.length) return null; if (falla) { const q = bue[Math.floor(RND() * bue.length)][0]; return { ms: q, v: 0, o: O.findIndex(o => q.some(m => enO(o, m))), x }; }
  // Entre los mejores, el que ve a alguien que merezca la pena y, si puede ser, a cubierto
  let mj = null; for (const [q, v0] of bue) { let v = v0; if (vis.length) conPos(i, q, () => { let t = 0; for (const [k, w] of vis) if (w > t && minM(q, x.M[k]) <= x.al && infoM(i, k).ve) t = w; v += t * .7; }); if (q.every(m => T.some(t => dentroT(t, m)))) v += 6; if (!mj || v > mj.v + .5) mj = { ms: q, v }; }
  const o = O.findIndex(o => mj.ms.some(m => enO(o, m))); return { ...mj, o, x };
}
function mueveIA(j) {
  const b = S.bat, us = b.u, t = turnoDe(), E = rivIA(j); if (!E.length) return pasaIA();
  if (b.ronda > 1) for (const k of todasDe(j)) if (!enMesa(k) && us[k].res && !IA.h['r' + k]) { IA.h['r' + k] = 1; S.gu = null; pulsaG({ g: 'mLle', v: k }); if (!enMesa(k)) continue; IA.h['m' + k] = 1; const q = mejorSitio(k, limM(k)); if (q) { dejaM(k, q.ms, limM(k).k); if (q.o >= 0) IA.o[k] = q.o; } return k; }
  // Bajan antes de que el transporte se mueva, cuando ya hay algo que hacer cerca
  for (const k of suyasG(j)) if (!IA.h['b' + k] && !IA.h['m' + k] && pasajeros(k).length) { const A = modsM(k), d = minM(A, E.flatMap(modsM)), o = Math.min(...objsM(b).filter(q => !enZona(zonaM(b, j), { x: q[0], y: q[1], r: 0 }, 0)).map(q => Math.hypot(q[0] - A[0].x, q[1] - A[0].y)), 99); if (d > 17 && o > 11 && b.ronda < 3) continue; IA.h['b' + k] = 1; for (const q of pasajeros(k)) { S.gu = k; pulsaG({ g: 'mBaj', v: q }); if (enMesa(q)) return q; } }
  const l = suyasG(j).filter(k => !IA.h['m' + k]).sort((p, q) => (ocIA(q) > 0) - (ocIA(p) > 0) || Mde(us[q]) - Mde(us[p])); if (!l.length) return pasaIA();
  const i = l[0]; IA.h['m' + i] = 1; S.gu = i; let li = limM(i); if (li.no && trabM(i) && !retG(i)) { const d = mejorIA(i, 'd', E), c = mejorIA(i, 'c', E); if (esMV(F.get(us[i].f)) || c * 1.6 >= d || ocIA(i) && modsM(i).some(m => objsM(b).some(o => enO(o, m)))) return mueveIA(j); pulsaG({ g: 'mRet' }); li = limM(i); }
  if (!li.L || escuadra(us, i).some(z => us[z].mi.startsWith(t + '.1|'))) return mueveIA(j); let q = mejorSitio(i, li); if (!q) return mueveIA(j);
  // Avanza si aún está lejos de todo: ni dispara a nadie desde ahí ni podría cargar
  if (!retG(i) && !chocaA(i) && li.M) { const d = minM(q.ms, E.flatMap(modsM)), tira = q.x.d > 1 && E.some(k => minM(q.ms, q.x.M[k]) <= q.x.al && conPos(i, q.ms, () => infoM(i, k).ve)); if (!tira && d > 12 && q.o < 0) { S.gu = i; pulsaG({ g: 'mAv', v: 0 }); q = mejorSitio(i, limM(i)) || q; } }
  if (q.o >= 0) IA.o[i] = q.o; if (q.ms.every((m, n) => { const a = modsM(i)[n]; return Math.hypot(m.x - a.x, m.y - a.y) < .1; })) return retG(i) || chocaA(i) ? i : mueveIA(j); dejaM(i, q.ms, limM(i).k); return i;
}

// ---- Disparo: primero las acciones de misión, con quien menos falta hace; luego cada unidad a quien más daño le haga
function disparaIA(j) {
  const b = S.bat, us = b.u, E = rivIA(j);
  if (b.mis && mapB(b) && !(despiste())) for (const [k, a] of listaAc(j)) { if (IA.h['a' + k]) continue; IA.h['a' + k] = 1; const s = sitiosA(j, k, a).map(q => [q, mejorIA(q[0], 'd', E.filter(e => minM(modsM(q[0]), modsM(e)) <= alcM(q[0]))) + (mejorIA(q[0], 'c', E.filter(e => minM(modsM(q[0]), modsM(e)) <= 8)))]).sort((p, q) => p[1] - q[1])[0]; if (!s || s[1] > 45) continue; const [i, z] = s[0]; let v = `${k}|${i}|${z}`; if (a.z === 'e') { const e = E.find(e => us[e].vg !== turnoDe() && (n => n.ve && n.d <= 18)(infoM(i, e))); if (e == null) continue; v = `${k}|${i}|-1|${e}`; } else if (a.m < 0) v += '|' + fichasA(j)[0]; haceA(j, v); subirBat(); return i; }
  for (const i of suyasG(j)) {
    if ((IA.h['d' + i] || 0) > 2 || !tipoIA(i, 'd') || yaAt(i) || retG(i) && !permisoU(i) || acU(i)) continue; IA.h['d' + i] = (IA.h['d' + i] || 0) + 1;
    const l = E.filter(k => !porD(i, k)).map(k => { const q = esperaIA(i, k, 'd', 1, 90), ya = Math.min(1, (IA.o['x' + k] || 0) / Math.max(1, ptsIA(k))); return [k, q * (1 - .85 * ya), q]; }).filter(q => q[1] > .4).sort((p, q) => q[1] - p[1]); if (!l.length) { IA.h['d' + i] = 9; continue; } if (despiste()) l.splice(0, l.length, l[Math.floor(RND() * l.length)]);
    if (atacaIA(i, l[0][0], 'd')) { IA.o['x' + l[0][0]] = (IA.o['x' + l[0][0]] || 0) + l[0][2]; return i; } IA.h['d' + i] = 9;
  }
  return pasaIA();
}
// Una estratagema al atacar, si la puede pagar y el golpe mejora de verdad. Se queda 1 PM para defenderse
function estrIA(i, k) {
  const pm = S.bat.j[jIA()].pm, va = () => { const P = plan(escena()); return P.ps.length ? Math.min(vidaIA(k), Motor.simular(P.ps, P.bl, 240).dano) : 0; }, l = [...new Map(plan(escena()).efs.filter(e => e.lado === 'at' && e.man && e.ok && !e.libre && e.x.pm && e.x.pm <= pm - (S.bat.fase === 2 ? 1 : 0)).map(e => [e.id, e])).values()].slice(0, 6); if (!l.length) return;
  const v0 = va(), pt = ptsIA(k) / Math.max(1, totIA(k)); let mj = null; for (const e of l) { const o = S.on; S.on = { ...o, [e.id]: true }; const g = (va() - v0) * pt / e.x.pm; if (g > 18 && (!mj || g > mj[1])) mj = [S.on, g]; S.on = o; } if (mj) S.on = mj[0];
}
function atacaIA(i, k, modo) { S.atJ = S.bat.u[i].j; S.tir = null; ponU(0, i); ponU(1, k); S.modo = modo; ctxM(i, k); if (!plan(escena()).ps.length) return false; if (dificil()) estrIA(i, k); S.cbp = 4; empezar(false); if (!S.tir) return false; tiraIA(S.tir); return true; }

// ---- Carga: si pegar compensa y es fácil llegar
function cargaIA(j) {
  const b = S.bat, us = b.u, E = rivIA(j), t = turnoDe(); let mj = null; if (despiste()) return pasaIA();
  for (const i of suyasG(j)) { if (us[i].cint === t || haCargado(i) || !Mde(us[i]) || !tipoIA(i, 'c') || trabM(i) || chocaA(i) || retG(i) || IA.h['c' + i]) continue; for (const k of E) { const d = minM(modsM(i), modsM(k)); if (d > 12) continue; const p = p2d6(Math.max(3, Math.ceil(d - 2))), c = esperaIA(i, k, 'c'), r = tipoIA(k, 'c') ? esperaIA(k, i, 'c') : 0, dis = mejorIA(i, 'd', [k]), v = p * (c - r * .45 - dis * .4 + (modsM(k).some(m => objsM(b).some(o => enO(o, m))) ? 12 : 0)); if (p > .2 && v > 6 && (!mj || v > mj[2])) mj = [i, k, v]; } }
  if (!mj) return pasaIA(); IA.h['c' + mj[0]] = 1; S.gu = mj[0]; S.gt = mj[1]; pulsaG({ g: 'mCg', v: 0 }); return mj[0];
}
// ---- Combate: primero quien ha cargado; se agrupa y pega a quien más daño le haga
function combateIA(j) {
  const b = S.bat, us = b.u, E = rivIA(j), l = suyasG(j).filter(i => us[i].hecho !== marca() && !yaAt(i) && tipoIA(i, 'c') && trabM(i) && !IA.h['p' + i]).sort((p, q) => haCargado(q) - haCargado(p) || ptsIA(q) - ptsIA(p));
  for (const i of l) { IA.h['p' + i] = 1; S.atU = i; pulsaG({ g: 'mAgr' }); const v = E.filter(k => trabCon(i, k)).map(k => [k, esperaIA(i, k, 'c', 1, 90)]).sort((p, q) => q[1] - p[1]); for (const [k] of v) if (atacaIA(i, k, 'c')) return i; }
  return pasaIA();
}
