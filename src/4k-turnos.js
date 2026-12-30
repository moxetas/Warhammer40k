// ---- Partidas online (la mesa y unidad contra unidad): cada uno mueve y tira solo lo suyo, y la partida espera a que entre el otro.
// En ellas el ataque va en dos partes (T.dif): quien ataca tira todas sus armas hasta herir (T.es) y luego (T.fa 2) quien defiende salva.
// En la fase de disparo los ataques ya tirados se guardan en b.cola, para que el otro los salve seguidos (b.cs)
const enLin = b => !!((b || S.bat)?.me || (b || S.bat)?.du);
const conB = (b, f) => { const x = S.bat; S.bat = b; try { return f(); } finally { S.bat = x; } };
// De quién es la tirada que toca
const dueT = T => T.fin ? -1 : T.us[T.pre === 'est' || !T.pre && T.e.paso >= 3 ? T.de : T.at].j;
// A quién espera la partida
function esperaA(b) {
  if (b.fin) return []; const f = faltaU(b); if (!enLin(b)) return f; if (b.me && b.j.some(j => !j.dl)) return b.j.map((_, i) => i).filter(i => !b.j[i].dl); if (f.length) return f;
  const T = b.tir; if (petA(b)) return b.pet.q; if (T && !T.fin) return [dueT(T)]; if (T && b.cs) return [T.us[T.de].j]; if (b.du) return b.j.every((_, i) => enPie(b, i)) ? [b.turno] : []; return [conB(b, quienG)];
}
const meToca = b => { const i = soyJ(b); return i >= 0 && esperaA(b).includes(i); };
const nomsJ = (b, l) => l.map(i => b.j[i].nom).join(' y ');
const avisaW = () => `<a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`Te toca en ${S.bat.du ? 'el combate' : 'la guerra'} de ${NAPP}`)}">Avisar por WhatsApp</a>`;
const parada = q => S.bat.ia ? `<p>Verás en la mesa lo que va haciendo.</p><button data-g="iaV" aria-pressed="${!!S.iaR}">${S.iaR ? 'Más despacio' : 'Más deprisa'}</button>` : `<p>La partida se queda como está hasta que ${esc(q)} entre. Puedes cerrar la app: no se pierde nada.</p><div class="fila avs">${avisaB()}${avisaW()}</div><p class="nota" id="avx" aria-live="polite">${avisoT()}</p>`;

// ---- El ataque en dos partes
// Lo que gasta y sufre quien ataca se apunta en cuanto acaba de tirar
function gastaT(T, l) {
  const b = S.bat, a = T.us[T.at].j; for (const x of T.usos) {
    if (l != null && x.l !== l) continue; const j = b.j[x.l ? T.us[T.de].j : a], c = b.u[x.l ? T.de : T.at]; if (x.pm) j.pm = Math.max(0, j.pm - x.pm); if ((x.est ?? x.pm) && !j.est.includes(x.n)) j.est.push(x.n); if (x.uso && x.i >= 0 && !b.u[x.i].usado.includes(x.u ?? x.n)) b.u[x.i].usado.push(x.u ?? x.n);
    // Hasta el final de la fase, esa unidad la conserva sin volver a pagarla
    if ((x.est || x.uso) && c) c.mk = [...(c.mk || []).filter(m => m.startsWith(marca() + '|') && m !== marca() + '|' + x.n), marca() + '|' + x.n];
  }
}
const unTiro = T => { const b = S.bat; for (const p of T.ps) { const [i, w] = p.w.split('.'), x = F.get(b.u[i].f)?.ataques[w]; if (x?.kw.some(k => /^one shot/i.test(k))) b.u[i].usado.push('1:' + x.n); } };
function aplicaA(T) { if (T.ga) return; T.ga = 1; const b = S.bat; for (const i of T.sa) { b.u[i].g = structuredClone(T.us[i].g); } apuntaG(T); unTiro(T); gastaT(T, 0); }
// Acaba la parte de quien ataca. Devuelve true si hay que parar
function pasaDef(T) {
  aplicaA(T); if (!T.es.some(x => x.her || x.mort)) { acaba(); return true; } T.fa = 2; T.gi = 0; T.e = { ...T.es[0] }; T.n1 = lineasT(T).length;
  if (S.bat.me && S.bat.fase === 2) { T.pre = 'cola'; return true; } T.pre = estD(T).length ? 'est' : ''; return !!T.pre;
}
function acabaDif(T) {
  const b = S.bat, a = T.us[T.at].j, n = Motor.vivas(T.m0) - Motor.vivas(T.m); aplicaA(T); const D = T.toca.filter(i => !T.sa.includes(i)); for (const i of D) { b.u[i].g = structuredClone(T.us[i].g); if (!vivas(b.u[i])) { b.u[i].por = a; b.u[i].pu = T.at; b.u[i].pt = turnoDe(); } } gastaT(T, 1); T.cae = cayoSG(b.u, D);
  anotaLog(`${b.j[a].nom}: ${T.nA} contra ${T.nD}: ${Motor.vivas(T.m) ? n ? bajasT(n) : T.m.dano ? `${T.m.dano} de daño` : 'sin daño' : 'unidad destruida'}${T.cae ? '. Ha caído un Señor de la Guerra' : ''}`);
  // El turno pasa solo, sin esperar a que nadie toque nada
  if (b.du) { if (b.j.every((_, i) => enPie(b, i))) { acabaF(); if (b.turno !== b.pri) b.ronda++; b.turno = 1 - b.turno; b.j.forEach(j => j.pm++); b.gv = { m: marca(), l: [], cj: b.turno }; } }
  else if (b.fase === 4 && a === quienG()) okG().cj = sigueJ(a); if (b.cs && !b.cola.length) b.cs = 0;
}
// Cuánto falta por tirar, para los pronósticos: las armas ya tiradas también cuentan
const pron = (T, e, N, r) => T.dif && T.fa !== 2 ? Motor.pronostico(T.ps, T.m, T.ps.map((_, i) => i < T.gi ? T.es[i] : i === T.gi ? e : { paso: 0 }), N, r) : Motor.pronostico(T.ps.slice(T.gi), T.m, T.dif ? [e, ...T.es.slice(T.gi + 1)] : e, N, r);

// ---- Lo que puede usar quien defiende, cuando le toca salvar
function conT(T, f) { const K = ['atU', 'deU', 'modo', 'ctx', 'man', 'on', 'nu', 'nAt', 'pac'], x = K.map(k => S[k]); Object.assign(S, { atU: T.at, deU: T.de, pac: T.pac || '' }, structuredClone(T.sc)); try { const us = structuredClone(T.us); for (const [i, g, usado, dis, arm, he] of T.u0) { us[i].g = structuredClone(g); us[i].usado = [...usado]; if (dis != null) Object.assign(us[i], { dis, arm, hecho: he || '' }); us[i].mk = [...S.bat.u[i].mk]; } return f({ ...escena(), us }); } finally { K.forEach((k, i) => { S[k] = x[i]; }); } }
const salvaJ = (T, P) => JSON.stringify([T.ps.map(p => { const q = P.ps.find(x => x.w === p.w); return q && [q.gs, q.D, q.dMas]; }), P.bl.g]);
function estD(T) {
  try { return conT(T, sc => { const b0 = T.on || [], P0 = plan({ ...sc, on: { ...sc.on, ...Object.fromEntries(b0.map(k => [k, true])) } }), l = new Map(); for (const e of P0.efs) if (e.lado === 'de' && e.man && (e.x.pm || e.x.uso) && (e.ok || b0.includes(e.id)) && !l.has(e.id)) l.set(e.id, e);
    return [...l.values()].filter(e => { if (b0.includes(e.id)) return true; const on = { ...sc.on }; for (const k of b0) on[k] = true; return salvaJ(T, plan({ ...sc, on: { ...on, [e.id]: true } })) !== salvaJ(T, P0); }).map(e => ({ id: e.id, n: e.x.n, pm: e.libre ? 0 : e.x.pm || 0, t: fxTxt(e.x), si: b0.includes(e.id) })); }); } catch { return []; }
}
function ponEstD(T, id) {
  T.on = (T.on || []).includes(id) ? T.on.filter(x => x !== id) : [...(T.on || []), id];
  conT(T, sc => { const s2 = { ...sc, on: { ...sc.on, ...Object.fromEntries(T.on.map(k => [k, true])) } }, P = plan(s2); T.ps = T.ps.map(p => { const q = P.ps.find(x => x.w === p.w && !x.cer === !p.cer) || P.ps.find(x => x.w === p.w); return q ? { ...p, gs: q.gs, D: q.D, dMas: q.dMas } : p; }); T.bl = { g: P.bl.g }; T.m = Motor.mesa(P.bl); T.m0 = Motor.copia(T.m); T.usos = [...T.usos.filter(x => !x.l), ...usosDe(P).filter(x => x.l)]; });
}
function estCb(T) { const l = estD(T), J = S.bat.j[T.us[T.de].j], ga = T.usos.filter(x => x.l).reduce((s, x) => s + x.pm, 0); return `${vaT(1, T)}<h2>¿Usas algo para defenderte?</h2>${loTirado(T, 1)}<p class="nota">Tienes ${uno(J.pm - ga, 'punto', 'puntos')} de mando.</p><div class="ops">${l.map(x => `<button data-cb="dst" data-v="${esc(x.id)}" aria-pressed="${x.si}" ${!x.si && x.pm > J.pm - ga ? 'disabled' : ''}><b>${esc(x.n)}${x.pm ? `, ${x.pm} PM` : ''}</b><small>${esc(x.t)}</small></button>`).join('')}</div>${barraCb('', 'dsig', 'A salvar')}`; }

// ---- La cola de disparos
function encola() { const b = S.bat, T = S.tir; b.cola.push({ ...T, us: null, pre: '', pq: (T.pq || []).map(g => g.map(s => s.map((x, i) => i < 3 ? [] : x))) }); b.tir = S.tir = null; S.visto = T.id; S.cbp = 0; }
function sigC() {
  const b = S.bat; b.tir = S.tir = null; while (b.cola.length) {
    const T = b.cola.shift(); T.us = structuredClone(b.u); const D = escuadra(T.us, T.de); if (!D.some(i => vivas(T.us[i]))) { anotaLog(`${T.nA} había disparado a ${T.nD}, que ya estaba destruida`); continue; }
    const v = T.bl.g, bl = blanco(T.us, T.de, T.sc.ctx.apunta), k = bl.g.map(g => v.findIndex(x => x.u === g.u && x.z === g.z)); if (k.some(i => i < 0)) continue; T.ps = T.ps.map(p => ({ ...p, gs: k.map(i => p.gs[i]) })); T.pq = (T.pq || []).map(g => k.map(i => g[i] || g[0] || [])); T.bl = { g: bl.g }; T.m = Motor.mesa(bl); T.m0 = Motor.copia(T.m); T.toca = [...T.sa, ...D];
    T.gi = 0; T.e = { ...T.es[0] }; T.v = 0; b.tir = S.tir = T; T.pre = estD(T).length ? 'est' : ''; if (!T.pre) avanza(); return;
  } b.cs = 0;
}
const heC = i => S.bat.cola.filter(T => T.de === i).reduce((s, T) => s + T.es.reduce((q, e) => q + e.her + e.mort, 0), 0);
const botonC = j => { const b = S.bat, l = [...new Set(b.cola.map(T => b.u[T.de].j))]; return l.length ? `<p class="gult">Has tirado ${uno(b.cola.length, 'ataque', 'ataques')}. Falta que ${esc(nomsJ(b, l))} salve.</p>` : ''; };
const salvanT = () => { const b = S.bat; return `Que ${b.cola.length ? esc(nomsJ(b, [...new Set(b.cola.map(T => b.u[T.de].j))])) : 'el rival'} salve`; };

// ---- Las pantallas del ataque
const loTirado = (T, abre) => T.log.length ? `<details class="ed" ${abre ? 'open' : ''}><summary>Lo que ha tirado ${esc(T.nA)}</summary>${T.log.map(g => `<h3 style="margin-top:12px">${esc(g.arma)}</h3>${dadosL(g.l)}`).join('')}</details>` : '';
function colaCb(T) { const n = T.es.reduce((s, e) => s + e.her + e.mort, 0), D = S.bat.j[T.us[T.de].j].nom; return `${versusU(T.us, T.at, T.de, T.nA, T.nD)}<h2>${uno(n, 'herida', 'heridas')} por salvar</h2><p>Tu parte ya está. ${esc(D)} tirará sus salvaciones cuando acabes de disparar.</p>${loTirado(T, 1)}${barraCb('', 'enc', 'Seguir')}`; }
function esperaCb(T) { const q = S.bat.j[dueT(T)]?.nom || S.bat.j[T.us[T.de].j].nom, D = T.fa === 2; return `${banda('Esperando a', q)}${mapaE()}${versusU(T.us, T.at, T.de, T.nA, T.nD)}<h2>${T.fin ? `${esc(q)} sigue salvando` : D ? `Le toca salvar a ${esc(q)}` : `${esc(q)} está tirando su ataque`}</h2>${parada(q)}${loTirado(T, 1)}<div class="fila" style="margin-top:14px"><button id="salirB">Salir</button></div>`; }
function ataqueL(T) {
  const d = dueT(T), yo = soyJ(S.bat); if (T.fin) return S.bat.cs && !puedoM(T.us[T.de].j) ? esperaCb(T) : finCb(T); if (T.pre !== 'cola' && T.ve && (T.vj === yo) && S.vt !== clave(T)) return hechoCb(T); if (!puedoM(d)) return esperaCb(T); return T.pre === 'cola' ? colaCb(T) : T.pre === 'est' ? estCb(T) : tiraCb(T);
}
// Un número a medio apuntar se puede cambiar, y el ataque se puede dejar antes de tirar; lo tirado, tirado está
const medioT = T => T.cr != null || T.dt != null || !!T.dl?.length, atrasOK = T => !T.dif && !(T.bat && soloA()) || medioT(T) || !T.log.length && T.fa !== 2 && !T.fin;

// ---- Cada uno pone su ejército
// Mientras falta alguien, cada uno coloca ya lo suyo: las unidades siguen en j.un y b.u solo las junta mientras dura lo que se hace. Con todos listos, juntaD las pasa a b.u para siempre
const preV = b => !!b?.me && !b.u.length && !b.fin && b.me.m !== 'azar' && b.j.some(j => j.un.length);
function conPre(fn) {
  const b = S.bat; if (PREU || !preV(b)) return fn(); const k = [b.id, ...b.j.map(j => j.un.length)], l = [], mas = (u, d) => { if (u.con >= 0) u.con += d; if (u.tr >= 0) u.tr += d; };
  // Si llega el ejército de otro mientras coloco el mío, cambian los números de las unidades: la que tengo elegida sigue elegida
  if (String(MES.pre) !== String(k)) { const y = soyJ(b), d = q => q.slice(1, y + 1).reduce((s, n) => s + n, 0), v = MES.pre, ig = v?.[0] === k[0] && y >= 0 && v[y + 1] === k[y + 1]; if (!ig) S.gu = null; else if (S.gu != null) S.gu += d(k) - d(v); if (!ig || d(k) !== d(v)) { MES.arr = MES.toque = null; MES.an.clear(); } if (!ig) S.solo = false; MES.pre = k; } for (const J of b.j) { const d = b.u.length; for (const u of J.un) { mas(u, d); l.push([u, d]); b.u.push(u); } }
  PREU = 1; try { return fn(); } finally { b.u = []; for (const [u, d] of l) mas(u, -d); PREU = 0; if (PERS) { PERS = 0; persistir(); } }
}
const sinPoner = b => b.j.map((_, j) => j).filter(j => b.j[j].un.length && !b.j[j].un.some(u => u.p || u.res || u.tr >= 0)), colocaPre = () => { const b = S.bat, l = preV(b) ? sinPoner(b) : []; if (l.length) conPre(() => montaM(b, l)); return l.length > 0; };
function ponJ(i) {
  const b = S.bat, e = ejP(i), J = b.j[i], l = e.unidades.filter(x => F.get(x.f)), c = cmdP(i); Object.assign(J, { ej: S.pre.e[i], fac: e.faccion, dest: e.dest || [], casa: !!e.casa, cmd: c, pm: J.pm + (c ? 1 : 0) });
  J.un = l.map(x => nueva(i, x.f, x.n, { k: x.k, arm: x.arm || null, ops: x.ops || null, mej: x.mejora?.n || '', con: x.con ? l.findIndex(y => y.k === x.con) : -1, sg: e.sg === x.k })); ponMi(b, i);
}
function empiezaM() {
  const P = S.pre, G = S.gp, n = G.n; if (G.ia) ejIA(G); if (G.me) { G.dado = []; for (let q; (q = faltaD(G)) >= 0;) G.dado[q].push(D6()); } const ord = ordenG(G), pri = ord[0], js = P.j.slice(0, n);
  enviar(); S.bid = Date.now().toString(36) + Math.floor(RND() * 1e6).toString(36); S.bat = limpiaB({ id: S.bid, ini: Date.now(), me: G.me ? meG(G) : null, ia: G.ia, nia: G.niv, dd: G.dd || (G.me ? 1 : 0), mis: G.mis && misOK(G) && (!G.me || mapOK(G) && G.m) ? 1 : 0, gi: giroG(G), j: js.map((id, i) => ({ nom: nomJ(id), uid: id, bd: n > 2 && G.modo === 'eq' ? G.bd[i] : i, pm: 1 + (n > 2 && i === pri ? 1 : 0) })), tam: +P.tam, ronda: 1, turno: pri, pri, ord, gv: { m: '', l: [], cj: pri }, log: [], u: [] });
  js.forEach((id, i) => { if (id === S.yo || !U.has(id)) ponJ(i); }); const b = S.bat; if (b.me?.m === 'azar') { const d = b.j[js.indexOf(S.yo)].mi?.d ?? 0, l = MAPS.m.filter(m => m.f.includes(d)); b.me.m = l[Math.floor(RND() * l.length)].id; } juntaD(); S.bat = limpiaB(b); colocaPre(); S.apunto = G.me ? '' : S.bid; S.gp = null; S.tir = null; S.cbp = 0; S.gx = ''; S.gu = null; S.atJ = pri; S.sb = null; limpia(); anotaLog(`Dados para empezar: ${js.map((id, i) => `${nomJ(id)} ${G.dado[i].join(' y ')}`).join(', ')}. Empieza ${nomJ(js[pri])}`); if (G.ia) anotaLog(`Entrenamiento ${NIVIA[(G.niv || 2) - 1][0].toLowerCase()}. Tu ejército: ${mil(total(ejP(0)))} puntos. El de la máquina: ${mil(total(ejP(1)))}`); subirBat(); enviar(); dondeYo(); ir(); scrollTo(0, 0);
}
function eligeM() {
  const b = S.bat, yo = soyJ(b), f = faltaU(b), n = nomsJ(b, f); if (!f.includes(yo)) return (b.me ? pintaG : (x => main.innerHTML = `<div class="cb gue">${x}</div>`))(`${banda(f.length > 1 ? 'Falta que elijan ejército' : 'Falta que elija ejército', n)}<h2>Tu ejército ya está</h2><p>Cada uno elige el suyo desde su móvil.</p>${parada(n)}<div class="fila" style="margin-top:14px"><button id="salirB">Salir</button><button id="finbat">Dejarla</button></div>`, 1);
  const P = S.pre; P.j = b.j.map(j => j.uid); P.tam = b.tam; P.e ||= []; P.sin ||= []; P.cmd ||= []; P.sin[yo] ||= []; const x = ejPaso(yo); (b.me ? pintaG : (h => main.innerHTML = `<div class="cb gue">${h}</div>`))(`<h2>${esc(b.j[yo].nom)}, ¿con qué ejército vas?</h2><p>El límite de esta guerra son <b>${mil(b.tam)} puntos</b>.${b.dd ? ` Dados: ${DADOS[b.dd][0].toLowerCase()}.` : ''}</p>${x.h}<div class="cbn">${x.pie}<button id="salirB">Salir</button><button class="pri" data-g="mEj" ${x.no ? 'disabled' : ''}>${b.me ? 'Al campo de batalla' : 'Con este'}</button></div>`, 1);
}

// ---- Lo que ha pasado mientras no estabas
const vistoL = () => { if (!IAA && enLin() && S.bat.log[0]) { S.vl = Object.fromEntries([...Object.entries(S.vl || {}).filter(([k]) => k !== S.bat.id).slice(-20), [S.bat.id, S.bat.log[0]]]); } };
function nuevasL() { const b = S.bat, v = S.vl?.[b.id]; if (!v || !meToca(b) || b.me && b.j.some(j => !j.dl)) return []; const i = b.log.indexOf(v); return b.log.slice(0, i < 0 ? 15 : i).filter(x => !/ya ha desplegado$| trae /.test(x)); }
function repasoG(l) { const b = S.bat, T = b.tir, q = [...l].reverse().map(x => `<p>${esc(x.replace(/^Ronda \d+\. /, ''))}</p>`).join(''); MES.ras = 1; const h = `<h2>${b.ia ? 'Lo que ha pasado' : 'Mientras no estabas'}</h2>${b.me ? '<p class="nota">Las líneas son lo que se ha movido.</p>' : ''}<section class="ed">${q}</section><div class="cbn"><button class="pri" data-g="mVis">Vale, me toca</button></div>`; b.me && b.u.length ? pintaMP(h, '', 0) : pintaG(h, 1); }
// Al acabar de mover queda dicho qué se ha movido y cuánto
function dichoMov() { const b = S.bat, k = turnoDe() + '.1', l = suyasG(b.turno).map(i => { const o = origM(i, k); if (!o.movida) return ''; const d = Math.max(...modsM(i).map((m, z) => Math.hypot(m.x - o[z][0], m.y - o[z][1]))); return d > .05 ? `${nomEsc(b.u, i)} ${b.u[i].lleg === turnoDe() ? '(de reserva)' : pulg(d)}` : ''; }).filter(Boolean); if (l.length) anotaLog(`${b.j[b.turno].nom} mueve: ${l.join(', ')}`); }
