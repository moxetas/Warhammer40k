// ---- Elegir unidades: en la tirada suelta (S.lib: 0 ataca, 1 defiende, el resto acompaña) y en la batalla
const minis = f => f?.pts?.[0]?.[0] || f?.def || 1;
const deFac = q => ordenF().filter(f => lista(f) && (f.faccion === q || f.vale?.includes(q)));
function opciones(ej, sel, todas, antes, solo) {
  const op = f => `<option value="${esc(f.id)}" ${f.id === sel ? 'selected' : ''}>${esc(f.nombre)}</option>`;
  if (ej[0] === '@') return deFac(ej.slice(1)).map(op).join('');
  if (ej && E.get(ej)) return [...new Set(E.get(ej).unidades.map(u => F.get(u.f)).filter(lista))].map(op).join('');
  const g = {}; for (const f of ordenF()) if ((todas || lista(f)) && !(solo && !cabe(f, antes))) (g[(f.faccion === MAR ? MAR + ', comunes' : f.faccion) + (f.legends && lista(f) ? ' (Legends)' : '')] ||= []).push(f);
  const fs = facsF(), pos = k => { const q = g[k][0].faccion; return (q === antes ? 0 : 100) + fs.indexOf(q) + (g[k][0].legends ? .5 : 0); };
  return Object.keys(g).sort((a, b) => pos(a) - pos(b)).map(k => `<optgroup label="${esc(k)}">${g[k].map(op).join('')}</optgroup>`).join('');
}
const opEj = sel => `<option value="">Todas las fichas</option>${[...jugadores().sort((a, b) => (b.id === S.yo) - (a.id === S.yo)).map(x => [x.id === S.yo ? 'Tus ejércitos' : 'Lista de ' + x.nom, veDe(x.id)]), ['Ejércitos de ejemplo', sueltos()]].filter(([, l]) => l.length).map(([t, l]) => `<optgroup label="${esc(t)}">${l.map(e => `<option value="${esc(e.id)}" ${e.id === sel ? 'selected' : ''}>${esc(e.nombre)}</option>`).join('')}</optgroup>`).join('')}${porFam(facsF().filter(x => ordenF().some(f => f.faccion === x && lista(f))), x => `<option value="@${esc(x)}" ${'@' + x === sel ? 'selected' : ''}>${esc(x === MAR ? MAR + ', comunes' : x)}</option>`)}`;
const deEj = (ej, id) => (E.get(ej)?.unidades || []).find(u => u.f === id);
const tiene = (us, i, t) => escuadra(us, i).some(k => cuenta(F.get(us[k].f), us[k], t).some(n => n));
const otroModo = (us, i) => { if (!tiene(us, i, S.modo)) { const t = S.modo === 'c' ? 'd' : 'c'; if (tiene(us, i, t)) S.modo = t; } };
// En la tirada suelta, al elegir quién ataca se propone lo que más daño hace. Si disparo y combate andan parejos, se queda el que estaba
function mejorModo() {
  const ej = [0, 1].map(i => ejDe(S.libE[i]) || { fac: F.get(S.lib[i]?.f)?.faccion, dest: [] }), otro = S.modo === 'c' ? 'd' : 'c', [x, y] = [S.modo, otro].map(modo => { const P = plan({ us: S.lib, at: 0, de: 1, modo, ctx: {}, man: {}, on: {}, pac: '', nAt: {}, ej, am: [[], []] }); return P.ps.length ? Motor.simular(P.ps, P.bl, 300).dano : 0; });
  if (y > 1.5 * x) S.modo = otro;
}
function elegirL(l, id) {
  const f = F.get(id); if (!lista(f)) return; const q = deEj(S.libE[l], id), n = q?.n || minis(f); S.lib[l] = nueva(l, id, n, { arm: q?.arm || null, ops: q?.ops || null, mej: q?.mejora?.n || '' });
  S.lib = S.lib.filter((u, i) => i < 2 || u.con !== l); if (q) for (const x of E.get(S.libE[l]).unidades) if (x.con === q.k && lista(F.get(x.f))) S.lib.push(nueva(l, x.f, x.n, { arm: x.arm, ops: x.ops || null, mej: x.mejora?.n || '', con: l }));
  limpia(); if (!l) mejorModo();
}
function asegurar() {
  for (const l of [0, 1]) if (S.libE[l] && S.libE[l][0] !== '@' && !E.get(S.libE[l])) S.libE[l] = '';
  if ([0, 1].some(i => !lista(F.get(S.lib[i]?.f)))) {
    // De partida, tu ejército contra el de tu rival
    S.lib = []; const q = ordenF().filter(lista).map(f => f.id); if (q.length < 2) return false;
    const l0 = [...E.values()], m0 = suyosDe(S.yo)[0] || l0[0], eA = m0?.id, eB = l0.find(e => e.faccion !== m0?.faccion)?.id;
    const [a, b] = [[eA, 'berserkeres-de-khorne'], [eB, 'infernus-squad']].map(([ej, u], l) => { S.libE[l] ||= ej || ''; const x = (E.get(S.libE[l])?.unidades || []).map(y => y.f).filter(i => lista(F.get(i))); if (!x.length) S.libE[l] = ''; const y = x.length ? x : q; return y.includes(u) ? u : y[l] || y[0]; });
    S.lib = [nueva(0, a, minis(F.get(a))), nueva(1, b, minis(F.get(b)))]; S.modo = 'c'; elegirL(1, b); elegirL(0, a);
  }
  S.lib = S.lib.filter((u, i) => i < 2 || lista(F.get(u.f))); return true;
}
function combate() {
  if (!asegurar()) return main.innerHTML = '<p class="nota">Todavía no hay fichas completas.</p>'; S.atU = 0; S.deU = 1;
  pantallas();
}

// ---- Batalla
const FASES = [
  { n: 'Mando', t: 'Los dos habéis ganado ya 1 punto de mando.' },
  { n: 'Movimiento', t: 'Moved cada unidad hasta su M. Avanzar suma 1D6, pero luego no puede cargar y solo dispara con armas de Asalto. Retroceder saca del combate, pero ese turno no dispara ni carga.', d: ['Tirar 1D6 para avanzar', 1, t => `Suma ${t}" al movimiento.`] },
  { n: 'Disparo', t: 'Elegid una unidad que vea a su objetivo, esté a su alcance y no esté trabada. Un monstruo o vehículo trabado puede disparar con −1 a impactar.' },
  { n: 'Carga', t: 'Elegid una unidad con un enemigo a 12" o menos que no haya avanzado ni retrocedido. Los 2D6 son lo que puede mover, y tiene que acabar trabada con todos los que ha elegido.' },
  { n: 'Combate', t: 'Agrupaos hasta 3". Primero combaten las que han cargado, alternando y empezando quien tiene el turno; después, el resto. Al acabar, consolidad hasta 3".' }
];
// Contra quién va cada uno, y a quién le toca elegir después al combatir
const esRival = (i, k, b = S.bat) => i !== k && b.j[i]?.bd !== b.j[k]?.bd, rivales = (i, b = S.bat) => b.j.map((_, k) => k).filter(k => esRival(i, k, b)), enPie = (b, j) => b.u.some(u => u.j === j && vivas(u));
const sigueJ = (i, b = S.bat) => { const o = b.ord, n = o.length; for (let k = 1; k < n; k++) { const x = o[(o.indexOf(i) + k) % n]; if (enPie(b, x)) return x; } return o[(o.indexOf(i) + 1) % n]; };
// Quién puede jugar: los del grupo y, si un ejército es de alguien que no ha entrado, también (su nombre va con ~ delante)
const miembros = () => [...U.values()], yo = () => U.get(S.yo), dueno = e => e.uid ? U.get(e.uid) : e.jugador ? miembros().find(u => norm(u.nombre) === norm(e.jugador) || u.id === slug(e.jugador)) : undefined;
const jugadores = () => { const l = miembros().map(u => ({ id: u.id, nom: u.nombre })), h = new Set(); for (const e of E.values()) if (e.jugador && !dueno(e) && !h.has(norm(e.jugador))) { h.add(norm(e.jugador)); l.push({ id: '~' + e.jugador, nom: e.jugador }); } return l; };
const nomJ = id => id?.[0] === '~' ? id.slice(1) : U.get(id)?.nombre || '', suyosDe = id => [...E.values()].filter(e => id?.[0] === '~' ? !dueno(e) && norm(e.jugador) === norm(id.slice(1)) : !!id && dueno(e)?.id === id), sueltos = () => [...E.values()].filter(e => !e.jugador && !dueno(e));
// La batalla se envía entera en cuanto se deja de tocar. Si otro móvil ha cambiado algo a la vez, se juntan los dos cambios
let subT = 0;
// Cuando solo queda un bando con miniaturas (en la mesa, en un transporte o en reserva), la partida se acaba sola: b.ani. Antes se terminan de salvar los ataques pendientes.
// Si se deshace el ataque vuelve a estar en marcha, y con «Seguir con esta» (b.sigue) no se vuelve a cerrar
const bandosV = b => new Set(b.j.filter((_, i) => enPie(b, i)).map(j => j.bd)), soloUno = b => !b.du && !b.fin && !b.sigue && b.u.length > 0 && !PREU && (!b.tir || b.tir.fin) && !b.cs && !b.cola?.length && bandosV(b).size < 2;
function miraFin(b) {
  if (b.du || !b.u.length || PREU) return; if (bandosV(b).size > 1) { b.sigue = 0; if (b.ani) { b.ani = 0; b.fin = false; } return; }
  if (soloUno(b)) { b.fin = true; b.ani = 1; anotaLog(`Se acaba la partida: ${b.j.filter((_, i) => !enPie(b, i)).map(j => j.nom).join(' y ')} sin miniaturas`); }
}
function subirBat(ia) { if (!S.bat) return; miraFin(S.bat); S.pend = true; if (!ia) vistoL(); persistir(); clearTimeout(subT); subT = setTimeout(enviar, 220); }
function enviar() {
  clearTimeout(subT); if (S.bat?.ia && !PREU) { if (S.pend) { S.pend = false; S.bat.t = Date.now(); guardaIA(S.bat); persistir(); } return; } if (PREU) { subT = setTimeout(enviar, 0); return; } if (!S.pend || !S.bat || !alm || !listo.batallas) return; S.pend = false; const id = S.bat.id, r = alm.fija('batallas/' + id, S.bat, S.bat.t); S.bat.t = r.t; if (r.mez) { tomaBat(r.v, r.t); repinta(); } persistir();
  r.p?.catch(e => { if (S.bat?.id === id) S.pend = true; if (!enviar.dicho) { enviar.dicho = 1; aviso(e?.code === 'invalid_argument' ? 'Tu cuenta solo puede mirar: lo que cambies se queda en tu pantalla' : 'No se ha podido enviar la batalla. En este dispositivo sigue guardada'); } });
}
function tomaBat(d, t) {
  const x = S.bat; S.bat = limpiaB({ ...d, id: S.bid, t: t ?? d.t }); const b = S.bat, T = b.tir;
  if (!x || x.id !== b.id || x.turno !== b.turno || x.ronda !== b.ronda || x.fase !== b.fase) { S.atJ = b.turno; S.sb = null; S.dfase = null; Object.assign(S, { nAt: {}, ctx: {}, man: {}, on: {}, pac: '', ant: null, mres: null }); }
  S.tir = T && (!T.fin || T.id !== S.visto) ? T : S.tir?.bat ? null : S.tir;
}
// Ha llegado algo de las batallas
function llegaBat() {
  const d = S.bid && nube.batallas[S.bid]; if (S.bid && d && !d.u) { S.bat = null; S.bid = ''; S.pend = false; if (S.tir?.bat) S.tir = null; return; }
  if (S.pend) return enviar(); if (d && (!S.bat || S.bat.id !== S.bid || d.t > S.bat.t)) tomaBat(d);
}
function entraBat(id) { enviar(); S.bid = id; S.bat = null; if (S.tir?.bat) S.tir = null; S.sb = null; const d = todasB()[id]; if (d?.u) tomaBat(d); if (location.hash === '#batalla') ir(); else location.hash = 'batalla'; dondeYo(); }
const batsDe = fin => Object.entries(todasB()).filter(([, b]) => b.u && !!b.fin === fin).map(([id, b]) => limpiaB({ ...b, id })).sort((a, b) => b.t - a.t);
const batalla = () => { if (S.bat && soloUno(S.bat) && soyJ(S.bat) >= 0) subirBat(); return batalla2(); }, batalla2 = () => !S.bat ? S.todo ? salaB() : salaG() : S.bat.fin && (S.todo || !S.bat.ani || !S.tir?.bat) ? final() : !S.bat.du && !S.bat.u.length ? guerra() : S.todo && !S.bat.du && !S.bat.me || miro() ? enJuego() : guerra();
const tarjetaB = b => { const t = b.j.map((j, i) => b.fin ? totalB(b, i) : j.pv), es = esperaA(b), pie = `<small>${es.length ? meToca(b) ? '<b class="tetoca">Te toca a ti</b>' : `Esperando a ${esc(nomsJ(b, es))}` : b.fin ? `Acabada${b.ini ? `, ${fecha(b.ini)}` : ''}` : `${b.du ? 'Combate' : `Ronda ${b.ronda}`}, turno de ${esc(b.j[b.turno].nom)}${b.du ? '' : `, ${FASES[b.fase].n.toLowerCase()}`}`}</small>`; return b.j.length > 2 ? `<button class="tb mas2" data-bt="${esc(b.id)}">${b.j.map((j, i) => `<span class="tbj">${ins(j)}<b>${esc(j.nom)}</b> <i>${t[i]}</i></span>`).join('')}${pie}</button>` : `<button class="tb" data-bt="${esc(b.id)}"><span class="tbj">${ins(b.j[0])}<b>${esc(b.j[0].nom)}</b></span><span class="tbp">${b.du ? '<i>vs</i>' : `${t[0]}<i>–</i>${t[1]}`}</span><span class="tbj">${ins(b.j[1])}<b>${esc(b.j[1].nom)}</b></span>${pie}</button>`; };
const fecha = t => new Date(t).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });
function salaB() {
  const l = batsDe(false), f = batsDe(true);
  main.innerHTML = `${l.length ? `<h2>Batallas en marcha</h2><div class="tbs">${l.map(tarjetaB).join('')}</div>` : ''}${prepararHTML()}${f.length ? `<details class="regla" style="margin-top:20px"><summary>Batallas acabadas: ${f.length}</summary><div class="tbs">${f.slice(0, 20).map(tarjetaB).join('')}</div></details>` : ''}`;
}

// Antes de empezar: cada uno elige perfil, ejército y qué unidades pone
const claveC = j => `${S.pre.j[j]}#${S.pre.e[j]}`, ejP = j => { const e = S.pre.e[j] === NV ? nvE(S.pre.j[j]) : (!S.todo || S.bat) && S.nv?.[claveC(j)] ? nvE(claveC(j)) : E.get(S.pre.e[j]); return e && { ...e, unidades: e.unidades.filter(u => !S.pre.sin[j]?.includes(u.k)).map((u, i, l) => u.con && !l.some(x => x.k === u.con) ? { ...u, con: '' } : u) }; };
const cmdP = j => { const e = ejP(j); return S.pre.cmd[j] ?? !!F.get(e?.unidades.find(u => u.k === e.sg)?.f)?.cmd; };
const opTam = t => (base.reglas.tamanos || []).map(x => `<option value="${x.p}" ${+t === x.p ? 'selected' : ''}>${mil(x.p)} puntos</option>`).join('');
function prepararHTML() {
  const P = S.pre, js = jugadores(); if (!js.some(x => x.id === P.j[0])) P.j[0] = S.yo || js[0]?.id || ''; if (P.j[1] === P.j[0] || !js.some(x => x.id === P.j[1])) P.j[1] = js.find(x => x.id !== P.j[0])?.id || '';
  return `<button class="enlb" data-g="todo">Que la app me guíe paso a paso</button><h2 ${batsDe(false).length ? 'style="margin-top:28px"' : ''}>Preparar una batalla</h2><div class="fila"><label class="crece">Tamaño<select id="ptam">${opTam(P.tam)}</select></label><label class="crece">Quién empieza<select id="pemp">${[['azar', 'Que lo tire la app'], ['0', nomJ(P.j[0]) || 'El primero'], ['1', nomJ(P.j[1]) || 'El segundo']].map(([v, n]) => `<option value="${v}" ${(P.emp ?? 'azar') === v ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label></div>
  <div class="duelo" style="margin-top:14px">${[0, 1].map(j => {
    const suyos = suyosDe(P.j[j]).sort((a, b) => (b === suEj(P.j[j])) - (a === suEj(P.j[j]))), libres = sueltos(), op = x => `<option value="${esc(x.id)}" ${x.id === P.e[j] ? 'selected' : ''}>${esc(x.nombre)}, ${mil(total(x))} puntos</option>`; if (![...suyos, ...libres].some(e => e.id === P.e[j])) { P.e[j] = suyos[0]?.id || ''; P.sin[j] = []; P.cmd[j] = null; } const t = E.get(P.e[j]), e = ejP(j), pr = t ? precios(t) : [], tot = e ? total(e) : 0;
    return `<section class="lado ${j ? 'def' : ''}"><h2>${ins(U.get(P.j[j]))}${esc(nomJ(P.j[j]) || 'Elige rival')}</h2><label>Jugador<select id="pj${j}">${js.map(x => `<option value="${esc(x.id)}" ${x.id === P.j[j] ? 'selected' : ''}>${esc(x.nom)}${x.id === S.yo ? ' (tú)' : ''}</option>`).join('') || '<option value="">Todavía no hay nadie más</option>'}</select></label><label style="margin-top:8px">Ejército<select id="pe${j}">${suyos.length ? `<optgroup label="Suyos">${suyos.map(op).join('')}</optgroup>` : '<option value="">Elige uno</option>'}${libres.length ? `<optgroup label="De ejemplo">${libres.map(op).join('')}</optgroup>` : ''}</select></label>
    ${t ? `<p><b class="gr">${mil(tot)}</b> de ${mil(P.tam)} puntos${tot <= P.tam ? `, quedan ${mil(P.tam - tot)}` : ''}</p>${avisos(e, +P.tam)}<details ${S.abP?.[j] ? 'open' : ''} id="pd${j}"><summary>Unidades que pones: ${e.unidades.length} de ${t.unidades.length}</summary>${t.unidades.map((u, i) => `<label class="ch"><input type="checkbox" data-pon="${j}.${esc(u.k)}" ${P.sin[j].includes(u.k) ? '' : 'checked'}><span>${esc(nomF(u.f))}${u.n > 1 ? ` × ${u.n}` : ''}<small>${mil(pr[i])} puntos${u.con ? `, con ${esc(nomF(t.unidades.find(x => x.k === u.con)?.f))}` : ''}${t.sg === u.k ? ', Señor de la Guerra' : ''}</small></span></label>`).join('')}</details>
    <label class="ch"><input type="checkbox" data-cmd="${j}" ${cmdP(j) ? 'checked' : ''}><span>Su Señor de la Guerra es Comandante estratégico<small>1 PM más al empezar cada ronda</small></span></label><a href="#ejercito-${esc(t.id)}">Cambiar el ejército</a>` : `<p class="nota">${suyos.length ? '' : `${esc(nomJ(P.j[j]) || 'Quien juegue')} todavía no tiene ejército. `}Elige uno de ejemplo o <a href="#ejercitos">crea el suyo</a>.</p>`}</section>`; }).join(medio)}</div>
  <div class="accion"><p>Los avisos no bloquean la partida: en casa mandáis vosotros.</p><button class="pri" id="empieza" ${ejP(0)?.unidades.length && ejP(1)?.unidades.length ? '' : 'disabled'}>Empezar la batalla</button></div>`;
}
function empieza() {
  if (!S.todo && S.gp) return empiezaM();
  const P = S.pre, G = S.todo ? null : S.gp, n = G ? G.n : 2, pri = G ? G.ord[0] : P.emp === '0' ? 0 : P.emp === '1' ? 1 : +(RND() < .5), ord = G ? G.ord : [pri, 1 - pri], is = [...Array(n).keys()], u = [], j = is.map(i => { const e = ejP(i); return { bd: G && n > 2 && G.modo === 'eq' ? G.bd[i] : i, nom: nomJ(P.j[i]) || ['Quien ataca', 'Quien defiende'][i], uid: U.has(P.j[i]) ? P.j[i] : '', ej: P.e[i], fac: e.faccion, dest: e.dest || [], casa: !!e.casa, cmd: cmdP(i), pv: 0, pm: 1 + (cmdP(i) ? 1 : 0) + (n > 2 && i === pri ? 1 : 0), est: [], vu: [], waa: 0, waaU: false, doc: null, docU: [], usos: [] }; });
  for (const i of is) { const l = ejP(i).unidades.filter(x => F.get(x.f)), d = u.length; for (const x of l) u.push(nueva(i, x.f, x.n, { k: x.k, arm: x.arm || null, ops: x.ops || null, mej: x.mejora?.n || '', con: x.con ? d + l.findIndex(y => y.k === x.con) : -1, sg: ejP(i).sg === x.k })); }
  u.forEach(x => { if (!u[x.con] || u[x.con].j !== x.j) x.con = -1; });
  enviar(); S.bid = Date.now().toString(36) + Math.floor(RND() * 1e6).toString(36); S.bat = { id: S.bid, ini: Date.now(), tir: null, j, tam: +P.tam, ronda: 1, turno: pri, pri, ord, gv: { m: '', l: [], cj: pri }, dd: G?.dd || 0, mis: G?.mis && misOK(G) ? 1 : 0, gi: G ? giroG(G) : 0, fase: 0, fin: false, obj: '', log: [], t: 0, u }; S.atJ = pri; S.sb = null; is.forEach(i => ponMi(S.bat, i)); armaMis(S.bat); S.bat = limpiaB(S.bat); S.apunto = S.bid; S.gp = null; S.cbp = 0; S.gx = ''; S.gu = null; limpia(); anotaLog(`Empieza ${j[pri].nom}`); subirBat(); enviar(); dondeYo(); ir(); scrollTo(0, 0);
}
const opU = (j, sel) => S.bat.u.map((u, i) => i).filter(i => S.bat.u[i].j === j && cabeza(S.bat.u, i)).map(i => { const u = S.bat.u[i], ok = lista(F.get(u.f)); return `<option value="${i}" ${i === sel ? 'selected' : ''} ${ok ? '' : 'disabled'}>${esc(nomEsc(S.bat.u, i))}, ${uno(queda(u), u.n === 1 ? 'herida' : 'en pie', u.n === 1 ? 'heridas' : 'en pie')}${!ok ? ' (falta la ficha)' : u.hecho === marca() ? ' (ya ha atacado)' : ''}</option>`; }).join('');
const turnoDe = () => `${S.bat.ronda}.${S.bat.turno}`, haCargado = i => S.bat.u[i]?.carg === turnoDe();
function ponU(l, i) { S[l ? 'deU' : 'atU'] = i; S.sb = [S.atU, S.deU]; limpia(); if (S.bat.fase === 2) S.modo = 'd'; else if (S.bat.fase === 4) S.modo = 'c'; else otroModo(S.bat.u, S.atU); if (haCargado(S.atU) && S.modo === 'c') S.ctx.carga = true;
  if (S.bat.fase === 2 && S.bat.u[S.atU] && chocaA(S.atU)) for (const k of escuadra(S.bat.u, S.atU)) F.get(S.bat.u[k].f)?.ataques.forEach((a, w) => { if (a.tipo === 'd' && !(a.kw || []).some(x => /^assault/i.test(x))) S.nAt[k + '.' + w] = 0; }); }
function cuadrar() {
  const b = S.bat; [S.atU, S.deU] = S.sb || [-1, -1]; const vale = (i, j) => (j < 0 ? !!b.u[i] && esRival(S.atJ, b.u[i].j) : b.u[i]?.j === j) && cabeza(b.u, i) && lista(F.get(b.u[i].f)), fin = S.tir?.fin && S.tir.bat;
  for (const [l, j] of [[0, S.atJ], [1, -1]]) {
    const v = l ? S.deU : S.atU; if (vale(v, j) || fin && (j < 0 ? b.u[v] : b.u[v]?.j === j)) continue; const q = b.u.map((u, i) => i).filter(i => vale(i, j)); if (!q.length) return false;
    const t = b.fase === 2 ? 'd' : b.fase === 4 ? 'c' : 0, nota = i => l ? 0 : (b.u[i].hecho === marca() ? 4 : 0) + (t && !tiene(b.u, i, t) ? 2 : 0) + (b.fase === 4 && !haCargado(i) ? 1 : 0); if (l) { S.deU = q[0]; S.sb = [S.atU, S.deU]; } else ponU(0, q.reduce((a, c) => nota(c) < nota(a) ? c : a));
  }
  S.sb = [S.atU, S.deU]; return true;
}
function mandoHTML() {
  const b = S.bat, q = b.u.map((u, i) => i).filter(i => b.u[i].j === b.turno && cabeza(b.u, i) && lista(F.get(b.u[i].f)) && (b.u[i].acob || merma(b.u, i).mitad)), p = q.filter(i => b.u[i].chq !== marca()), yo = b.j[b.turno].nom;
  return `${p.length ? `<p><b>Acobardamiento.</b> Estas unidades están a la mitad o menos: 2D6, y tienen que sumar su L o más. Si fallan no controlan objetivos ni reciben estratagemas.</p>${p.map(i => `<div class="arma"><div><b>${esc(nomEsc(b.u, i))}</b><small>Necesita ${ldDe(b.u, i)} o más: ${pct(p2d6(ldDe(b.u, i)))}</small></div><div class="fila"><button data-ch="${i}" data-r="t">Tirar</button><button data-ch="${i}" data-r="s">Pasa</button><button data-ch="${i}" data-r="n">Falla</button></div></div>`).join('')}` : `<p>${q.length ? 'Tiradas de acobardamiento hechas.' : `Ninguna unidad de ${esc(yo)} tiene que tirar por acobardamiento.`}</p>`}
  ${b.ronda > 1 ? b.obj === marca() ? '<p>Puntos de los objetivos apuntados.</p>' : `<p><b>Objetivos.</b> ¿Cuántos controla ${esc(yo)}? Son 5 puntos por cada uno, 15 como mucho.</p><div class="fila">${[0, 1, 2, 3].map(n => `<button data-ob="${n}">${n === 3 ? '3 o más' : n}</button>`).join('')}</div>` : '<p>Los objetivos empiezan a puntuar en la ronda 2.</p>'}`;
}
function cargaHTML() {
  const b = S.bat, q = b.u.map((u, i) => i).filter(i => b.u[i].j === b.turno && cabeza(b.u, i) && lista(F.get(b.u[i].f)) && !haCargado(i));
  return q.length ? `<div class="fila"><label class="crece">Quién carga<select id="cq">${q.map(i => `<option value="${i}" ${S.cq === i ? 'selected' : ''}>${esc(nomEsc(b.u, i))}</option>`).join('')}</select></label><button id="ctira" style="align-self:flex-end">Tirar 2D6</button><button id="cllega" style="align-self:flex-end">Ha llegado</button></div>` : '';
}
const filaB = i => {
  const b = S.bat, u = b.u[i], f = F.get(u.f), ld = u.con >= 0, h = u.n > 1 && u.g.find(g => g.h)?.h, nota = [u.sg && 'Señor de la Guerra', u.mej && `mejora ${u.mej}`, u.n === 1 ? `de ${uno(Hde(u), 'herida', 'heridas')}` : `de ${u.n}`, ld && vivas(b.u[u.con]) && `con ${nomF(b.u[u.con].f)}`, h && `una con ${h} H`, haCargado(i) && 'ha cargado', u.hecho === marca() && 'ya ha atacado'].filter(Boolean).join(', ');
  return `<div class="arma ${vivas(u) ? '' : 'caida'}"><div><b>${lista(f) ? `<a href="#ficha-${esc(u.f)}">${esc(f.nombre)}</a>` : esc(f?.nombre || u.f)}</b>${nota ? `<small>${esc(nota)}</small>` : ''}${lista(f) ? '' : `<a href="#editar-${esc(u.f)}">Falta la ficha</a>`}${u.acob && cabeza(b.u, i) ? `<button class="mini" data-ac="${i}">Acobardada: quitar</button>` : ''}${cabeza(b.u, i) ? marcasU(i) : ''}</div>${paso(`data-u="${i}" data-d`, queda(u), 'Quitar una', 'Devolver una')}</div>`;
};
// Quién la está siguiendo ahora mismo
const siguen = b => (alm?.gente?.() || []).filter(x => x.b === b.id && x.u !== S.yo).map(x => U.get(x.u)?.nombre).filter(Boolean);
const barraB = () => `<div class="barb"><button class="modo" id="salirB">Todas las batallas</button><span id="siguen">${siguenT()}</span></div>`;
const siguenT = () => { const l = siguen(S.bat); return l.length ? `La ${l.length > 1 ? 'siguen' : 'sigue'} ahora ${esc([...new Set(l)].join(', '))}` : ''; };
const soyJ = b => b.j.findIndex(j => j.uid && j.uid === S.yo), miro = () => !!S.bat && soyJ(S.bat) < 0 && (enLin() && S.bat.j.every(j => j.uid) || S.apunto !== S.bat.id);
// Quien no juega la ve sin poder tocar nada sin querer
function mirando() {
  const b = S.bat, f = FASES[b.fase];
  main.innerHTML = `${barraB()}<section class="turno"><div><h2>Ronda ${b.ronda}, turno de ${esc(b.j[b.turno].nom)}</h2><h3>Fase de ${f.n.toLowerCase()}</h3></div></section>
  <div class="marc">${b.j.map(j => `<div class="solo"><b>${ins(j)}${esc(j.nom)}</b><span><small>Victoria</small>${j.pv}</span><span><small>Mando</small>${j.pm}</span></div>`).join('')}</div>${b.me ? '<div id="mesa"></div>' : ''}<section id="vivo"></section><div id="res" hidden></div>
  <div class="dos lim">${b.j.map((j, i) => `<section class="fase" style="margin:0"><h3>${esc(j.nom)}</h3>${b.u.filter(u => u.j === i).map(u => `<div class="arma ${vivas(u) ? '' : 'caida'}">${miniF(F.get(u.f))}<div><b><a href="#ficha-${esc(u.f)}">${esc(nomF(u.f))}</a></b></div><span class="qd">${queda(u)}<small> de ${u.n === 1 ? uno(Hde(u), 'herida', 'heridas') : u.n}</small></span></div>`).join('')}</section>`).join('')}</div>
  <details class="regla" style="margin-top:16px" open><summary>Lo que ha pasado</summary>${b.log.map(x => `<p>${esc(x)}</p>`).join('') || '<p>Todavía nada.</p>'}</details><p class="nota">Estás mirando la batalla de otros.</p>${enLin() ? '' : '<button id="apunto">Ayudar a apuntar</button>'}`; pintarRes(); cuelgaM();
}
function enJuego() {
  if (miro()) return mirando();
  const b = S.bat, ok = cuadrar(), f = FASES[b.fase], ata = b.fase === 2 || b.fase === 4, otro = b.j[sigueJ(b.turno)].nom, sigue = b.fase < 4 ? `Pasar a ${FASES[b.fase + 1].n.toLowerCase()}` : ultimoT(b) && b.ronda >= 5 ? 'Acabar la batalla' : `Turno de ${otro}`;
  const lado = ok ? `<div class="fila" style="margin:14px 0"><span>Ataca:</span>${b.j.map((j, i) => `<button data-aj="${i}" aria-pressed="${S.atJ === i}" class="${S.atJ === i ? 'pri' : ''}">${esc(j.nom)}</button>`).join('')}</div>${duelo()}` : '<p class="tir">A uno de los dos no le quedan unidades con la ficha completa.</p>';
  main.innerHTML = `${barraB()}<button class="enlb" data-g="todo">Que la app nos guíe paso a paso</button><section id="vivo"></section><section class="turno"><div><h2>Ronda ${b.ronda}, turno de ${esc(b.j[b.turno].nom)}</h2><h3>Fase de ${f.n.toLowerCase()}</h3><p>${f.t}${b.fase === 1 && b.ronda > 1 ? ' Las reservas ya pueden entrar, a 6" del borde y a más de 8" de los enemigos.' : ''}</p>${b.fase === 0 ? mandoHTML() : b.fase === 3 ? cargaHTML() : ''}${reglaHTML(b.turno)}</div><div class="fila">${f.d ? `<button id="dadof">${f.d[0]}</button>` : ''}<button class="pri" id="sigfase">${esc(sigue)}</button></div><div id="dadores" aria-live="polite">${S.dfase?.m === marca() ? `${caras(S.dfase.l)}<p>${esc(S.dfase.t)}</p>` : ''}</div></section>
  <div class="marc">${b.j.map((j, i) => `<div><b>${ins(j)}${esc(j.nom)}</b>${[['pv', 'Victoria'], ['pm', 'Mando']].map(([k, t]) => `<span class="paso"><small>${t}</small><button data-m="${i}.${k}" data-d="-1" aria-label="Quitar ${t}">−</button><output>${j[k]}</output><button data-m="${i}.${k}" data-d="1" aria-label="Añadir ${t}">+</button></span>`).join('')}</div>`).join('')}</div>
  ${panelHTML(b.turno)}${b.ord.filter(j => j !== b.turno).map(panelHTML).join('')}${faseR(b.fase)}
  ${ata ? lado : `<details class="regla" id="fuera" ${S.abF || S.tir?.bat || S.mres ? 'open' : ''}><summary>Atacar ahora<small>Para habilidades y estratagemas fuera de disparo y combate</small></summary>${lado}</details>`}
  <div class="dos lim">${b.j.map((j, i) => `<section class="fase" style="margin:0"><h3>${esc(j.nom)}</h3>${b.u.map((u, k) => k).filter(k => b.u[k].j === i && b.u[k].con < 0).flatMap(k => [k, ...b.u.map((x, z) => z).filter(z => b.u[z].con === k)]).map(filaB).join('')}<label style="margin-top:8px">Marcar como acobardada<select data-aco><option value="">Elige unidad</option>${b.u.map((u, k) => k).filter(k => b.u[k].j === i && cabeza(b.u, k) && !b.u[k].acob).map(k => `<option value="${k}">${esc(nomEsc(b.u, k))}</option>`).join('')}</select></label></section>`).join('')}</div>
  <details class="regla" style="margin-top:16px"><summary>Lo que ha pasado</summary>${b.log.map(x => `<p>${esc(x)}</p>`).join('') || '<p>Todavía nada.</p>'}</details>
  <div class="fila" style="margin-top:16px"><button id="ayuda" ${sample ? '' : 'hidden'}>¿Qué me conviene hacer? (Claude)</button><button id="finbat">Terminar la batalla</button></div><div id="ia"></div>`;
  if (ok) prev(); pintarRes();
}
// Con dos, los dos ganan 1 PM en cada turno. Con más, cada uno gana 1 al empezar la ronda y 1 en su turno: los mismos 2 por ronda
const ultimoT = b => !b.ord.slice(b.ord.indexOf(b.turno) + 1).some(j => enPie(b, j));
function sigFase() {
  const b = S.bat; if (paraM()) return; if (b.me && b.fase === 1) dichoMov(); limpia(); b.tir = null; S.dfase = null; b.j.forEach(j => j.est = []);
  if (b.fase < 4) b.fase++; else if (ultimoT(b) && b.ronda >= 5) { b.fin = true; subirBat(); return ir(); }
  else { const n = b.j.length, fin = ultimoT(b), s = sigueJ(b.turno); b.fase = 0; if (fin) { b.ronda++; b.j.forEach(j => { if (j.cmd) j.pm++; if (n > 2) j.pm++; }); } b.turno = fin ? b.ord.find(j => enPie(b, j)) ?? b.pri : s; if (n > 2) b.j[b.turno].pm++; else b.j.forEach(j => j.pm++); S.sb = null; }
  acabaF(); b.gv = { m: marca(), l: [], cj: b.turno }; S.cbp = 0; S.gu = null; S.gx = ''; S.atJ = b.turno; if (b.fase === 2 || b.fase === 4) S.sb = null; subirBat(); ir();
}
// Fin: puntos de la misión de la guía
const extrasB = (b, j) => { if (b.mis) return []; const n = b.j.length > 2, sg = i => b.u.findIndex(u => u.j === i && u.sg), vive = i => sg(i) >= 0 && vivas(b.u[sg(i)]) > 0, cae = rivales(j, b).filter(i => sg(i) >= 0 && !vive(i) && (!n || b.u[sg(i)].por === j)); return [vive(j) && ['Su Señor de la Guerra sigue vivo', 5], ...cae.map(i => [n ? `Ha eliminado al Señor de la Guerra de ${b.j[i].nom}` : 'Ha eliminado al Señor de la Guerra rival', 5])].filter(Boolean); }, totalB = (b, j) => b.j[j].pv + extrasB(b, j).reduce((s, x) => s + x[1], 0);
function final() {
  const b = S.bat, js = [...b.j.keys()], ex = js.map(j => extrasB(b, j)), t = js.map(j => totalB(b, j)), bs = [...new Set(b.j.map(j => j.bd))].map(x => ({ t: js.filter(j => b.j[j].bd === x).reduce((s, j) => s + t[j], 0), n: b.j.filter(j => j.bd === x).map(j => j.nom).join(' y '), v: b.ani && bandosV(b).has(x) ? 1 : 0 })).sort((x, y) => y.v - x.v || y.t - x.t);
  if (b.du) { const v = b.j.map((_, i) => enPie(b, i)), g = v[0] === v[1] ? -1 : v.indexOf(true); return main.innerHTML = `<div class="cb"><p class="vere">${g < 0 ? 'Combate acabado' : `Gana ${esc(b.j[g].nom)}`}</p>${estadoG()}<div class="fila" style="margin-top:16px"><button class="pri" id="nuevabat">Otra cosa</button><button id="seguir">Seguir con este</button><button id="borraB">Borrarlo</button></div></div>`; }
  main.innerHTML = `${barraB()}<p class="vere">${!bs[0].v && bs[0].t === bs[1].t ? 'Empate' : `Gana${/ y /.test(bs[0].n) ? 'n' : ''} ${esc(bs[0].n)}`}</p>${b.ani ? `<p>${bs[0].v ? `${esc(bs.filter(x => !x.v).map(x => x.n).join(' y '))} se ${/ y /.test(bs.filter(x => !x.v).map(x => x.n).join(' y ')) ? 'han' : 'ha'} quedado sin miniaturas` : 'Nadie tiene miniaturas'} en la ronda ${b.ronda}.</p>` : ''}${bs.length < b.j.length ? `<p>${bs.map(x => `${esc(x.n)}: ${x.t}`).join(' · ')}</p>` : ''}<div class="dos" style="margin-top:12px">${b.j.map((j, i) => `<section class="fase" style="margin:0"><h3><span>${esc(j.nom)}</span><span>${t[i]} puntos</span></h3><p>${j.pv} apuntados en la batalla.</p>${ex[i].map(([n, p]) => `<p>${n}: ${p} más.</p>`).join('')}<p class="nota">Le quedan ${uno(b.u.filter(u => u.j === i && vivas(u)).length, 'unidad', 'unidades')} de ${b.u.filter(u => u.j === i).length}.</p></section>`).join('')}</div>
  <div class="fila" style="margin-top:16px"><button class="pri" id="nuevabat">Preparar otra batalla</button><button id="seguir">Seguir con esta</button><button id="borraB">Borrarla</button></div><details class="regla" style="margin-top:16px"><summary>Lo que ha pasado</summary>${b.log.map(x => `<p>${esc(x)}</p>`).join('')}</details>`;
}
