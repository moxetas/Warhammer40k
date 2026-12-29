// ---- Unidad contra unidad, por pantallas: una cosa que hacer en cada una. S.cbp es la pantalla (0 a 4, o 'm': heridas mortales)
// Con el ataque empezado (S.tir) hay una pantalla por tirada: quién tira, cuántos dados, qué tiene que sacar y por qué
let atrasT = [];
const lineasT = T => T.log.flatMap(g => g.l.map(x => ({ ...x, arma: g.arma }))), enCb = T => !!T && (T.bat ? guiada() : aqui() === 'combate'), quitaN = (T, t) => t.replace(/^.*? (tiran? )/, (_, a) => May(a));
const caeA = u => u.g.some((g, z) => g.h || g.v !== partes(F.get(u.f), u.n)[z]) || u.usado.length > 0;
const tomaM = (n, t, s) => `<button data-cb="n" data-v="${n}">${t ?? n}${s ? `<small>${s}</small>` : ''}</button>`;
// Los números que se pueden tocar. Si son demasiados, se escribe
const numsHTML = (min, max) => max - min > 40 ? `<div class="fila"><label class="crece">Escribe el número, de ${min} a ${max}<input id="cb-n" type="number" inputmode="numeric" min="${min}" max="${max}"></label><button class="pri" data-cb="esc" style="align-self:flex-end">Apuntar</button></div>` : `<div class="nums">${Array.from({ length: max - min + 1 }, (_, i) => tomaM(min + i)).join('')}</div>`;
const barraCb = (at, sig, txt = 'Siguiente', no) => `<div class="cbn">${at ? `<button data-cb="${at}">Atrás</button>` : ''}${sig ? `<button class="pri" data-cb="${sig}" ${no ? 'disabled' : ''}>${txt}</button>` : ''}</div>`;
const versus = (a, b) => `<p class="vs"><b>${esc(a)}</b><span>contra</span><b>${esc(b)}</b></p>`;

function pantallas() {
  const T = S.tir; pintado = clave(T); if (T && !T.bat) return main.innerHTML = `<div class="cb">${T.ve ? hechoCb(T) : T.fin ? finCb(T) : tiraCb(T)}</div>`;
  atrasT = []; const X = trozos(), { sc, P, pega } = X, { us } = sc, hay = X.pacto || X.situ || X.man || X.est, l = [0, 1, 2, ...(hay ? [3] : []), 4]; let p = S.cbp ?? 0; if (p === 3 && !hay) p = 4; if (p !== 'm' && !l.includes(p)) p = 0; S.cbp = p;
  const i = l.indexOf(p), nA = nomEsc(us, 0), nD = nomEsc(us, 1), q = ['¿Quién ataca?', '¿A quién ataca?', '¿Cómo ataca?', '¿Se cumple algo de esto?', 'Todo listo'];
  if (p === 'm') return main.innerHTML = `<div class="cb"><p class="cbp">Combate suelto</p><h2>Heridas mortales</h2>${versus(nA, nD)}<p class="nota">Tira quien ataca. El que defiende solo puede pararlas con No hay dolor, si lo tiene.</p>${mortalesHTML(sc, 1)}<section class="ed"><h3>Cómo queda ${esc(nD)}</h3>${escuadra(us, 1).map(k => filaU(us, k)).join('')}</section>${barraCb('cómo')}</div>`;
  const dano = m => { const Q = plan({ ...sc, modo: m }); return { n: Q.ps.length, d: Q.bl.g.some(g => g.n) ? Q.ps.reduce((s, x) => s + cadena(x, Q.bl).dano, 0) : 0 }; };
  const cuerpo = [
    () => eligeCb(0, X.at), () => eligeCb(1, X.de),
    () => `<div class="ops">${[['c', 'Combate', 'Cuerpo a cuerpo, trabados'], ['d', 'Disparo', 'A distancia, con sus armas']].map(([k, t, s]) => { const x = dano(k); return `<button data-modo="${k}" aria-pressed="${S.modo === k}"><b>${t}</b><small>${x.n ? `${s}. Lo normal: ${num(x.d)} de daño` : 'No lleva armas de este tipo'}</small></button>`; }).join('')}<button data-cb="mort"><b>Heridas mortales</b><small>${especiales(sc).length ? esc(especiales(sc).map(x => x.n).join(', ')) : 'Apuntar las que haga una regla'}</small></button></div><section class="lado"><h3>Con qué armas</h3>${X.armas}</section>`,
    () => `<p class="nota">Marcad solo lo que pase en la mesa. Lo demás ya lo cuenta la app.</p>${X.pacto}${X.situ}${X.man}${X.est}`,
    () => `<div class="accion"><p id="prev"></p><button id="tirar">Que la app tire todo</button></div>${X.calc}${X.auto}${X.mas}`][p]();
  main.innerHTML = `<div class="cb"><p class="cbp">Combate suelto · Paso ${i + 1} de ${l.length}</p><div class="av" aria-hidden="true">${l.map((_, k) => `<i class="${k <= i ? 'ya' : ''}"></i>`).join('')}</div><h2>${q[p]}</h2>${p > 1 ? versus(nA, nD) : ''}${cuerpo}${p < 4 ? barraCb(i ? 'ant' : '', 'sig') : '<div class="cbn"><button data-cb="ant">Atrás</button><button class="pri" id="guiado">Empezar a tirar</button></div>'}
  ${p ? '' : `<details class="ed" style="margin-top:18px"><summary>Solo quiero tirar unos dados</summary><div class="fila"><label style="width:110px">Dados<input id="ds-n" inputmode="numeric" value="${S.ds?.n || 1}"></label><label style="width:130px">Éxito con<select id="ds-x">${[2, 3, 4, 5, 6].map(x => `<option value="${x}" ${(S.ds?.x || 4) === x ? 'selected' : ''}>${x}+</option>`).join('')}</select></label><button id="dsueltos" style="align-self:flex-end">Tirar</button></div><div id="dsres" aria-live="polite"></div></details>`}</div>`;
  if (p === 4) prev();
}
// Elegir una unidad: las del ejército, con su foto; de una facción entera o de todas, en una lista
function eligeCb(l, resto) {
  const E1 = S.libE[l], e = E1 && E1[0] !== '@' && E.get(E1), us = e ? [...new Set(e.unidades.map(u => u.f))].map(f => F.get(f)).filter(lista) : [];
  return `<label>Ejército<select data-le="${l}">${opEj(E1)}</select></label>${e ? `<div class="unis" role="group" aria-label="Unidad">${us.map(f => `<button data-cb="uni" data-l="${l}" data-v="${esc(f.id)}" aria-pressed="${S.lib[l].f === f.id}">${miniF(f)}<span><b>${esc(f.nombre)}</b><small>${uno(deEj(E1, f.id).n, 'miniatura', 'miniaturas')}</small></span></button>`).join('')}</div>` : `<label style="margin-top:8px">Unidad<select data-lf="${l}">${opciones(E1, S.lib[l].f)}</select></label>`}<section class="lado ${l ? 'def' : ''}"><h3>${esc(F.get(S.lib[l].f).nombre)}</h3>${resto}${escuadra(S.lib, l).some(k => caeA(S.lib[k])) ? '<button data-cb="enteras" class="modo">Ponerlas enteras otra vez</button>' : ''}</section>`;
}
// ---- Las tiradas
// Los daños apuntados uno a uno: cómo queda la unidad con ellos y si hace falta alguno más
function vanD(T) {
  const e = T.e, m = Motor.copia(T.m), l = T.dl || [], q = e.paso === 4 ? e.pasan : e.mort, i = Motor.toca(m, e.ord); for (const x of l) { const k = Motor.toca(m, e.ord); if (k >= 0) Motor.quita(m, k, x); }
  return { m, q, k: Motor.toca(m, e.ord), fin: l.length >= q || !(e.paso === 4 ? m.g[i].v : Motor.vivas(m)) };
}
// Lo que se pregunta ahora: número de dados, lo que hace falta, y las respuestas posibles
function preguntaCb(T) {
  const p = T.ps[T.gi], e = T.e, nd = n => n === 1 ? 'dado' : 'dados'; if (/^(cola|est)$/.test(T.pre)) return {};
  if (T.pre === 'pacto') { const l = ldDe(T.us, T.at); return { a: '2D6', at: 'dos dados sumados', b: l, bt: 'o más', q: '¿Cuánto suman los dos dados?', r: [2, 12] }; }
  if (T.pre === 'mortal') return { a: '1D3', at: 'un dado, entre dos', b: 'D3', bt: 'heridas', q: `¿Cuántas heridas mortales sufre${saDe(T.us, T.at) ? ', sin contar las paradas' : ''}?`, r: [saDe(T.us, T.at) ? 0 : 1, 3] };
  if (T.pre === 'riesgo') { const [n, mal] = rieT(T)[0]; return { a: n, at: nd(n), b: mal > 1 ? '1 y 2' : '1', bt: 'salen mal', q: mal > 1 ? '¿Cuántos 1 y 2 han salido?' : '¿Cuántos 1 han salido?', r: [0, n] }; }
  if (e.paso === 0) { const A = sumaD(p.A, p.rapid), f = p.area + p.aMas, max = p.n * (tope(p.A) + tope(p.rapid) + f); return { a: p.n > 1 ? `${p.n} × ${A}` : A, at: f ? `y ${f} más ${p.n > 1 ? 'cada una' : ''}` : 'ataques', b: '', q: '¿Cuántos ataques salen en total?', r: [Math.min(max, p.n * Math.max(1, f + 1)), max] }; }
  if (e.paso === 1) return { a: e.at, at: nd(e.at), b: Math.min(p.necH, p.critH) + '+', bt: 'para impactar', q: '¿Cuántos impactan?', r: [0, e.at], cr: (p.sost || p.letal) && p.critH < 7 ? p.critH : 0 };
  if (e.paso === 2) return { a: e.imp, at: nd(e.imp), b: Math.min(p.necW, p.critW) + '+', bt: 'para herir', q: '¿Cuántos hieren?', r: [0, e.imp], cr: p.dev ? p.critW : 0 };
  if (e.paso === 3) { const G = p.gs[Motor.toca(T.m, e.ord)]; return { a: e.her, at: nd(e.her), b: G.sv + '+', bt: G.inv ? 'invulnerable' : 'para salvarse', q: '¿Cuántos se salvan?', r: [0, e.her] }; }
  const v = vanD(T), G = p.gs[v.k], sa = e.paso === 5 ? G.SAM : G.SA, fix = fijo(p.D) && fijo(p.fusion), red = x => G.red === 'mitad' ? Math.ceil(x / 2) : G.red ? Math.max(1, x - 1) : x, suma = red((tope(p.D) || 0) + tope(p.fusion) + p.dMas), van = v.q - (T.dl?.length || 0), her = `Herida ${(T.dl?.length || 0) + 1} de ${v.q}. `;
  if (fix && suma === 1 && sa) return { def: 1, sa, a: van, at: nd(van), b: sa + '+', bt: 'No hay dolor', q: '¿Cuántas para?', r: [0, van], junto: 1 };
  const pts = fix ? suma : T.dt; if (sa && pts != null) return { def: 1, sa, a: pts, at: nd(pts), b: sa + '+', bt: 'No hay dolor', q: `${v.q > 1 ? her : ''}¿Cuántos puntos de daño para?`, r: [0, pts], pts };
  return { a: v.q > 1 ? `${v.q} × ${esc(sumaD(p.D, p.fusion, p.dMas))}` : esc(sumaD(p.D, p.fusion, p.dMas)), at: 'de daño', b: '', q: `${v.q > 1 ? her : ''}¿Cuánto daño hace${G.red ? ', ya reducido' : ''}?`, r: [fix ? suma : Math.max(1, red(1 + p.dMas + (p.fusion ? 1 : 0))), suma], sa };
}
const PASOST = ['Ataques', 'Impactar', 'Herir', 'Salvar', 'Daño', 'Daño'];
// Los motivos se calculan al empezar, con lo que ha marcado quien ataca, y van con el ataque: así salen iguales en todos los móviles
function guardaPq(T, sc) {
  try { const P = plan(sc), l = T.ps.map(p => P.bl.g.map((_, i) => porques(sc, P, p, cadena(p, P.bl), i).map(x => [...x]))); T.pq = JSON.stringify(l).length < 24000 ? l : l.map(x => x.slice(0, 1)); } catch { T.pq = []; }
}
function porqueT(T) { const e = T.e, p = T.ps[T.gi], l = T.pq?.[T.gi]; if (T.pre || !l || !p) return []; const i = Math.max(0, Motor.toca(T.m, e.ord || Motor.orden(T.m, p.prec))); return (l[i] || l[0] || [])[Math.min(e.paso, 4)] || []; }
const deT = (def, T) => T.bat ? S.bat.j[T.us[def ? T.de : T.at].j].nom : def ? 'quien defiende' : 'quien ataca', vaT = (def, T) => `<p class="quient ${def ? 'def' : ''}"><small>Tira ${esc(deT(def, T))}</small><b>${esc(def ? T.nD : T.nA)}</b></p>`;
const avT = T => T.pre ? '' : `<div class="fas">${PASOST.slice(0, 5).map((n, k) => `<span class="${k === Math.min(T.e.paso, 4) ? 'es' : k < T.e.paso ? 'ya' : ''}">${n}</span>`).join('')}</div>`;
const dadosL = l => l.map(x => `<div class="sale"><h3>${esc(x.titulo)}</h3>${x.dados?.length ? caras(x.dados, x.mal) : ''}<p>${esc(x.texto)}</p></div>`).join('');
function tiraCb(T) {
  const D = pasoD(), Q = preguntaCb(T), n0 = T.vis ?? 0, l = lineasT(T).slice(n0), cr = T.cr, def = D.def || Q.def, pq = porqueT(T);
  const dan = T.dif && !T.pre && T.e.paso > 3 && !Q.def, tit = dan ? 'Tira el daño y No hay dolor' : Q.def ? 'Tira No hay dolor' : quitaN(T, D.X[0]), tx = dan && !soloMT(T) ? 'La app tira a la vez el daño del ataque y tu No hay dolor.' : Q.def ? `Cada <b>${Q.sa}+</b> para ${Q.junto ? 'una herida' : '1 punto de daño'}.` : D.X[1];
  return `${avT(T)}<p class="nota">${esc(D.arma)}</p>${T.fa === 2 ? loTirado(T, lineasT(T).length === T.n1) : ''}${l.length && !(T.fa === 2 && T.vj !== soyJ(S.bat)) ? `<details class="acaba"><summary>${esc(l.at(-1).titulo)}: ${esc(l.at(-1).texto)}</summary>${dadosL(l)}</details>` : ''}${vaT(def, T)}<h2>${tit}</h2>
  <div class="cif"><div><b>${Q.a}</b><small>${Q.at}</small></div>${Q.b !== '' ? `<div><b>${Q.b}</b><small>${Q.bt}</small></div>` : ''}</div>${/Repetid|Podéis repetir/.test(tx) ? `<p><b>${tx.match(/(Repetid|Podéis repetir)[^.]*\./)[0]}</b></p>` : ''}
  ${cr != null ? `<div class="resp"><h3>De esos ${cr}, ¿cuántos son ${Q.cr === 6 ? 'un 6' : `${Q.cr} o más`}?</h3>${numsHTML(0, cr)}</div>` : soloMT(T) || S.cbm && !soloAT(T) || T.dt != null || T.dl?.length ? `<div class="resp"><h3>${Q.q}</h3>${numsHTML(...Q.r)}</div>${soloMT(T) || T.dt != null || T.dl?.length ? '' : '<button data-cb="app">Que tire la app</button>'}` : dan || soloAT(T) ? '<div class="ops"><button data-cb="app"><b>Tirar</b></button></div>' : `<div class="ops dos"><button data-cb="mano"><b>Tiro mis dados</b><small>Y toco lo que ha salido</small></button><button data-cb="app"><b>Que tire la app</b><small>Enseña los dados</small></button></div>`}
  ${pq.length ? `<div class="pqt"><b>Por qué</b><ul>${pq.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}<p>${tx}</p>${D.pie.replace('<p>', '<p class="nota">')}<div class="cbn">${atrasOK(T) ? '<button data-cb="tant">Atrás</button>' : ''}${soloMT(T) ? '' : `<button data-cb="resto">${soloAT(T) ? T.dif ? 'Tirar el resto de lo mío' : 'Tirar el resto' : T.dif ? 'La app tira el resto de lo mío' : 'La app tira el resto'}</button>`}</div>`;
}
// Lo que acaba de salir, y a quién le toca ahora
function hechoCb(T) {
  const l = lineasT(T).slice(T.vis ?? 0), D = T.fin ? null : pasoD(), Q = D && preguntaCb(T);
  return `<p class="cbp">${esc(l[0]?.arma || '')}</p><h2>Ha salido esto</h2>${dadosL(l)}<p class="nota">En blanco, los que valen. Con otro color, los críticos o las heridas que entran.</p>${D ? `<div class="ahoraT"><small>Ahora</small><b>${Q.def ? `${esc(May(deT(1, T)))} tira No hay dolor` : D.X[0]}</b></div>` : ''}${barraCb(T.dif || soloAT(T) ? '' : 'tant', 'visto', D ? 'Siguiente' : 'Ver el resultado')}`;
}
function finCb(T) {
  const b = Motor.vivas(T.m0) - Motor.vivas(T.m), q = quedan(T), va = escuadra(T.us, T.at).some(i => vivas(T.us[i]));
  return `<p class="cbp">Resultado</p>${(T.bat ? versusU(T.us, T.at, T.de, T.nA, T.nD) : versus(T.nA, T.nD))}<p class="vere">${!q ? Motor.vivas(T.m0) > 1 ? 'Unidad destruida' : 'Destruido' : b ? bajasT(b) : T.m.dano ? 'Herida, pero en pie' : 'Sin daño'}</p><p>${T.m.dano} de daño${q ? `. Quedan: ${esc(q)}` : ''}.${va ? '' : ' <b>Quien atacaba también ha caído.</b>'}</p>
  ${T.cae ? '<p><b>Ha caído un Señor de la Guerra.</b></p>' : ''}${T.bat ? `<h3>Así quedan</h3>${T.toca.filter(i => T.us[i].j === T.us[T.de].j || !va).map(i => estadoU(T.us[i], 0, T.bat ? i : -1)).join('')}` : `<h3>¿Y ahora?</h3><div class="ops">${q && va ? `<button data-cb="cambio"><b>Le toca atacar a ${esc(T.nD)}</b><small>Con las bajas ya quitadas</small></button><button data-cb="otra"><b>${esc(T.nA)} ataca otra vez</b><small>Con las bajas ya quitadas</small></button>` : ''}<button data-cb="igual"><b>Repetir este ataque</b><small>Como estaba antes de tirar</small></button><button data-cb="nuevo"><b>Otro combate</b><small>Elegir unidades, todas enteras</small></button></div>`}
  <details class="ed" style="margin-top:16px"><summary>Todas las tiradas</summary>${T.log.map(g => `<h3 style="margin-top:14px">${esc(g.arma)}</h3>${dadosL(g.l)}`).join('')}</details><div class="cbn">${T.dif || soloAT(T) ? '' : `<button data-cb="tant">${T.bat ? 'Deshacer' : 'Atrás'}</button>`}${T.bat ? `<button class="pri" data-cb="sigb">Seguir</button>` : ''}</div>`;
}
// Pone como atacante a quien defendía, con sus bajas
function giraLib() { const o = u => ({ ...u, j: 1 - u.j, con: u.con >= 0 ? 1 - u.con : u.con }), [a, b, ...r] = S.lib; S.lib = [b, a, ...r].map(o); S.libE = [S.libE[1], S.libE[0]]; }
function sigueT(f, app) { if (!alDia()) return; const T = S.tir; atrasT.push(structuredClone(T)); if (atrasT.length > 60) atrasT.shift(); T.vis = lineasT(T).length; f(T); delete T.cr; T.ve = !!app; if (T.dif) T.vj = soyJ(S.bat); pon(); }
// Un número tocado: la respuesta a la pregunta de esta pantalla
function dicho(n) {
  if (!alDia() || S.tir.fin) return; const T = S.tir, e = T.e, Q = preguntaCb(T); const guarda = () => atrasT.push(structuredClone(T)), sin = v => sigueT(() => { delete T.dl; delete T.dt; anota(v); });
  if (T.cr != null) { const ok = T.cr; return sigueT(() => { delete T.cr; anota(String(ok), n); }); }
  if (Q.cr && n) { guarda(); T.cr = n; return pon(); }
  if (T.pre || e.paso < 4) return sin(String(n));
  if (Q.junto) return sin([...(T.dl || []), ...Array(n).fill(0), ...Array(Q.a - n).fill(1)].join(' '));
  if (Q.sa && Q.pts == null) { guarda(); T.dt = n; return pon(); }
  const l = [...(T.dl || []), Q.pts != null ? Q.pts - n : n]; if (vanD({ ...T, dl: l }).fin) return sin(l.join(' ')); guarda(); T.dl = l; delete T.dt; pon();
}
// Los dados de la batalla mandan en sus ataques; en el combate suelto se puede de las dos formas
const soloAT = T => !!T?.bat && soloA(), soloMT = T => !!T?.bat && soloM();
function pulsaCb(d) {
  if (/^(n|esc|mano)$/.test(d.cb) && soloAT(S.tir) || /^(app|resto)$/.test(d.cb) && soloMT(S.tir) || d.cb === 'tant' && S.tir?.bat && !atrasOK(S.tir)) return;
  const T = S.tir, k = d.cb, a = arr([0, 1, 2, 3, 4]), va = p => { S.cbp = p; red(); scrollTo(0, 0); };
  if (k === 'n') return dicho(+d.v); if (k === 'esc') { const x = $('#cb-n'), n = +x.value; return x.value === '' || !Number.isInteger(n) || n < +x.min || n > +x.max ? aviso(`Tiene que ser un número de ${x.min} a ${x.max}`) : dicho(n); }
  if (k === 'mano') { S.cbm = true; persistir(); return pon(); } if (k === 'app') { S.cbm = false; return sigueT(tiraPaso, 1); } if (k === 'resto') return sigueT(t => { delete t.dl; delete t.dt; restoT(); });
  if (T?.dif) {
    if (k === 'visto') { S.vt = clave(T); red(); return scrollTo(0, 0); }
    if (k === 'tant') { if (!alDia() || !atrasOK(T)) return; if (medioT(T)) { delete T.cr; delete T.dt; delete T.dl; return pon(); } S.bat.tir = S.tir = null; S.cbp = 4; subirBat(); red(); return scrollTo(0, 0); }
    if (k === 'enc') { if (!alDia()) return; encola(); subirBat(); red(); return scrollTo(0, 0); } if (k === 'dst') { if (!alDia()) return; ponEstD(T, d.v); return pon(); } if (k === 'dsig') { if (!alDia()) return; T.pre = ''; avanza(); return pon(); }
    if (k === 'sigb') { S.visto = T.id; S.tir = null; S.cbp = 0; if (S.bat.cs && puedoM(T.us[T.de].j)) { sigC(); subirBat(); } red(); return scrollTo(0, 0); }
  }
  if (k === 'visto') { T.ve = false; return pon(); } if (k === 'sigb') { S.visto = T.id; S.tir = null; S.cbp = 0; if (S.bat.du) { if (T.us[T.at].j === S.bat.turno && S.bat.j.every((_, i) => enPie(S.bat, i))) pasaD(); } else if (S.bat.fase === 4 && T.us[T.at].j === quienG()) { okG().cj = sigueJ(T.us[T.at].j); subirBat(); } red(); return scrollTo(0, 0); }
  if (k === 'tant' && T.bat) { if (!alDia()) return; const v = T.v; if (T.antes) { vuelve(T.antes); if (T.nA0) S.nAt = T.nA0; if (S.bat.du) S.bat.turno = T.us[T.at].j; anotaLog('Se deshace el último ataque'); } S.tir = atrasT.pop() || null; if (S.tir) { S.tir.v = v; return pon(); } S.bat.tir = null; S.cbp = 4; subirBat(); red(); return scrollTo(0, 0); } if (k === 'tant') { if (T.ve || atrasT.length) S.tir = atrasT.pop() || null; else S.tir = null; if (!S.tir) S.cbp = 4; red(); return scrollTo(0, 0); }
  if (k === 'uni') { elegirL(+d.l, d.v); return red(); } if (k === 'enteras') { S.lib = S.lib.map(u => nueva(u.j, u.f, u.n, { arm: u.arm, ops: u.ops, mej: u.mej, con: u.con })); limpia(); return red(); }
  if (k === 'mort') return va('m'); if (k === 'cómo') { S.mres = null; return va(2); }
  if (k === 'igual') { S.tir = null; return va(4); }
  if (k === 'otra' || k === 'cambio') { S.lib = T.us; if (k === 'cambio') giraLib(); limpia(); S.cbp = 2; if (!tiene(S.lib, 0, S.modo)) otroModo(S.lib, 0); return va(2); }
  if (k === 'nuevo') { limpia(); S.cbp = 0; return pulsaCb({ cb: 'enteras' }), scrollTo(0, 0); }
  const x = trozos(), hay = x.pacto || x.situ || x.man || x.est, p = S.cbp ?? 0; if (k === 'sig') va(p === 2 && !hay ? 4 : Math.min(4, p + 1)); else if (k === 'ant') va(p === 4 && !hay ? 2 : Math.max(0, p - 1));
}
