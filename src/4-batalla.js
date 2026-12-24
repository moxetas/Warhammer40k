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
const opEj = sel => `<option value="">Todas las fichas</option><optgroup label="Ejércitos">${[...E.values()].map(e => `<option value="${esc(e.id)}" ${e.id === sel ? 'selected' : ''}>${esc(e.nombre)}</option>`).join('')}</optgroup>${porFam(facsF().filter(x => ordenF().some(f => f.faccion === x && lista(f))), x => `<option value="@${esc(x)}" ${'@' + x === sel ? 'selected' : ''}>${esc(x === MAR ? MAR + ', comunes' : x)}</option>`)}`;
const deEj = (ej, id) => (E.get(ej)?.unidades || []).find(u => u.f === id);
const tiene = (us, i, t) => escuadra(us, i).some(k => cuenta(F.get(us[k].f), us[k], t).some(n => n));
const otroModo = (us, i) => { if (!tiene(us, i, S.modo)) { const t = S.modo === 'c' ? 'd' : 'c'; if (tiene(us, i, t)) S.modo = t; } };
// En la tirada suelta, al elegir quién ataca se propone lo que más daño hace. Si disparo y combate andan parejos, se queda el que estaba
function mejorModo() {
  const ej = [0, 1].map(i => ejDe(S.libE[i]) || { fac: F.get(S.lib[i]?.f)?.faccion, dest: [] }), otro = S.modo === 'c' ? 'd' : 'c', [x, y] = [S.modo, otro].map(modo => { const P = plan({ us: S.lib, at: 0, de: 1, modo, ctx: {}, man: {}, on: {}, pac: '', nAt: {}, ej, am: [[], []] }); return P.ps.length ? Motor.simular(P.ps, P.bl, 300).dano : 0; });
  if (y > 1.5 * x) S.modo = otro;
}
function elegirL(l, id) {
  const f = F.get(id); if (!lista(f)) return; const q = deEj(S.libE[l], id), n = q?.n || minis(f); S.lib[l] = nueva(l, id, n, { arm: q?.arm || null });
  S.lib = S.lib.filter((u, i) => i < 2 || u.con !== l); if (q) for (const x of E.get(S.libE[l]).unidades) if (x.con === q.k && lista(F.get(x.f))) S.lib.push(nueva(l, x.f, x.n, { arm: x.arm, con: l }));
  limpia(); if (!l) mejorModo();
}
function asegurar() {
  for (const l of [0, 1]) if (S.libE[l] && S.libE[l][0] !== '@' && !E.get(S.libE[l])) S.libE[l] = '';
  if ([0, 1].some(i => !lista(F.get(S.lib[i]?.f)))) {
    // De partida, tu ejército contra el de tu rival
    S.lib = []; const q = ordenF().filter(lista).map(f => f.id); if (q.length < 2) return false;
    const [a, b] = [['filii-mortis', 'berserkeres-de-khorne'], ['pedro-salamandras', 'infernus-squad']].map(([ej, u], l) => { S.libE[l] ||= ej; const x = (E.get(S.libE[l])?.unidades || []).map(y => y.f).filter(i => lista(F.get(i))); if (!x.length) S.libE[l] = ''; const y = x.length ? x : q; return y.includes(u) ? u : y[l] || y[0]; });
    S.lib = [nueva(0, a, minis(F.get(a))), nueva(1, b, minis(F.get(b)))]; S.modo = 'c'; elegirL(1, b); elegirL(0, a);
  }
  S.lib = S.lib.filter((u, i) => i < 2 || lista(F.get(u.f))); return true;
}
function combate() {
  if (!asegurar()) return main.innerHTML = '<p class="nota">Todavía no hay fichas completas.</p>'; S.atU = 0; S.deU = 1;
  main.innerHTML = `<h2>Tirada suelta</h2><p class="nota">Cualquier unidad contra cualquier otra, sin empezar una batalla.</p>${duelo()}
  <section class="fase"><h3>Dados sueltos</h3><div class="fila"><label style="width:110px">Dados<input id="ds-n" inputmode="numeric" value="${S.ds?.n || 1}"></label><label style="width:130px">Éxito con<select id="ds-x">${[2, 3, 4, 5, 6].map(x => `<option value="${x}" ${(S.ds?.x || 4) === x ? 'selected' : ''}>${x}+</option>`).join('')}</select></label><button id="dsueltos" style="align-self:flex-end">Tirar</button></div><div id="dsres" aria-live="polite"></div></section>`; prev(); pintarRes();
}

// ---- Batalla
const FASES = [
  { n: 'Mando', t: 'Los dos habéis ganado ya 1 punto de mando.' },
  { n: 'Movimiento', t: 'Moved cada unidad hasta su M. Avanzar suma 1D6, pero luego no puede cargar y solo dispara con armas de Asalto. Retroceder saca del combate, pero ese turno no dispara ni carga.', d: ['Tirar 1D6 para avanzar', 1, t => `Suma ${t}" al movimiento.`] },
  { n: 'Disparo', t: 'Elegid una unidad que vea a su objetivo, esté a su alcance y no esté trabada. Un monstruo o vehículo trabado puede disparar con −1 a impactar.' },
  { n: 'Carga', t: 'Elegid una unidad con un enemigo a 12" o menos que no haya avanzado ni retrocedido. Los 2D6 son lo que puede mover, y tiene que acabar trabada con todos los que ha elegido.' },
  { n: 'Combate', t: 'Agrupaos hasta 3". Primero combaten las que han cargado, alternando y empezando quien tiene el turno; después, el resto. Al acabar, consolidad hasta 3".' }
];
const jugadores = () => [...new Set(['Alberto', 'Pedro', ...[...E.values()].map(e => e.jugador).filter(Boolean)])];
let ecoT = 0, subT = 0, subiendo = false, sucio = false;
function subirBat() { ecoT = Math.max(Date.now(), ecoT + 1, (S.bat?.t || 0) + 1); if (S.bat) S.bat.t = ecoT; persistir(); clearTimeout(subT); subT = setTimeout(enviar, 350); }
async function enviar() {
  if (!db) return; if (subiendo) { sucio = true; return; }
  subiendo = true; try { await db.doc('batallas/actual').set(JSON.parse(JSON.stringify(S.bat || { nada: true, t: ecoT }))); enviar.dicho = 0; }
  catch (e) { if (!enviar.dicho) { enviar.dicho = 1; aviso(e?.code === 'invalid_argument' ? 'Tu cuenta solo puede mirar: lo que cambies se queda en tu pantalla' : 'No se ha podido enviar la batalla. En este dispositivo sigue guardada'); } }
  subiendo = false; if (sucio) { sucio = false; enviar(); }
}
const batalla = () => !S.bat ? preparar() : S.bat.fin ? final() : enJuego();

// Antes de empezar: cada uno elige perfil, ejército y qué unidades pone
const ejP = j => { const e = E.get(S.pre.e[j]); return e && { ...e, unidades: e.unidades.filter(u => !S.pre.sin[j].includes(u.k)).map((u, i, l) => u.con && !l.some(x => x.k === u.con) ? { ...u, con: '' } : u) }; };
const cmdP = j => { const e = ejP(j); return S.pre.cmd[j] ?? !!F.get(e?.unidades.find(u => u.k === e.sg)?.f)?.cmd; };
const opTam = t => (base.reglas.tamanos || []).map(x => `<option value="${x.p}" ${+t === x.p ? 'selected' : ''}>${mil(x.p)} puntos</option>`).join('');
function preparar() {
  const P = S.pre;
  main.innerHTML = `<h2>Preparar la batalla</h2><div class="fila"><label class="crece">Tamaño<select id="ptam">${opTam(P.tam)}</select></label><label class="crece">Quién empieza<select id="pemp">${[['azar', 'Que lo tire la app'], ['0', P.j[0]], ['1', P.j[1]]].map(([v, n]) => `<option value="${v}" ${(P.emp ?? 'azar') === v ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label></div>
  <div class="duelo" style="margin-top:14px">${[0, 1].map(j => {
    const suyos = [...E.values()].filter(e => !e.jugador || e.jugador === P.j[j]); if (!suyos.some(e => e.id === P.e[j])) { P.e[j] = suyos[0]?.id || ''; P.sin[j] = []; P.cmd[j] = null; } const t = E.get(P.e[j]), e = ejP(j), pr = t ? precios(t) : [], tot = e ? total(e) : 0;
    return `<section class="lado ${j ? 'def' : ''}"><h2>${esc(P.j[j])}</h2><label>Perfil<select id="pj${j}">${jugadores().map(n => `<option ${n === P.j[j] ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label><label style="margin-top:8px">Ejército<select id="pe${j}">${suyos.map(x => `<option value="${esc(x.id)}" ${x.id === P.e[j] ? 'selected' : ''}>${esc(x.nombre)}</option>`).join('') || '<option value="">Todavía no tiene ninguno</option>'}</select></label>
    ${t ? `<p><b class="gr">${mil(tot)}</b> de ${mil(P.tam)} puntos${tot <= P.tam ? `, quedan ${mil(P.tam - tot)}` : ''}</p>${avisos(e, +P.tam)}<details ${S.abP?.[j] ? 'open' : ''} id="pd${j}"><summary>Unidades que pones: ${e.unidades.length} de ${t.unidades.length}</summary>${t.unidades.map((u, i) => `<label class="ch"><input type="checkbox" data-pon="${j}.${esc(u.k)}" ${P.sin[j].includes(u.k) ? '' : 'checked'}><span>${esc(nomF(u.f))}${u.n > 1 ? ` × ${u.n}` : ''}<small>${mil(pr[i])} puntos${u.con ? `, con ${esc(nomF(t.unidades.find(x => x.k === u.con)?.f))}` : ''}${t.sg === u.k ? ', Señor de la Guerra' : ''}</small></span></label>`).join('')}</details>
    <label class="ch"><input type="checkbox" data-cmd="${j}" ${cmdP(j) ? 'checked' : ''}><span>Su Señor de la Guerra es Comandante estratégico<small>1 PM más al empezar cada ronda</small></span></label><a href="#ejercito-${esc(t.id)}">Cambiar el ejército</a>` : '<p><a href="#ejercitos">Crear su ejército</a></p>'}</section>`; }).join(medio)}</div>
  <div class="accion"><p>Los avisos no bloquean la partida: en casa mandáis vosotros.</p><button class="pri" id="empieza" ${ejP(0)?.unidades.length && ejP(1)?.unidades.length ? '' : 'disabled'}>Empezar la batalla</button></div>`;
}
function empieza() {
  const P = S.pre, pri = P.emp === '0' ? 0 : P.emp === '1' ? 1 : +(RND() < .5), u = [], j = [0, 1].map(i => { const e = ejP(i); return { nom: P.j[i], ej: P.e[i], fac: e.faccion, dest: e.dest || [], casa: !!e.casa, cmd: cmdP(i), pv: 0, pm: 1 + (cmdP(i) ? 1 : 0), est: [], vu: [] }; });
  for (const i of [0, 1]) { const l = ejP(i).unidades.filter(x => F.get(x.f)), d = u.length; for (const x of l) u.push(nueva(i, x.f, x.n, { k: x.k, arm: x.arm || null, con: x.con ? d + l.findIndex(y => y.k === x.con) : -1, sg: ejP(i).sg === x.k })); }
  u.forEach(x => { if (!u[x.con] || u[x.con].j !== x.j) x.con = -1; });
  S.bat = { j, tam: +P.tam, ronda: 1, turno: pri, pri, fase: 0, fin: false, obj: '', log: [], t: 0, u }; S.atJ = pri; S.sb = null; limpia(); anotaLog(`Empieza ${j[pri].nom}`); subirBat(); ir();
}
const opU = (j, sel) => S.bat.u.map((u, i) => i).filter(i => S.bat.u[i].j === j && cabeza(S.bat.u, i)).map(i => { const u = S.bat.u[i], ok = lista(F.get(u.f)); return `<option value="${i}" ${i === sel ? 'selected' : ''} ${ok ? '' : 'disabled'}>${esc(nomEsc(S.bat.u, i))}, ${uno(queda(u), u.n === 1 ? 'herida' : 'en pie', u.n === 1 ? 'heridas' : 'en pie')}${!ok ? ' (falta la ficha)' : u.hecho === marca() ? ' (ya ha atacado)' : ''}</option>`; }).join('');
const turnoDe = () => `${S.bat.ronda}.${S.bat.turno}`, haCargado = i => S.bat.u[i]?.carg === turnoDe();
function ponU(l, i) { S[l ? 'deU' : 'atU'] = i; S.sb = [S.atU, S.deU]; limpia(); if (S.bat.fase === 2) S.modo = 'd'; else if (S.bat.fase === 4) S.modo = 'c'; else otroModo(S.bat.u, S.atU); if (haCargado(S.atU) && S.modo === 'c') S.ctx.carga = true; }
function cuadrar() {
  const b = S.bat; [S.atU, S.deU] = S.sb || [-1, -1]; const vale = (i, j) => b.u[i]?.j === j && cabeza(b.u, i) && lista(F.get(b.u[i].f)), fin = S.tir?.fin && S.tir.bat;
  for (const [l, j] of [[0, S.atJ], [1, 1 - S.atJ]]) {
    const v = l ? S.deU : S.atU; if (vale(v, j) || fin && b.u[v]?.j === j) continue; const q = b.u.map((u, i) => i).filter(i => vale(i, j)); if (!q.length) return false;
    const t = b.fase === 2 ? 'd' : b.fase === 4 ? 'c' : 0, nota = i => l ? 0 : (b.u[i].hecho === marca() ? 4 : 0) + (t && !tiene(b.u, i, t) ? 2 : 0) + (b.fase === 4 && !haCargado(i) ? 1 : 0); if (l) { S.deU = q[0]; S.sb = [S.atU, S.deU]; } else ponU(0, q.reduce((a, c) => nota(c) < nota(a) ? c : a));
  }
  S.sb = [S.atU, S.deU]; return true;
}
// Estratagemas que un jugador puede usar en este momento. f: fase propia, rN: turno del rival, xN: turno de cualquiera
const estrs = j => { const b = S.bat, q = b.turno === j ? String(b.fase) : 'r' + b.fase; return [...(base.reglas.basicas || []), ...destDe(b.j[j]).flatMap(d => (d.estr || []).map(e => ({ ...e, de: d.n })))].filter(e => { const f = String(e.f || '').split(' '); return f.includes(q) || f.includes('x' + b.fase); }); };
function estrHTML(j) {
  const J = S.bat.j[j], l = estrs(j); if (!l.length) return '';
  return `<details class="regla" id="es${j}" ${S.abS?.[j] ? 'open' : ''}><summary>Estratagemas de ${esc(J.nom)} para esta fase: ${l.length}</summary><p class="nota">Tiene ${J.pm} PM. Cada una, una vez por fase, y nunca sobre unidades acobardadas.</p>${l.map(e => { const ya = J.est.includes(e.n), n = e.n === 'Valor insensato' && J.vu.includes(e.n); return `<div class="arma"><div><b>${esc(e.n)}, ${e.c} PM</b><small>${esc([e.de, e.cu].filter(Boolean).join('. '))}. ${esc(e.t)}</small></div>${e.fx ? '<small class="marca">Márcala al atacar</small>' : `<button data-es="${j}" data-n="${esc(e.n)}" data-c="${e.c}" ${ya || n || J.pm < e.c ? 'disabled' : ''}>${ya || n ? 'Usada' : 'Usar'}</button>`}</div>`; }).join('')}</details>`;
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
  const b = S.bat, u = b.u[i], f = F.get(u.f), ld = u.con >= 0, h = u.n > 1 && u.g.find(g => g.h)?.h, nota = [u.sg && 'Señor de la Guerra', u.n === 1 ? `de ${uno(Hde(u), 'herida', 'heridas')}` : `de ${u.n}`, ld && vivas(b.u[u.con]) && `con ${nomF(b.u[u.con].f)}`, h && `una con ${h} H`, haCargado(i) && 'ha cargado', u.hecho === marca() && 'ya ha atacado'].filter(Boolean).join(', ');
  return `<div class="arma ${vivas(u) ? '' : 'caida'}"><div><b>${lista(f) ? `<a href="#ficha-${esc(u.f)}">${esc(f.nombre)}</a>` : esc(f?.nombre || u.f)}</b>${nota ? `<small>${esc(nota)}</small>` : ''}${lista(f) ? '' : `<a href="#editar-${esc(u.f)}">Falta la ficha</a>`}${u.acob && cabeza(b.u, i) ? `<button class="mini" data-ac="${i}">Acobardada: quitar</button>` : ''}</div>${paso(`data-u="${i}" data-d`, queda(u), 'Quitar una', 'Devolver una')}</div>`;
};
function enJuego() {
  const b = S.bat, ok = cuadrar(), f = FASES[b.fase], ata = b.fase === 2 || b.fase === 4, otro = b.j[1 - b.turno].nom, sigue = b.fase < 4 ? `Pasar a ${FASES[b.fase + 1].n.toLowerCase()}` : b.turno !== b.pri && b.ronda >= 5 ? 'Acabar la batalla' : `Turno de ${otro}`;
  const lado = ok ? `<div class="fila" style="margin:14px 0"><span>Ataca:</span>${b.j.map((j, i) => `<button data-aj="${i}" aria-pressed="${S.atJ === i}" class="${S.atJ === i ? 'pri' : ''}">${esc(j.nom)}</button>`).join('')}</div>${duelo()}` : '<p class="tir">A uno de los dos no le quedan unidades con la ficha completa.</p>';
  main.innerHTML = `<section class="turno"><div><h2>Ronda ${b.ronda}, turno de ${esc(b.j[b.turno].nom)}</h2><h3>Fase de ${f.n.toLowerCase()}</h3><p>${f.t}${b.fase === 1 && b.ronda > 1 ? ' Las reservas ya pueden entrar, a 6" del borde y a más de 8" de los enemigos.' : ''}</p>${b.fase === 0 ? mandoHTML() : b.fase === 3 ? cargaHTML() : ''}</div><div class="fila">${f.d ? `<button id="dadof">${f.d[0]}</button>` : ''}<button class="pri" id="sigfase">${esc(sigue)}</button></div><div id="dadores" aria-live="polite">${S.dfase?.m === marca() ? `${caras(S.dfase.l)}<p>${esc(S.dfase.t)}</p>` : ''}</div></section>
  <div class="marc">${b.j.map((j, i) => `<div><b>${esc(j.nom)}</b>${[['pv', 'Victoria'], ['pm', 'Mando']].map(([k, t]) => `<span class="paso"><small>${t}</small><button data-m="${i}.${k}" data-d="-1" aria-label="Quitar ${t}">−</button><output>${j[k]}</output><button data-m="${i}.${k}" data-d="1" aria-label="Añadir ${t}">+</button></span>`).join('')}</div>`).join('')}</div>
  ${estrHTML(b.turno)}${estrHTML(1 - b.turno)}
  ${ata ? lado : `<details class="regla" id="fuera" ${S.abF || S.tir?.bat || S.mres ? 'open' : ''}><summary>Atacar ahora<small>Para habilidades y estratagemas fuera de disparo y combate</small></summary>${lado}</details>`}
  <div class="dos lim">${b.j.map((j, i) => `<section class="fase" style="margin:0"><h3>${esc(j.nom)}</h3>${b.u.map((u, k) => k).filter(k => b.u[k].j === i && b.u[k].con < 0).flatMap(k => [k, ...b.u.map((x, z) => z).filter(z => b.u[z].con === k)]).map(filaB).join('')}<label style="margin-top:8px">Marcar como acobardada<select data-aco><option value="">Elige unidad</option>${b.u.map((u, k) => k).filter(k => b.u[k].j === i && cabeza(b.u, k) && !b.u[k].acob).map(k => `<option value="${k}">${esc(nomEsc(b.u, k))}</option>`).join('')}</select></label></section>`).join('')}</div>
  <details class="regla" style="margin-top:16px"><summary>Lo que ha pasado</summary>${b.log.map(x => `<p>${esc(x)}</p>`).join('') || '<p>Todavía nada.</p>'}</details>
  <div class="fila" style="margin-top:16px"><button id="ayuda" ${sample ? '' : 'hidden'}>¿Qué me conviene hacer? (Claude)</button><button id="finbat">Terminar la batalla</button></div><div id="ia"></div>`;
  if (ok) { prev(); pintarRes(); }
}
function sigFase() {
  const b = S.bat; limpia(); S.dfase = null; b.j.forEach(j => j.est = []);
  if (b.fase < 4) b.fase++; else if (b.turno !== b.pri && b.ronda >= 5) { b.fin = true; subirBat(); return ir(); }
  else { b.fase = 0; if (b.turno !== b.pri) { b.ronda++; b.j.forEach(j => { if (j.cmd) j.pm++; }); } b.turno = 1 - b.turno; b.j.forEach(j => j.pm++); S.sb = null; }
  S.atJ = b.turno; if (b.fase === 2 || b.fase === 4) S.sb = null; subirBat(); ir();
}
// Fin: puntos de la misión de la guía
function final() {
  const b = S.bat, sg = j => b.u.findIndex(u => u.j === j && u.sg), vive = j => sg(j) >= 0 && vivas(b.u[sg(j)]) > 0, ex = [0, 1].map(j => [vive(j) && ['Su Señor de la Guerra sigue vivo', 5], sg(1 - j) >= 0 && !vive(1 - j) && ['Ha eliminado al Señor de la Guerra rival', 5]].filter(Boolean)), t = [0, 1].map(j => b.j[j].pv + ex[j].reduce((s, x) => s + x[1], 0));
  main.innerHTML = `<p class="vere">${t[0] === t[1] ? 'Empate' : `Gana ${esc(b.j[t[0] > t[1] ? 0 : 1].nom)}`}</p><div class="dos" style="margin-top:12px">${b.j.map((j, i) => `<section class="fase" style="margin:0"><h3><span>${esc(j.nom)}</span><span>${t[i]} puntos</span></h3><p>${j.pv} apuntados en la batalla.</p>${ex[i].map(([n, p]) => `<p>${n}: ${p} más.</p>`).join('')}<p class="nota">Le quedan ${uno(b.u.filter(u => u.j === i && vivas(u)).length, 'unidad', 'unidades')} de ${b.u.filter(u => u.j === i).length}.</p></section>`).join('')}</div>
  <div class="fila" style="margin-top:16px"><button class="pri" id="nuevabat">Preparar otra batalla</button><button id="seguir">Seguir con esta</button></div><details class="regla" style="margin-top:16px"><summary>Lo que ha pasado</summary>${b.log.map(x => `<p>${esc(x)}</p>`).join('')}</details>`;
}
