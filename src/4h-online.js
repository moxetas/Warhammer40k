// ---- Combate online: retas a alguien del grupo, cada uno pone una unidad desde su móvil y os vais turnando. Es una batalla con b.du, así que usa las mismas pantallas de dados
const cabD = () => { const b = S.bat; return `<div class="gcab"><p class="cbp">Combate online${b.u.length ? ` · Asalto ${b.ronda}` : ''}${tagD()}</p></div>`; };
// Lo que pone cada uno va en su sitio (j.un), para que no choque si eligen a la vez. Con las dos, b.u
const faltaU = b => b.u.length ? [] : b.j.map((_, i) => i).filter(i => !b.j[i].un.length);
function juntaD() { const b = S.bat; if (b.u.length || faltaU(b).length || b.me && b.j.some(j => !j.dl)) return false; for (const J of b.j) { const d = b.u.length; for (const u of J.un) b.u.push({ ...structuredClone(u), con: u.con < 0 ? -1 : u.con + d, tr: u.tr < 0 ? -1 : u.tr + d }); } armaMis(b); return true; }
function retoG() {
  const l = jugadores().filter(x => x.id !== S.yo && x.id[0] !== '~');
  main.innerHTML = `<div class="cb"><p class="cbp">Combate online</p><h2>¿A quién retas?</h2>${l.length ? `<p>Le saldrá el aviso al abrir la app. Cada uno elige su unidad y tira solo sus dados.</p><label>Límite de puntos de cada unidad<select id="rlim"><option value="0">Sin límite</option>${[100, 150, 200, 300, 400, 500].map(x => `<option value="${x}">${x}</option>`).join('')}</select></label><label style="margin-top:8px">Dados<select id="rdd"><option value="1">Los tira la app</option><option value="2">Dados de verdad: cada uno apunta los suyos</option></select></label><div class="ops">${l.map(x => opB('reta', x.id, esc(x.nom))).join('')}</div>` : '<p>En tu grupo todavía no hay nadie más. Pásales el enlace desde Inicio.</p>'}${barraG('atras')}</div>`;
}
function reta(id) {
  const x = jugadores().find(y => y.id === id); if (!x) return; let a = 0, c = 0; while (a === c) { a = D6(); c = D6(); } const J = (nom, uid) => ({ nom, uid, pm: 1 }), t = a > c ? 0 : 1, lim = ent($('#rlim')?.value);
  enviar(); S.bid = Date.now().toString(36) + Math.floor(RND() * 1e6).toString(36); S.bat = limpiaB({ id: S.bid, ini: Date.now(), du: 1, dd: +$('#rdd')?.value === 2 ? 2 : 1, tam: lim, j: [J(nomJ(S.yo), S.yo), J(x.nom, id)], ronda: 1, turno: t, pri: t, ord: [t, 1 - t], fase: 2, log: [], u: [] }); S.apunto = ''; S.gp = null; S.tir = null; S.cbp = 0; S.gx = ''; S.gdj = null; S.atJ = t; limpia();
  anotaLog(`Dados para empezar: ${nomJ(S.yo)} ${a}, ${x.nom} ${c}`); subirBat(); enviar(); dondeYo(); ir(); scrollTo(0, 0);
}
// Pone la unidad elegida y a quien vaya con ella
function ponD(j, id, k) {
  const b = S.bat, e = listaD(id); if (!e || b.j[j].un.length || b.tam && ptsD(e, k) > b.tam) return; const l = e.unidades.filter(u => (u.k === k || u.con === k) && F.get(u.f)).sort((x, y) => (y.k === k) - (x.k === k)); if (l[0]?.k !== k) return;
  Object.assign(b.j[j], { ej: id, fac: e.faccion, dest: e.dest || [], casa: !!e.casa }); b.j[j].un = l.map(x => nueva(j, x.f, x.n, { k: x.k, arm: x.arm || null, ops: x.ops || null, mej: x.mejora?.n || '', con: x.k === k ? -1 : 0, sg: e.sg === x.k })); juntaD(); S.bat = limpiaB(b); S.gdj = null; anotaLog(`${b.j[j].nom} pone ${nomEsc(S.bat.j[j].un, 0)}`);
}
function eligeD(j) {
  const J = S.bat.j[j], lim = S.bat.tam, su = suyosDe(J.uid).filter(e => e.unidades.length), so = sueltos().filter(e => e.unidades.length), l = [...su, ...so]; if (!l.some(e => e.id === S.gd) && !(S.gd?.[0] === '@' && facsL().includes(S.gd.slice(1)))) { const f = U.get(J.uid)?.fac; S.gd = (suEj(J.uid)?.unidades.length ? suEj(J.uid) : su[0])?.id || (facsL().includes(f) ? '@' + f : l[0]?.id || '@' + facsL()[0]); }
  const op = x => `<option value="${esc(x.id)}" ${x.id === S.gd ? 'selected' : ''}>${esc(x.nombre)}</option>`, gr = (t, l) => l.length ? `<optgroup label="${t}">${l.map(op).join('')}</optgroup>` : '', nv = S.gd[0] === '@', e = nv ? null : E.get(S.gd); if (!nv) S.mtj = null;
  pintaG(`<h2>${esc(J.nom)}, elige tu unidad</h2>${lim ? `<p>Hasta <b>${mil(lim)} puntos</b>.</p>` : ''}<label>De qué facción o lista<select id="gd">${gr('Mis listas', su)}${porFam(facsL(), x => `<option value="@${esc(x)}" ${'@' + x === S.gd ? 'selected' : ''}>${esc(x)}</option>`)}${gr('Listas de ejemplo', so)}</select></label>${nv ? montaD(j, lim) : `<div class="unis">${(e?.unidades || []).filter(u => !e.unidades.some(x => x.k === u.con) && lista(F.get(u.f))).map(u => { const c = e.unidades.filter(x => x.con === u.k), p = ptsD(e, u.k); return `<button data-g="dun" data-j="${j}" data-v="${esc(u.k)}" ${lim && p > lim ? 'disabled' : ''}>${miniF(F.get(u.f))}<span><b>${esc([u, ...c].map(x => nomF(x.f)).join(' + '))}</b><small>${uno(u.n, 'miniatura', 'miniaturas')} · ${mil(p)} puntos${lim && p > lim ? ' · No cabe' : ''}</small></span></button>`; }).join('')}</div>`}<button id="salirB" style="margin-top:14px">Salir</button>`, 1);
}
function dueloG() {
  if (juntaD()) subirBat(); const b = S.bat, yo = soyJ(b), f = faltaU(b), manda = j => yo === j, sal = '<div class="fila" style="margin-top:14px"><button id="salirB">Salir</button><button id="finbat">Terminarlo</button></div>';
  if (f.length) {
    const j = f.includes(yo) ? yo : -1; if (j >= 0) return eligeD(j); const n = esc(b.j[f[0]].nom);
    return pintaG(`${banda('Falta por elegir', b.j[f[0]].nom)}<h2>Esperando a ${n}</h2>${parada(b.j[f[0]].nom)}${b.j.flatMap(j => j.un).map(u => estadoU(u)).join('')}${sal}`, 1);
  }
  const vivo = b.j.map((_, i) => enPie(b, i)), como = `<h3 style="margin-top:20px">Cómo vais</h3>${estadoG()}`; if (vivo.includes(false)) { const g = vivo.indexOf(true); return pintaG(`<h2>${g < 0 ? 'Empate: caen las dos' : `Gana ${esc(b.j[g].nom)}`}</h2>${estadoG()}<div class="ops" style="margin-top:14px">${opB('revan', '', 'Revancha', 'Las mismas unidades, enteras')}${opB('otrau', '', 'Otro combate', 'Cada uno elige otra unidad')}</div>${sal}`, 1); }
  const j = b.turno, J = b.j[j], c = i => b.u.findIndex((u, k) => u.j === i && cabeza(b.u, k)), at = c(j), de = c(1 - j); S.atJ = j;
  if (!manda(j)) return pintaG(`${banda('Ahora ataca', J.nom)}${ultG()}<h2>${esc(J.nom)} está eligiendo cómo ataca</h2>${parada(J.nom)}${como}${sal}`, 1);
  if (S.cbp && S.cbp !== 1 && b.u[S.atU]?.j === j && b.u[S.deU]?.j === 1 - j) return atacoG(j, J, esc(J.nom)); S.cbp = 0;
  const hay = m => b.u.some((u, i) => u.j === j && cabeza(b.u, i) && tiene(b.u, i, m));
  pintaG(`${ultG()}<h2>${esc(J.nom)}, te toca atacar</h2>${versus(nomEsc(b.u, at), nomEsc(b.u, de))}<div class="ops gra">${hay('c') ? opB('dmo', 4, 'Combate', 'Cuerpo a cuerpo') : ''}${hay('d') ? opB('dmo', 2, 'Disparo', 'A distancia') : ''}</div><button data-g="dpasa" style="margin-top:10px">Pasar el turno</button>${como}${sal}`, 1);
}
function pasaD() { const b = S.bat; acabaF(); if (b.turno !== b.pri) b.ronda++; b.turno = 1 - b.turno; b.j.forEach(j => j.pm++); b.gv = { m: marca(), l: [], cj: b.turno }; S.cbp = 0; S.atJ = b.turno; limpia(); subirBat(); }
function pulsaD(d, ve) {
  const k = d.g, b = S.bat, listo2 = () => { subirBat(); ve(); };
  if (k === 'reta') return reta(d.v); if (!b?.du) return;
  if (k === 'dun') { ponD(+d.j, S.gd, d.v); return listo2(); } if (k === 'dpasa') { pasaD(); return ve(); }
  if (k === 'dmo') { b.fase = +d.v; const c = i => b.u.findIndex((u, z) => u.j === i && cabeza(b.u, z)); ponU(0, c(b.turno)); ponU(1, c(1 - b.turno)); S.cbp = 2; return listo2(); }
  if (k === 'revan' || k === 'otrau') { b.u = []; if (k === 'otrau') b.j.forEach(J => { J.un = []; }); b.tir = S.tir = null; b.ronda = 1; b.turno = b.pri = 1 - b.pri; b.ord = [b.pri, 1 - b.pri]; b.fase = 2; b.j.forEach(J => Object.assign(J, { pm: 1, est: [], vu: [], usos: [], waa: 0, waaU: false, doc: null, docU: [] })); S.cbp = 0; juntaD(); return listo2(); }
}
document.addEventListener('change', e => { if (e.target.id === 'gd') { S.gd = e.target.value; persistir(); red(); } });

// ---- Con qué dados se juega (b.dd): 1, los tira siempre la app; 2, dados de verdad y cada uno apunta los suyos. No se mezclan.
// 0: una batalla de antes. Las online de antes van con los de la app; en vuestra mesa, como hasta ahora
const dadosB = (b = S.bat) => b ? b.dd || (enLin(b) ? 1 : 0) : 0, soloA = () => enBat() && dadosB() === 1, soloM = () => enBat() && dadosB() === 2;
const DADOS = { 1: ['Los tira la app', 'Nadie puede escribir un resultado ni repetir una tirada'], 2: ['Dados de verdad', 'Cada uno tira los suyos y apunta lo que sale. La app no puede saber si es verdad'] };
const tagD = () => ['', ' · Tira la app', ' · Dados de verdad'][dadosB()], opsD = v => [1, 2].map(k => opB('gDd', k, DADOS[k][0], DADOS[k][1], `aria-pressed="${v === k}"`)).join('');
// Un resultado: escrito a mano (v) o de la app (0). Devuelve si vale con los dados de esta batalla
const valeD = v => !(+v ? soloA() : soloM()) || (aviso(+v ? 'Los dados los tira la app' : 'Jugáis con dados de verdad: tira y apunta lo que sale'), false);
const eligeD6 = (k, a, z) => soloA() ? `<button class="pri" data-g="${k}" data-v="0">Tirar</button>` : nums(k, a, z) + (soloM() ? '' : `<button data-g="${k}" data-v="0">Que tire la app</button>`);

// ---- Lo que se apunta a mano en una partida online lo tiene que aceptar el rival. Mientras, la partida espera
const petA = b => b.pet && !b.fin && !(b.tir && !b.tir.fin) && !b.cs ? b.pet : null;
const rivU = (b, j) => rivales(j, b).filter(k => b.j[k].uid);
function pideP(o) {
  const b = S.bat, yo = soyJ(b); if (yo < 0 || PREU || !b.u.length) return; if (b.pet) return aviso('Ya hay algo por aceptar'); if (b.tir && !b.tir.fin || S.tir?.bat && !S.tir.fin || b.cs) return aviso('Espera a que acabe el ataque');
  const q = o.t === 'dd' ? b.j.map((_, k) => k).filter(k => k !== yo && b.j[k].uid) : o.t === 'mm' && b.j[b.u[o.k].j].uid && b.u[o.k].j !== yo ? [b.u[o.k].j] : rivU(b, yo); b.pet = limpiaPet({ ...o, de: yo, q }, b.j.length); if (!b.pet) return; S.ph = null; S.gx = ''; S.mres = null; if (S.cbp === 'm') S.cbp = 0; subirBat(); persistir(); red(); scrollTo(0, 0);
}
function aceptaP(p) {
  const b = S.bat, us = b.u, A = b.j[p.de].nom, yo = b.j[soyJ(b)].nom, fin = t => anotaLog(`${t}. Lo pide ${A} y lo acepta ${yo}`);
  if (p.t === 'dd') { b.dd = p.n === 2 ? 2 : 1; return fin(`Desde ahora: ${DADOS[b.dd][0].toLowerCase()}`); }
  if (p.t === 'mm') { if (!us[p.k] || !us[p.i]) return; const n = nomEsc(us, p.k), sa = [], r = mortalesA(us, p.k, p.n, dadosB() === 1, sa); for (const i of escuadra(us, p.k)) if (!vivas(us[i])) us[i].por = us[p.i].j; return fin(`${uno(p.n, 'herida mortal', 'heridas mortales')} a ${n}${sa.length ? `, ${sa.filter(x => x.ok).length} paradas por No hay dolor` : ''}: ${r.fin ? 'destruida' : bajasT(r.bajas)}`); }
  if (p.t === 'otra') { if (us[p.i]) otraVez(p.i, p.m, p.y); return fin(p.tx); }
  for (const [k, n] of p.l) { const [c, i] = k.split('.'); if (c === 'h') { if (us[i]?.j === p.de) for (let z = 0; z < n; z++) heridaU(us[i], 1); } else if (+i === p.de) b.j[i][c] += n; } fin(p.tx);
}
// Atacar otra vez, o tras retroceder, porque lo permite una regla
function otraVez(i, m, y) { const us = S.bat.u; for (const z of escuadra(us, i)) { if (y) Object.assign(us[z], { dis: '', hecho: '' }); us[z].mk = [...(us[z].mk || []), marca() + '|permiso']; } }
const permisoU = i => (S.bat.u[i].mk || []).includes(marca() + '|permiso');
function petG(p) {
  const b = S.bat, yo = soyJ(b), A = b.j[p.de].nom, h = `<div class="ed"><p><b>${esc(p.tx)}</b></p></div>`, sal = '<div class="fila" style="margin-top:14px"><button id="salirB">Salir</button></div>'; S.gu = null; MES.ras = 0;
  if (p.q.includes(yo)) return pintaG(`${banda('Te pide permiso', A)}<h2>¿Lo aceptas?</h2>${h}${mapaE()}<p class="nota">${p.t === 'dd' ? 'Vale para todos desde que lo aceptéis.' : 'Lo ha escrito a mano: no ha salido de una tirada de la app. Si no estás de acuerdo, no cambia nada.'}</p><div class="ops dos">${opB('peS', '', 'Sí, vale')}${opB('peN', '', 'No')}</div>${sal}`, 1);
  const q = nomsJ(b, p.q); pintaG(`${banda('Esperando a', q)}<h2>${p.de === yo ? 'Has pedido' : `${esc(A)} ha pedido`}</h2>${h}<p>Hasta que lo acepte${p.t === 'dd' && p.q.length > 1 ? 'n' : ''} no cuenta.</p>${mapaE()}${parada(q)}${sal.replace('<div class="fila" style="margin-top:14px">', p.de === yo ? '$&<button data-g="peC">Quitar la petición</button>' : '$&')}`, 1);
}
// Lo que uno se quiere sumar a mano: se junta aquí y se pide de una vez
const phB = () => S.ph?.id === S.bat.id ? S.ph.l : {}, phN = k => phB()[k] || 0;
const phTx = l => `Corregir: ${l.map(([k, n]) => { const [c, i] = k.split('.'); return c === 'h' ? `${uno(n, 'herida', 'heridas')} más a ${nomF(S.bat.u[i].f)}` : `${n} ${c === 'pv' ? n > 1 ? 'puntos' : 'punto' : 'PM'} más`; }).join(', ')}`;
const phH = () => { const l = Object.entries(phB()); return enLin() && l.length ? `<div class="ed ph"><p>${esc(phTx(l))}</p><div class="fila"><button class="pri" data-g="peP">Pedírselo al rival</button><button data-g="peQ">Quitar</button></div></div>` : ''; };
// Sumarse algo se pide; quitárselo, no. Devuelve true si el cambio ya queda resuelto aquí
function phPon(k, d) { if (!enLin()) return false; const n = phN(k); if (d < 0 && !n) return false; const l = { ...phB(), [k]: Math.max(0, n + d) }; if (!l[k]) delete l[k]; S.ph = { id: S.bat.id, l }; persistir(); red(); return true; }
function pulsaPe(d) {
  const k = d.g, b = S.bat, p = b && petA(b), yo = b ? soyJ(b) : -1, sube = () => { subirBat(); persistir(); red(); scrollTo(0, 0); }; if (!b || yo < 0) return;
  if (k === 'peP') { const l = Object.entries(phB()); if (l.length) pideP({ t: 'cor', l, tx: phTx(l) }); return; } if (k === 'peQ') { S.ph = null; persistir(); return red(); }
  if (k === 'peM') { const n = dadosB() === 1 ? 2 : 1; return pideP({ t: 'dd', n, tx: `Cambiar los dados: ${DADOS[n][0].toLowerCase()}` }); }
  if (!p) return; if (k === 'peC') { if (p.de !== yo) return; b.pet = null; anotaLog(`${b.j[yo].nom} quita su petición: ${p.tx}`); return sube(); } if (!p.q.includes(yo)) return;
  if (k === 'peN') { b.pet = null; anotaLog(`${b.j[yo].nom} no acepta lo que pide ${b.j[p.de].nom}: ${p.tx}`); return sube(); }
  if (k === 'peS') { if (p.t === 'dd' && p.q.length > 1) { p.q = p.q.filter(x => x !== yo); return sube(); } b.pet = null; aceptaP(p); return sube(); }
}
