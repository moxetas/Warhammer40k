// ---- La guerra guiada: la app va diciendo qué toca, a quién y con qué dados. S.gp: lo que se está preparando; b.gv: pasos ya hechos de la fase
// S.gx: pantalla abierta encima ('estado', 'usar' o 'reglas'); S.gu: unidad que se está moviendo o cargando
const guiada = () => enBat() && (!S.todo || !!S.bat.du || !!S.bat.me) && !miro();
const okG = k => { const g = S.bat.gv; if (g.m !== marca()) Object.assign(g, { m: marca(), l: [], cj: S.bat.turno }); if (k && !g.l.includes(k)) g.l.push(k); return g; };
const opB = (k, v, t, s = '', mas = '') => `<button data-g="${k}" data-v="${esc(v)}" ${mas}><b>${t}</b>${s ? `<small>${s}</small>` : ''}</button>`;
const barraG = (at, sig, txt = 'Siguiente', no) => `<div class="cbn">${at ? `<button data-g="${at}">Atrás</button>` : ''}${sig ? `<button class="pri" data-g="${sig}" ${no ? 'disabled' : ''}>${txt}</button>` : ''}</div>`;
const nums = (k, a, z) => `<div class="nums">${Array.from({ length: z - a + 1 }, (_, i) => `<button data-g="${k}" data-v="${a + i}">${a + i}</button>`).join('')}</div>`;
const banda = (s, n) => `<p class="quient"><small>${s}</small><b>${esc(n)}</b></p>`;

// ---- Preparar: cuántos, quiénes, equipos, puntos, ejércitos, mesa y dados
const pasosG = G => ['n', 'quien', ...(G.n > 2 ? ['modo'] : []), 'tam', ...(G.me ? ['ej' + Math.max(0, S.pre.j.indexOf(S.yo)), 'terr', 'listo'] : [...Array.from({ length: G.n }, (_, i) => 'ej' + i), 'mesa', 'dados'])];
// A quién le falta tirar para ver quién empieza: a todos una vez y, si empatan, otra a los empatados
const faltaD = G => { const d = G.dado; for (let i = 0; i < G.n; i++) { const a = d[i] ||= []; if (!a.length) return i; } for (let i = 0; i < G.n; i++) if (d.some((x, k) => k !== i && k < G.n && x.length >= d[i].length && d[i].every((v, z) => v === x[z]))) return i; return -1; };
function ordenG(G) {
  const q = [...Array(G.n).keys()].sort((a, b) => { const x = G.dado[a], y = G.dado[b]; for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (y[i] || 0) - (x[i] || 0); return 0; }); if (G.n < 3 || G.modo !== 'eq') return q;
  const o = [q.shift()]; while (q.length) { const k = q.findIndex(i => G.bd[i] !== G.bd[o.at(-1)]); o.push(...q.splice(Math.max(0, k), 1)); } return o;
}
// Elegir ejército: el mismo trozo al preparar la guerra y al entrar en una online
function ejPaso(j) {
    const P = S.pre;
    const suyos = suyosDe(P.j[j]).filter(e => e.unidades.length).sort((a, b) => (b === suEj(P.j[j])) - (a === suEj(P.j[j]))), libres = sueltos().filter(e => e.unidades.length); if (![...suyos, ...libres].some(e => e.id === P.e[j])) { P.e[j] = suyos[0]?.id || ''; P.sin[j] = []; P.cmd[j] = null; } P.sin[j] ||= [];
    const t = E.get(P.e[j]), e = ejP(j), pr = t ? precios(t) : [], op = x => opB('ej', x.id, esc(x.nombre), `${esc(x.faccion)}, ${mil(total(x))} puntos`, `data-j="${j}" aria-pressed="${x.id === P.e[j]}"`);
    return { e, h: `${suyos.length ? `<div class="ops">${suyos.map(op).join('')}</div>` : `<p>${esc(nomJ(P.j[j]))} todavía no tiene ninguna lista. Coge una de ejemplo o <a href="#ejercitos">haz la suya</a>.</p>`}${libres.length ? `<details class="ed" ${suyos.length ? '' : 'open'}><summary>Listas de ejemplo</summary><div class="ops">${libres.map(op).join('')}</div></details>` : ''}
    ${t ? `<section class="ed" style="margin-top:12px"><p style="margin:0"><b class="gr">${mil(total(e))}</b> de ${mil(P.tam)} puntos</p>${avisos(e, +P.tam)}<details><summary>Unidades que pone: ${e.unidades.length} de ${t.unidades.length}</summary>${t.unidades.map((u, k) => `<label class="ch"><input type="checkbox" data-pon="${j}.${esc(u.k)}" ${P.sin[j].includes(u.k) ? '' : 'checked'}><span>${esc(nomF(u.f))}${u.n > 1 ? ` × ${u.n}` : ''}<small>${mil(pr[k])} puntos</small></span></label>`).join('')}</details><label class="ch"><input type="checkbox" data-cmd="${j}" ${cmdP(j) ? 'checked' : ''}><span>Su Señor de la Guerra es Comandante estratégico<small>1 PM más al empezar cada ronda</small></span></label></section>` : ''}` };
}
function salaG() {
  const G = S.gp; if (!G) {
    const l = batsDe(false), f = batsDe(true); return main.innerHTML = `<div class="cb"><h2>¿Qué queréis hacer?</h2>${l.length ? `<h3>Seguir una guerra</h3><div class="tbs">${l.map(tarjetaB).join('')}</div>` : ''}<div class="ops gra">${opB('nueva', '', 'Empezar una guerra', 'De 2 a 6 jugadores, con vuestras miniaturas en vuestra mesa. La app os va diciendo qué hacer en cada momento')}${opB('mNue', '', 'Guerra online con miniaturas', 'Cada uno en su casa: movéis vuestras miniaturas en una mesa vista desde arriba')}<button data-g="reto"><b>Combate online</b><small>Tu unidad contra la de un colega, cada uno desde su móvil</small></button><button data-g="suelto"><b>Combate suelto</b><small>Una unidad contra otra en este móvil: para entrenar o probar</small></button></div>${f.length ? `<details class="regla" style="margin-top:20px"><summary>Guerras acabadas: ${f.length}</summary><div class="tbs">${f.slice(0, 20).map(tarjetaB).join('')}</div></details>` : ''}<button class="enlb" data-g="todo" style="margin-top:18px">Prepararla todo en una pantalla</button></div>`;
  }
  if (G.p === 'reto') return retoG(); const P = S.pre, l = pasosG(G); if (!l.includes(G.p)) G.p = 'n'; const i = l.indexOf(G.p), nom = k => nomJ(P.j[k]) || `Jugador ${k + 1}`, cab = t => `<p class="cbp">Preparar la guerra · Paso ${i + 1} de ${l.length}</p><div class="av" aria-hidden="true">${l.map((_, k) => `<i class="${k <= i ? 'ya' : ''}"></i>`).join('')}</div><h2>${t}</h2>`;
  const pinta = x => main.innerHTML = `<div class="cb">${x}</div>`;
  if (G.p === 'n') return pinta(cab('¿Cuántos jugadores sois?') + `<div class="nums gra">${[2, 3, 4, 5, 6].map(n => `<button data-g="n" data-v="${n}" aria-pressed="${G.n === n}">${n}</button>`).join('')}</div>${barraG('atras')}`);
  if (G.p === 'quien') {
    const js = P.j.slice(0, G.n).filter(Boolean), todos = G.me ? jugadores().filter(x => U.has(x.id)) : [...jugadores(), ...js.filter(x => x[0] === '~' && !jugadores().some(y => y.id === x)).map(x => ({ id: x, nom: x.slice(1) }))], van = js.length;
    return pinta(cab(van < G.n ? `¿Quién es el jugador ${van + 1}?` : 'Ya estáis todos') + `<p class="nota">Tocad los ${G.n} nombres.</p><div class="ops">${todos.map(x => { const k = js.indexOf(x.id); return `<button data-g="quien" data-v="${esc(x.id)}" aria-pressed="${k >= 0}" ${k < 0 && van >= G.n ? 'disabled' : ''}><b>${k >= 0 ? `${k + 1}. ` : ''}${esc(x.nom)}</b></button>`; }).join('')}</div>${G.me && !js.includes(S.yo) ? '<p class="tir">Falta tu nombre: cada uno juega desde su móvil.</p>' : ''}${G.me ? '<p class="nota">Si falta alguien, pásale el enlace del grupo y que entre con su nombre.</p>' : van < G.n ? `<div class="fila"><label class="crece">¿No sale? Escribe su nombre<input id="g-nom" maxlength="24" autocomplete="off" enterkeyhint="done"></label><button data-g="invitado" style="align-self:flex-end">Añadir</button></div>` : ''}${barraG('atras', 'sig', 'Siguiente', van < G.n || G.me && !js.includes(S.yo))}`);
  }
  if (G.p === 'modo') { const t = G.modo === 'eq', c = [0, 1].map(e => G.bd.slice(0, G.n).filter(x => x === e).length); return pinta(cab('¿Cómo jugáis?') + `<div class="ops">${opB('modo', 'ind', 'Todos contra todos', 'Cada uno puede atacar a cualquiera', `aria-pressed="${!t}"`)}${opB('modo', 'eq', 'Por equipos', 'Los de tu equipo no se atacan. Se suman los puntos de todos', `aria-pressed="${t}"`)}</div>${t ? `<h3>Tocad para cambiar de equipo</h3><div class="ops">${Array.from({ length: G.n }, (_, k) => opB('eq', k, esc(nom(k)), G.bd[k] ? 'Equipo 2' : 'Equipo 1', G.bd[k] ? 'class="eq2"' : 'class="eq1"')).join('')}</div>` : ''}<p class="nota">Las reglas de la app son para dos. Con más, cada uno hace su turno entero por orden y gana 2 puntos de mando por ronda, igual que entre dos.</p>${barraG('atras', 'sig', 'Siguiente', t && c.includes(0))}`); }
  if (G.p === 'tam') return pinta(cab('¿De cuántos puntos?') + `<div class="ops">${base.reglas.tamanos.map(x => opB('tam', x.p, `${mil(x.p)} puntos`, '', `aria-pressed="${+P.tam === x.p}"`)).join('')}</div>${barraG('atras', 'sig')}`);
  if (/^ej/.test(G.p)) { const j = +G.p.slice(2), x = ejPaso(j); return pinta(cab(`${esc(nom(j))}, ¿con qué ejército vas?`) + `${G.me ? '<p class="nota">Los demás eligen el suyo desde su móvil.</p>' : ''}${x.h}${barraG('atras', 'sig', 'Siguiente', !x.e?.unidades.length)}`); }
  if (G.p === 'listo') return pinta(cab('Todo listo') + `<p>Al abrir la app, a los demás les sale el aviso. Cada uno elige su ejército, lo coloca y juega su turno cuando puede: la partida espera.</p><p>Nadie puede mover ni tirar por otro. La app tira los dados para ver quién empieza.</p><div class="cbn"><button data-g="atras">Atrás</button><button class="pri" id="empieza">¡A la guerra!</button></div>`);
  if (G.p === 'terr') { pinta(terrG(cab('¿Qué mesa queréis?'), G) + barraG('atras', 'sig')); return pintaTe(); }
  if (G.p === 'mesa') { const m = base.reglas.mision; return pinta(cab('Montad la mesa') + `<p>Misión: <b>${esc(m.n)}</b>.</p><ol class="lisg">${m.t.slice(0, 3).map(x => `<li>${esc(x)}</li>`).join('')}</ol>${barraG('atras', 'sig', 'Ya está montada')}`); }
  const q = faltaD(G), L = G.dado, ya = [...Array(G.n).keys()].filter(k => L[k]?.length).map(k => `<div class="arma"><div><b>${esc(nom(k))}</b></div><span class="qd">${L[k].join(' · ')}</span></div>`).join('');
  if (q >= 0) return pinta(cab('Dados para ver quién empieza') + `${banda(L[q].length ? 'Empate: vuelve a tirar' : 'Le toca tirar a', nom(q))}<h3>${esc(nom(q))}, tira 1 dado</h3><p>El que saque más empieza.</p>${nums('dado', 1, 6)}<button data-g="dado" data-v="0">Que tire la app</button>${ya ? `<section class="ed" style="margin-top:14px">${ya}</section>` : ''}${barraG('atras')}`);
  G.ord = ordenG(G); return pinta(cab(`Empieza ${esc(nom(G.ord[0]))}`) + `<section class="ed">${ya}</section><p>Orden de los turnos: <b>${G.ord.map(k => esc(nom(k))).join(', ')}</b>. Vale para las 5 rondas.</p><div class="cbn"><button data-g="atras">Atrás</button><button class="pri" id="empieza">¡A la guerra!</button></div>`);
}

// ---- Las heridas de cada unidad
const Hz = (u, z) => (F.get(u.f)?.modelos?.[z]?.H || F.get(u.f)?.modelos?.[0]?.H || 1) + hMas(u);
const heridasU = u => u.g.reduce((s, g, z) => s + g.v * Hz(u, z) - (g.v && g.h ? Hz(u, z) - g.h : 0), 0), heridasT = u => partes(F.get(u.f), u.n).reduce((s, v, z) => s + v * Hz(u, z), 0);
function heridaU(u, d) {
  const p = partes(F.get(u.f), u.n), g = u.g; let z = g.findIndex(x => x.v && x.h);
  if (d < 0) { if (z < 0) z = g.findIndex(x => x.v); if (z < 0) return; const H = Hz(u, z), q = (g[z].h || H) - 1; g[z] = q > 0 ? { v: g[z].v, h: q } : { v: g[z].v - 1, h: 0 }; return; }
  if (z >= 0) { const q = g[z].h + 1; g[z].h = q >= Hz(u, z) ? 0 : q; return; } z = p.findIndex((v, k) => (g[k]?.v || 0) < v); if (z >= 0) g[z] = { v: g[z].v + 1, h: Hz(u, z) > 1 ? 1 : 0 };
}
const estadoU = (u, tocar, i) => {
  const f = F.get(u.f), h = heridasU(u), H = heridasT(u), v = vivas(u), toc = u.g.map((g, z) => g.v && g.h ? `una con ${g.h} de ${uno(Hz(u, z), 'herida', 'heridas')}` : '').filter(Boolean);
  return `<div class="arma her ${v ? '' : 'caida'}">${miniF(f)}<div><b>${lista(f) ? `<a href="#ficha-${esc(u.f)}">${esc(nomF(u.f))}</a>` : esc(nomF(u.f))}</b><small>${v ? [u.n > 1 && `${v} de ${u.n} en pie`, ...(u.n > 1 ? toc : []), u.sg && 'Señor de la Guerra', u.acob && 'acobardada'].filter(Boolean).map(esc).join(', ') : 'Destruida'}</small>${barra(h, H)}</div>${tocar ? `<div class="paso"><button data-g="her" data-v="${i}" data-d="-1" aria-label="Quitar una herida">−</button><output>${h}</output><button data-g="her" data-v="${i}" data-d="1" aria-label="Devolver una herida">+</button></div>` : `<span class="qd">${h}<small>de ${H} heridas</small></span>`}</div>`;
};
const estadoG = toca0 => S.bat.ord.map(j => { const tocar = toca0 && (!enLin() || puedoM(j)); const J = S.bat.j[j], us = S.bat.u.map((u, i) => [u, i]).filter(([u]) => u.j === j); return `<section class="fase"><h3><span>${esc(J.nom)}</span>${S.bat.du ? '' : `<span>${J.pv}<small> puntos</small></span>`}</h3>${tocar && !S.bat.du ? `<div class="fila">${[['pv', 'Puntos de victoria'], ['pm', 'Puntos de mando']].map(([k, t]) => `<span class="paso"><small>${t}</small><button data-m="${j}.${k}" data-d="-1" aria-label="Quitar">−</button><output>${J[k]}</output><button data-m="${j}.${k}" data-d="1" aria-label="Añadir">+</button></span>`).join('')}</div>` : ''}${us.map(([u, i]) => estadoU(u, tocar, i)).join('')}</section>`; }).join('');

// ---- En la guerra
const puedoG = j => !enLin() && S.apunto === S.bat.id || S.bat.j[j].uid === S.yo;
const marcaG = corto => { const b = S.bat; if (b.du) return cabD(); return `<div class="gcab"><p class="cbp">Ronda ${b.ronda} de 5 · Turno de ${esc(b.j[b.turno].nom)}</p><div class="fas">${FASES.map((f, k) => `<span class="${k === b.fase ? 'es' : k < b.fase ? 'ya' : ''}">${f.n}</span>`).join('')}</div>${corto ? '' : `<div class="gmar">${b.ord.map(j => `<span class="${j === b.turno ? 'es' : ''}"><b>${esc(b.j[j].nom)}</b>${b.j[j].pv} pts · ${b.j[j].pm} PM</span>`).join('')}</div>`}</div>`; };
const pieG = () => `<div class="gpie"><button data-g="ver" data-v="estado">Heridas y puntos</button><button data-g="ver" data-v="usar">Habilidades y estratagemas</button><button data-g="ver" data-v="reglas">Dudas de esta fase</button></div>`;
const ultG = () => S.bat.log[0] ? `<p class="gult">${esc(S.bat.log[0].replace(/^Ronda \d+\. /, ''))}</p>` : '';
const pintaG = (x, sin) => { main.innerHTML = `<div class="cb gue">${S.bat.me ? cabMe() : marcaG(sin)}${S.bat.me && S.tir?.fin && !S.tir.ve ? '<div id="mesa"></div>' : ''}${x}${sin ? '' : pieG()}</div>`; cuelgaM(); };
// Unidades para tocar
const unisG = (l, k, nota) => `<div class="unis">${l.map(i => { const u = S.bat.u[i], n = nota?.(i); return `<button data-g="${k}" data-v="${i}">${miniF(F.get(u.f))}<span><b>${esc(nomEsc(S.bat.u, i))}</b><small>${esc([u.n > 1 ? `${vivas(u)} de ${u.n} en pie` : '', `${heridasU(u)} de ${uno(heridasT(u), 'herida', 'heridas')}`, n].filter(Boolean).join(' · '))}</small></span></button>`; }).join('')}</div>`;
const suyasG = j => S.bat.u.map((_, i) => i).filter(i => S.bat.u[i].j === j && cabeza(S.bat.u, i) && (!S.bat.me || enMesa(i)) && lista(F.get(S.bat.u[i].f)));
const quienG = () => S.bat.fase === 4 ? S.bat.me ? tocaC() : okG().cj : S.bat.turno;

function guerra() {
  const b = S.bat, T = S.tir; pintado = clave(T);
  if (T?.bat && T.dif) { if (!S.gx) { const l = nuevasL(); if (l.length && !T.fin && dueT(T) === soyJ(b)) return repasoG(l); } MES.ras = 0; return pintaG(ataqueL(T), 1); }
  if (T?.bat) return pintaG(T.ve ? hechoCb(T) : T.fin ? finCb(T) : tiraCb(T), 1);
  atrasT = []; if (enLin() && !S.gx) { const l = nuevasL(); if (l.length) return repasoG(l); MES.ras = 0; if (!meToca(b)) vistoL(); } const vol = '<div class="cbn"><button class="pri" data-g="ver" data-v="">Volver</button></div>';
  if (S.gx === 'estado') return pintaG(`<h2>Heridas y puntos</h2><p class="nota">La app lo cuenta sola en cada ataque. Con − y + ${enLin() ? 'corriges lo tuyo' : 'lo corregís'} a mano, herida a herida.</p>${estadoG(1)}<details class="regla"><summary>Lo que ha pasado</summary>${b.log.map(x => `<p>${esc(x)}</p>`).join('')}</details><div class="fila" style="margin-top:14px">${b.me ? '' : '<button data-g="todo">Verlo todo en una pantalla</button>'}<button id="salirB">Salir</button><button id="finbat">Terminarla</button></div>${vol}`, 1);
  if (S.gx === 'usar') return pintaG(`<h2>Qué se puede usar ahora</h2>${b.ord.filter(j => !enLin() || puedoM(j)).map(panelHTML).join('')}${vol}`, 1);
  if (S.gx === 'reglas') return pintaG(`<h2>Fase de ${FASES[b.fase].n.toLowerCase()}</h2><p>${FASES[b.fase].t}</p>${faseR(b.fase)}<a class="btn" href="#reglas">Buscar otra regla</a>${vol}`, 1);
  if (b.du) return dueloG(); if (b.me) { if (juntaD()) { S.bat = limpiaB(b); subirBat(); return guerra(); } if (faltaU(b).length) return eligeM(); if (desplM()) return despliegaM(); rescataM(); } const j = quienG(), J = b.j[j], nom = esc(J.nom); S.atJ = j; okG();
  if (b.me && !puedoM(j)) { S.gu = null; MES.bl = null; return pintaMP(`${banda('Ahora le toca a', J.nom)}<p>${['Está en su fase de mando.', 'Está moviendo sus unidades: lo ves en la mesa.', 'Está eligiendo quién dispara.', 'Está eligiendo quién carga.', 'Está eligiendo quién combate.'][b.fase]} </p>${parada(J.nom)}${b.log.length ? `<details class="regla" open><summary>Lo último</summary>${b.log.slice(0, 6).map(x => `<p>${esc(x.replace(/^Ronda \d+\. /, ''))}</p>`).join('')}</details>` : ''}<div class="fila" style="margin-top:12px"><button id="salirB">Salir</button></div>`); }
  if (!b.me && !puedoG(j)) return pintaG(`${banda('Ahora le toca a', J.nom)}<h2>${['Está en su fase de mando', 'Está moviendo sus unidades', 'Está eligiendo quién dispara', 'Está eligiendo quién carga', 'Está eligiendo quién combate'][b.fase]}</h2><p>Cuando haya dados que tirar, os saldrán aquí a los dos.</p><button data-g="apunto">Lo apunto yo desde este móvil</button>${ultG()}<h3 style="margin-top:20px">Cómo vais</h3>${estadoG()}`);
  if (b.me && (b.fase === 1 || b.fase === 3)) return (b.fase === 1 ? muevoM : cargoM)(j, J, nom); [mandoG, muevoG, atacoG, cargoG, atacoG][b.fase](j, J, nom);
}
const sigT = () => { const b = S.bat; return b.fase < 4 ? `Pasar a ${FASES[b.fase + 1].n.toLowerCase()}` : ultimoT(b) && b.ronda >= 5 ? 'Acabar la guerra' : ultimoT(b) ? `Acabar la ronda ${b.ronda}` : `Turno de ${esc(b.j[sigueJ(b.turno)].nom)}`; };
const sigueG = (t = sigT()) => `<div class="cbn"><button class="pri" data-g="fase">${t}</button></div>`;
function mandoG(j, J, nom) {
  const b = S.bat, g = okG(), rg = reglaHTML(j), ac = suyasG(j).filter(i => (b.u[i].acob || merma(b.u, i).mitad) && b.u[i].chq !== marca());
  if (!g.l.includes('ini')) return pintaG(`${banda('Le toca a', J.nom)}<h2>${nom}, empieza tu turno</h2><div class="cif"><div><b>${J.pm}</b><small>puntos de mando</small></div><div><b>${J.pv}</b><small>puntos de victoria</small></div></div><p>Ya está sumado el punto de mando de este turno.${b.ronda === 1 ? '' : ' Quitad lo que dure «hasta tu siguiente turno».'}</p>${barraG('', 'hecho', '¡Vamos!').replace('data-g="hecho"', 'data-g="hecho" data-v="ini"')}`);
  if (rg && !g.l.includes('regla')) return pintaG(`<h2>${nom}, la regla de tu ejército</h2>${rg}${barraG('', 'hecho').replace('data-g="hecho"', 'data-g="hecho" data-v="regla"')}`);
  if (ac.length) { const i = ac[0], l = ldDe(b.u, i); return pintaG(`${banda(`Tira ${nom}`, nomEsc(b.u, i))}<h2>¿Se acobarda?</h2><div class="cif"><div><b>2D6</b><small>dos dados sumados</small></div><div><b>${l}</b><small>o más para aguantar</small></div></div><p>Está a la mitad o menos. Si falla, no controla objetivos ni recibe estratagemas. Aguanta el ${pct(p2d6(l))} de las veces.</p><h3>¿Cuánto suman?</h3>${nums('ac', 2, 12)}<button data-ch="${i}" data-r="t">Que tire la app</button>`); }
  if (b.me && b.ronda > 1 && b.obj !== marca()) return objetivosM(nom);
  if (b.ronda > 1 && b.obj !== marca()) return pintaG(`${ultG()}<h2>${nom}, ¿cuántos objetivos controlas?</h2><p>5 puntos por cada uno, 15 como mucho.</p><div class="nums gra">${[0, 1, 2, 3].map(n => `<button data-ob="${n}">${n === 3 ? '3 o más' : n}</button>`).join('')}</div>`);
  pintaG(`${ultG()}<h2>Mando acabado</h2><p>${b.ronda === 1 ? 'Los objetivos empiezan a puntuar en la ronda 2. ' : ''}Si ${nom} quiere usar algo de esta fase, está abajo, en «Habilidades y estratagemas».</p>${sigueG()}`);
}
const notaMov = i => { const u = S.bat.u[i], t = turnoDe(), a = F.get(u.f)?.modelos?.[0]?.M; return [a && `mueve ${/"/.test(a) ? a : a + '"'}`, u.av.startsWith(t + '|') && `avanza ${u.av.split('|')[1]}" más`, u.ret === t && 'retrocede', u.lleg === t && 'llega de reservas', u.des === t && 'ha desembarcado'].filter(Boolean).join(', '); };
function muevoG(j, J, nom) {
  const b = S.bat, i = S.gu; if (i != null && b.u[i]?.j === j) return pintaG(`<h2>${esc(nomEsc(b.u, i))}</h2><p class="nota">${esc(notaMov(i))}</p><h3>Avanza: tira 1 dado</h3><p>Lo que saque se suma a su movimiento. Este turno no carga, y solo dispara con armas de Asalto.</p>${nums('av', 1, 6)}<button data-g="av" data-v="0">Que tire la app</button><h3 style="margin-top:20px">O hace otra cosa</h3><div class="ops">${opB('mv', 'ret', 'Retrocede', 'Sale del combate. Este turno no dispara ni carga', `aria-pressed="${b.u[i].ret === turnoDe()}"`)}${b.ronda > 1 ? opB('mv', 'lleg', 'Llega de reservas', 'A 6" del borde y a más de 8" de los enemigos', `aria-pressed="${b.u[i].lleg === turnoDe()}"`) : ''}${opB('mv', 'des', 'Desembarca de un transporte', '', `aria-pressed="${b.u[i].des === turnoDe()}"`)}</div>${barraG('nou')}`);
  pintaG(`${ultG()}<h2>${nom}, mueve tus unidades</h2><p>Mueve normal las que quieras, sin tocar nada. Si alguna <b>avanza</b>, <b>retrocede</b>, <b>llega de reservas</b> o <b>desembarca</b>, tócala.</p>${unisG(suyasG(j), 'uni', notaMov)}${sigueG('Ya he movido: pasar a disparo')}`);
}
const chocaA = i => S.bat.u[i].av.startsWith(turnoDe() + '|'), retG = i => S.bat.u[i].ret === turnoDe();
function cargoG(j, J, nom) {
  const b = S.bat, i = S.gu, t = turnoDe(); if (i != null && b.u[i]?.j === j) {
    const n = S.gc; if (n) return pintaG(`${banda('Carga', nomEsc(b.u, i))}<div class="cif"><div><b>${n}"</b><small>puede mover</small></div></div><h2>¿Llega hasta el enemigo?</h2><p>Tiene que acabar trabada con todos los que ha elegido.${n === 2 ? ' Con un doble 1 no llega.' : ''}</p><div class="ops dos">${opB('llega', 1, 'Sí, ha llegado')}${opB('llega', 0, 'No llega')}</div>`);
    return pintaG(`${banda(`Tira ${nom}`, nomEsc(b.u, i))}<h2>Tira 2 dados para cargar</h2><p>La suma son las pulgadas que puede mover. El enemigo tiene que estar a 12" o menos.${chocaA(i) || retG(i) ? ' <b>Ha avanzado o retrocedido: solo puede cargar si una regla lo permite.</b>' : ''}</p><h3>¿Cuánto suman?</h3>${nums('cg', 2, 12)}<button data-g="cg" data-v="0">Que tire la app</button>${barraG('nou')}`);
  }
  const l = suyasG(j).filter(i => b.u[i].cint !== t && !haCargado(i)), no = i => +(chocaA(i) || retG(i)); pintaG(`${ultG()}<h2>${nom}, ¿quién carga?</h2><p>Toca una unidad con un enemigo a 12" o menos.</p>${unisG(l.sort((a, c) => no(a) - no(c)), 'uni', i => chocaA(i) ? 'ha avanzado' : retG(i) ? 'ha retrocedido' : '')}${sigueG('Nadie más carga: pasar a combate')}`);
}
// Disparo y combate: quién, a quién, armas, situación y a tirar
function atacoG(j, J, nom) {
  const b = S.bat, d = b.fase === 2, vale = (i, x) => b.u[i] && x(b.u[i].j) && cabeza(b.u, i) && lista(F.get(b.u[i].f)); let p = S.cbp || 0; if (p && !vale(S.atU, x => x === j) || p > 1 && !vale(S.deU, x => esRival(j, x))) p = S.cbp = 0; if (b.me && (!p || p === 1)) return atacoM(j, J, nom);
  if (!p) {
    const l = suyasG(j).filter(i => tiene(b.u, i, d ? 'd' : 'c')), ya = i => b.u[i].hecho === marca(), orden = i => (ya(i) ? 4 : 0) + (d ? retG(i) ? 2 : 0 : haCargado(i) ? 0 : 1), sig = sigueJ(j), otros = !d && b.j.map((_, k) => k).filter(k => k !== j && enPie(b, k));
    return pintaG(`${ultG()}<h2>${nom}, ¿quién ${d ? 'dispara' : 'combate'}?</h2><p>${d ? 'Toca una unidad que vea a su objetivo y lo tenga a alcance.' : `Primero combaten las que han cargado, y os vais alternando. Toca una unidad trabada${l.some(haCargado) ? '; arriba, las que han cargado' : ''}.`}</p>${unisG(l.sort((a, c) => orden(a) - orden(c)), 'at', i => [ya(i) && (d ? 'ya ha disparado' : 'ya ha combatido'), !d && haCargado(i) && 'ha cargado', d && retG(i) && 'ha retrocedido', d && chocaA(i) && 'ha avanzado: solo Asalto'].filter(Boolean).join(', '))}${l.length ? '' : `<p class="tir">No le quedan unidades que puedan ${d ? 'disparar' : 'combatir'}.</p>`}${otros?.length ? `<h3>¿Le toca a otro?</h3><div class="fila">${otros.map(k => `<button data-g="cj" data-v="${k}">${esc(b.j[k].nom)}</button>`).join('')}</div>` : ''}${sigueG(d ? 'Nadie más dispara: pasar a carga' : `Nadie más combate: ${sigT().toLowerCase().replace(/^turno de .*/, () => sigT())}`)}`);
  }
  const nA = nomEsc(b.u, S.atU);
  if (p === 1) return pintaG(`<h2>¿A quién ${d ? 'dispara' : 'ataca'} ${esc(nA)}?</h2>${rivales(j).map(k => { const l = suyasG(k); return l.length ? `<h3>${esc(b.j[k].nom)}</h3>${unisG(l, 'de')}` : ''; }).join('')}${barraG('ant')}`);
  const X = trozos(), hay = X.pacto || X.situ || X.man || X.est, nD = nomEsc(b.u, S.deU), v = versus(nA, nD) + (b.me ? notaA() : ''); if (p === 3 && !hay) p = S.cbp = 4;
  if (p === 'm') return pintaG(`<h2>Heridas mortales</h2>${v}${mortalesHTML(X.sc, 1)}<h3>Cómo queda</h3>${escuadra(b.u, S.deU).map(i => estadoU(b.u[i])).join('')}${barraG('ant')}`, 1);
  if (p === 2) return pintaG(`<h2>¿Con qué armas?</h2>${v}<section class="lado">${X.armas}</section><div class="ops">${opB('mort', '', 'Heridas mortales', especiales(X.sc).length ? esc(especiales(X.sc).map(x => x.n).join(', ')) : 'Las que haga una regla')}</div>${barraG('ant', 'sig', 'Siguiente', !X.P.ps.length)}`, 1);
  if (p === 3) return pintaG(`<h2>¿Se cumple algo de esto?</h2>${v}<p class="nota">Marcad solo lo que pase en la mesa.</p>${X.pacto}${X.situ}${X.man}${X.est}${barraG('ant', 'sig')}`, 1);
  pintaG(`<h2>Todo listo</h2>${v}<div class="accion"><p id="prev"></p><button id="tirar">${enLin() ? 'Que la app tire lo mío' : 'Que la app tire todo'}</button></div>${X.calc}${X.auto}${X.mas}<div class="cbn"><button data-g="ant">Atrás</button><button class="pri" id="guiado">Empezar a tirar</button></div>`, 1); prev();
}

// ---- Lo que se toca
function pulsaG(d) {
  const k = d.g, v = d.v, G = S.gp, P = S.pre, b = S.bat, ve = () => { persistir(); red(); scrollTo(0, 0); };
  if (k === 'todo') { S.todo = !S.todo; S.gp = null; S.gx = ''; S.atJ = b?.turno ?? 0; return ve(); } if (k === 'suelto') { location.hash = 'combate'; return; }
  if (/^m[A-Z]/.test(k)) return pulsaMe(d, ve); if (k === 'reto') { S.gp = { p: 'reto', n: 2, dado: [] }; return ve(); } if (/^(reta|dun|dpasa|dmo|revan|otrau)$/.test(k)) return pulsaD(d, ve);
  if (k === 'nueva') { S.gp = { p: 'n', n: 2, modo: 'ind', bd: [0, 1, 0, 1, 0, 1], dado: [] }; P.j = [S.yo]; P.e = []; P.sin = [[]]; P.cmd = []; return ve(); }
  if (!b) {
    if (!G) return; const l = pasosG(G), i = l.indexOf(G.p), ir1 = () => { G.p = l[Math.min(l.length - 1, i + 1)]; ve(); };
    if (k === 'atras') { if (G.p === 'dados' && G.dado.some(x => x?.length)) { G.dado = []; return ve(); } if (i < 1) S.gp = null; else G.p = l[i - 1]; return ve(); } if (k === 'sig') return ir1();
    if (k === 'n') { G.n = +v; P.j = P.j.filter(Boolean).slice(0, G.n); P.e = []; P.sin = Array.from({ length: G.n }, () => []); P.cmd = Array(G.n).fill(null); G.dado = []; return ir1(); }
    if (k === 'quien' || k === 'invitado') { let id = v; if (k === 'invitado') { const n = $('#g-nom').value.trim(); if (!n) return aviso('Escribe un nombre'); id = jugadores().find(x => norm(x.nom) === norm(n))?.id || '~' + n.replace(/[<>]/g, ''); } P.j = P.j.filter(Boolean); if (P.j.includes(id)) { if (k === 'quien') P.j = P.j.filter(x => x !== id); } else if (P.j.length < G.n) P.j.push(id); P.e = []; P.sin = Array.from({ length: G.n }, () => []); P.cmd = Array(G.n).fill(null); G.dado = []; persistir(); return red(); }
    if (k === 'modo') { G.modo = v; persistir(); return red(); } if (k === 'eq') { G.bd[+v] = 1 - G.bd[+v]; persistir(); return red(); } if (k === 'tam') { P.tam = +v; return ir1(); }
    if (k === 'ej') { P.e[d.j] = v; P.sin[d.j] = []; P.cmd[d.j] = null; persistir(); return red(); }
    if (k === 'dado') { const q = faltaD(G); if (q >= 0) G.dado[q].push(+v || D6()); return ve(); } return;
  }
  if (k === 'ej' && b.me) { P.e[d.j] = v; P.sin[d.j] = []; P.cmd[d.j] = null; persistir(); return red(); }
  const sube = () => { subirBat(); ve(); }, us = b.u, t = turnoDe(), i = S.gu;
  if (k === 'ver') { S.gx = v; return ve(); } if (k === 'apunto') { S.apunto = b.id; return ve(); }
  if (k === 'her') { if (enLin() && !puedoM(us[+v].j)) return; const u = us[+v], y = vivas(u); heridaU(u, +d.d); if (y && !vivas(u) && b.j.length === 2) u.por = 1 - u.j; subirBat(); return red(); }
  if (k === 'hecho') { okG(v); return sube(); } if (k === 'fase') { if (b.me) { const j = quienG(); if (!puedoM(j)) return; if (b.cola.length) { b.cola.sort((x, y) => us[x.de].j - us[y.de].j); b.cs = 1; sigC(); return sube(); } if (b.fase === 4) { okG('np' + j); const z = tocaC(); if (z !== j && !b.gv.l.includes('np' + z)) { b.gv.cj = z; S.gu = null; S.cbp = 0; if (b.u.some((u, i) => u.j === z && enMesa(i) && cabeza(us, i) && u.hecho !== marca() && tiene(us, i, 'c') && trabM(i))) return sube(); } } } return sigFase(); }
  if (k === 'ac') { const x = suyasG(b.turno).find(i => (us[i].acob || merma(us, i).mitad) && us[i].chq !== marca()); if (x == null) return; const ok = +v >= ldDe(us, x); for (const z of escuadra(us, x)) Object.assign(us[z], { acob: !ok, chq: marca() }); anotaLog(`${nomEsc(us, x)} saca ${v}: ${ok ? 'aguanta' : 'acobardada'}`); return sube(); }
  if (b.me && k === 'uni') { S.gu = +v; S.gt = -1; S.solo = false; miraM(+v, 1.8); return ve(); }
  if (k === 'uni') { S.gu = +v; S.gc = 0; return ve(); } if (k === 'nou') { S.gu = null; S.gc = 0; return ve(); }
  if (k === 'av') { const n = +v || D6(); for (const z of escuadra(us, i)) { us[z].av = `${t}|${n}`; us[z].ret = ''; } anotaLog(`${nomEsc(us, i)} avanza: ${n}" más de movimiento`); S.gu = null; return sube(); }
  if (k === 'mv') { const c = us[i][v === 'lleg' ? 'lleg' : v] === t ? '' : t; for (const z of escuadra(us, i)) { us[z][v] = c; if (v === 'ret') us[z].av = ''; } if (c) anotaLog(`${nomEsc(us, i)} ${{ ret: 'retrocede', lleg: 'llega de reservas', des: 'desembarca' }[v]}`); S.gu = null; return sube(); }
  if (k === 'cg') { S.gc = +v || D6() + D6(); return ve(); }
  if (k === 'llega') { for (const z of escuadra(us, i)) { us[z].cint = t; if (+v) us[z].carg = t; } anotaLog(`${nomEsc(us, i)} ${+v ? 'carga y llega' : `saca ${S.gc}" y no llega`}`); S.gu = null; S.gc = 0; return sube(); }
  if (k === 'cj') { okG().cj = +v; S.atJ = +v; S.cbp = 0; return sube(); }
  if (k === 'at') { S.atJ = us[+v].j; ponU(0, +v); S.cbp = 1; return ve(); } if (k === 'de') { ponU(1, +v); if (b.me) ctxM(S.atU, S.deU); S.cbp = 2; return ve(); }
  if (k === 'mort') { S.cbp = 'm'; S.mres = null; return ve(); }
  if (k === 'ant' || k === 'sig') { if (S.cbp === 'm') { S.mres = null; S.cbp = vivas(us[S.deU]) || escuadra(us, S.deU).some(z => vivas(us[z])) ? 2 : 0; return ve(); } const X = trozos(), hay = X.pacto || X.situ || X.man || X.est, p = S.cbp || 0; S.cbp = k === 'sig' ? p === 2 && !hay ? 4 : p + 1 : p === 4 && !hay ? 2 : Math.max(0, p - 1); return ve(); }
}
