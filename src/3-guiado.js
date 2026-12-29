// ---- Ataque guiado: un paso cada vez, con los dados de la mesa o con los de la app
const RND = Math.random, fijo = x => !/D/i.test(String(x)), D6 = () => Motor.dado('D6', RND);
const p2d6 = l => { let n = 0; for (let a = 1; a < 7; a++) for (let b = 1; b < 7; b++) if (a + b >= l) n++; return n / 36; };
const volcar = (us, bl, m) => bl.g.forEach((g, i) => { const x = m.g[i]; us[g.u].g[g.z] = { v: x.v, h: x.v && x.r < x.H ? x.r : 0 }; });
// El ataque de una batalla va dentro de la propia batalla: lo ven todos los móviles y cualquiera puede apuntar los dados que le tocan
const APA = () => alm?.apa || 'este', mio = T => !T?.bat || T.ap === APA(), ajeno = () => { const T = S.bat?.tir; return enBat() && T && !T.fin && !mio(T) ? T : null; };
const suelta = () => { const T = S.tir; if (T?.bat && !T.fin && T.dif) return S.tir = null; if (T?.bat && !T.fin) { if (!mio(T)) return; if (S.bat?.tir?.id === T.id) { S.bat.tir = null; subirBat(); } } if (T?.bat) S.visto = T.id; S.tir = null; };
// Azar con semilla: el pronóstico de un paso sale igual en todos los móviles y al repintar
const semilla = s => { let h = 9; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 1597334677) + 1 | 0; return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const clave = T => T ? T.id + ':' + (T.v || 0) : ''; let pintado = '';
const limpia = () => { suelta(); Object.assign(S, { nAt: {}, ctx: {}, man: {}, on: {}, pac: '', ant: null, mres: null }); };
// Cómo estaban las unidades y los puntos de mando, para poder deshacer sin tocar lo demás
const foto = l => ({ u: [...new Set(l)].map(i => [i, structuredClone(S.bat.u[i])]), j: S.bat.j.map(j => [j.pm, [...j.est]]) });
const vuelve = f => { for (const [i, u] of f.u) if (S.bat.u[i]) S.bat.u[i] = structuredClone(u); f.j.forEach(([pm, est], i) => Object.assign(S.bat.j[i], { pm, est: [...est] })); };
const marca = () => `${S.bat.ronda}.${S.bat.turno}.${S.bat.fase}`;
// Contra heridas mortales puede valer un No hay dolor mejor que el normal
const saMg = g => Math.min(...[g.SA, g.SAM].filter(Boolean), 9) % 9;
// Heridas mortales a una unidad (y a quien vaya con ella). sa: la app tira también No hay dolor
function mortalesA(us, i, k, sa, log) { const bl = blanco(us, i), m = Motor.mesa(bl), v = Motor.vivas(m); Motor.mortales(m, k, RND, sa ? bl.g.map(saMg) : null, log); volcar(us, bl, m); return { bajas: v - Motor.vivas(m), dano: m.dano, fin: !Motor.vivas(m) }; }
const saDe = (us, i) => Math.min(...blanco(us, i).g.filter(g => g.n && saMg(g)).map(saMg), 9) % 9;

const usosDe = P => { const v = new Map(); for (const e of P.act) if (e.man) { const k = e.lado + '|' + e.nb, y = v.get(k), pm = e.libre ? 0 : e.x.pm || 0; if (y) y.pm = Math.max(y.pm, pm); else v.set(k, { n: e.nb, u: e.x.n, i: e.i, pm, est: !!e.x.pm, uso: !!e.x.uso, l: e.lado === 'at' ? 0 : 1 }); } return [...v.values()]; };
function calcula() {
  const T = S.tir, sc = { ...escena(), us: T.us }, P = plan(sc); T.ps = P.ps; T.tm = sc.ctx.tir && Object.fromEntries(Object.entries(sc.ctx.tir).map(([i, r]) => [i, r.e])); guardaPq(T, sc); T.bl = { g: P.bl.g }; T.m = Motor.mesa(P.bl); T.m0 = Motor.copia(T.m);
  // Lo que se gasta al atacar. Una estratagema que hace varias cosas se paga una vez, y quien ya la tiene esta fase no la vuelve a pagar
  T.usos = usosDe(P); if (T.dif) T.sc = { modo: sc.modo, ctx: sc.ctx, man: sc.man, on: sc.on, nu: sc.nu, nAt: sc.nAt };
  // Tiradas de riesgo que quedan: cuántos dados y hasta qué número salen mal
  T.rie = [2, 1].map(l => [P.ps.reduce((s, p) => s + ((p.mRie ? 1 : 2) === l ? p.n * p.riesgo : 0), 0), l]).filter(([n]) => n);
}
function empezar(auto) {
  if (ajeno()) return aviso('Hay otro ataque a medias: terminadlo antes'); const sc = escena(), us = structuredClone(sc.us);
  S.tir = { bat: enBat(), id: Date.now().toString(36) + Math.floor(RND() * 1e6).toString(36), ap: APA(), uid: S.yo, v: 0, us, at: sc.at, de: sc.de, toca: [...escuadra(us, sc.at), ...escuadra(us, sc.de)], nA: nomEsc(us, sc.at), nD: nomEsc(us, sc.de), pac: sc.pac, pre: sc.pac ? 'pacto' : '', gi: 0, e: { paso: 0 }, log: [], fin: false, ...(enBat() && enLin() ? { dif: 1, es: [], sa: escuadra(us, sc.at), u0: escuadra(us, sc.at).map(i => [i, structuredClone(us[i].g), [...us[i].usado], us[i].dis || '', us[i].arm || null, us[i].hecho]) } : {}) }; S.ant = S.mres = null;
  calcula(); avanza(); if (auto) restoT(); pon(); if (!S.tir?.dif) baja('#res');
}
// La app tira lo que queda; en las partidas online, solo lo de quien le toca ahora
function restoT() { const T = S.tir, q = T.dif ? dueT(T) : 0; while (!T.fin && (!T.dif || dueT(T) === q && !/^(cola|est)$/.test(T.pre))) tiraPaso(); }
// Pinta el paso. Al acabar un ataque en la batalla lo repinta todo (bajas, puntos de mando) sin mover el resultado de sitio
const dondeT = () => S.tir?.bat && !mio(S.tir) ? '#vivo' : '#res';
function pon() {
  if (enCb(S.tir)) { const T = S.tir; if (T.bat) { T.v = (T.v || 0) + 1; S.bat.tir = T; subirBat(); guerra(); } else { persistir(); pantallas(); } return scrollTo(0, 0); }
  const T = S.tir, q = dondeT(), y = $(q)?.getBoundingClientRect().top; if (T?.bat && S.bat) { T.v = (T.v || 0) + 1; S.bat.tir = T; subirBat(); }
  if (T?.fin && T.bat && enBat()) red(); else { pintarRes(); persistir(); }
  const z = $(q)?.getBoundingClientRect().top; if (y != null && z != null && z !== y) scrollBy({ top: z - y, behavior: 'instant' });
}
// Si mientras tanto otro móvil ha apuntado ese paso, no se apunta dos veces
const alDia = () => { if (!S.tir) return false; if (S.tir.bat && pintado !== clave(S.tir)) { aviso('Ese paso ya se ha apuntado en otro móvil'); red(); return false; } if (S.tir.dif && !S.tir.fin && !puedoM(dueT(S.tir))) { aviso(`Esa tirada es de ${S.bat.j[dueT(S.tir)].nom}`); return false; } return true; };
const baja = q => $(q)?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
const bajasT = n => uno(n, 'baja', 'bajas');
function apunta(titulo, texto, dados, mal, arma) { const T = S.tir, p = T.ps[T.gi], id = arma || T.gi; let g = T.log.at(-1); if (!g || g.id !== id) T.log.push(g = { id, arma: arma || `${p.n} × ${p.nombre}`, l: [] }); g.l.push({ titulo, texto, dados, mal }); }
const rieT = T => Array.isArray(T.rie) ? T.rie : T.rie ? [[T.rie, 2]] : [];
const otraArma = () => { const T = S.tir; T.gi++; T.e = { ...(T.fa === 2 && T.es[T.gi] || { paso: 0 }) }; };

// Avanza solo por los pasos que no necesitan dados
function avanza() {
  const T = S.tir;
  for (;;) {
    if (T.fin || /^(pacto|mortal|cola|est)$/.test(T.pre)) return;
    const p = T.ps[T.gi], e = T.e;
    if (T.dif && T.fa !== 2) { if (!p) { if (rieT(T).length) { T.pre = 'riesgo'; return; } if (pasaDef(T)) return; continue; } if (e.paso === 3) { T.es[T.gi] = { paso: 3, her: e.her, mort: e.mort || 0, solas: e.solas || 0 }; T.gi++; T.e = { paso: 0 }; continue; } }
    if (!p || !Motor.vivas(T.m)) { if (rieT(T).length && !T.dif) { T.pre = 'riesgo'; return; } return acaba(); }
    if (e.paso === 0) { if (!fijo(p.A) || !fijo(p.rapid)) return; e.at = Motor.nAtaques(p, RND); e.paso = 1; }
    else if (e.paso === 1) { if (p.auto) apunta('Impactar', `${uno(e.at, 'impacto automático', 'impactos automáticos')}`); else if (e.at) return; Object.assign(e, { imp: e.at, solas: 0, paso: 2 }); }
    else if (e.paso === 2) { if (e.imp) return; Object.assign(e, { her: e.solas, mort: 0, paso: 3 }); }
    else if (e.paso === 3) {
      e.ord ||= Motor.orden(T.m, p.prec); if (!e.her) { e.paso = 5; continue; }
      const i = Motor.toca(T.m, e.ord), sv = p.gs[i].sv, nom = T.bl.g[i].nom;
      if (e.dad) { e.pasan = e.dad.filter(v => !Motor.salva(p, i, v)).length; if (e.sigue) apunta('Pasan al siguiente', `${uno(e.her, 'dado', 'dados')} a ${nom}, que salva con ${sv > 6 ? 'nada' : sv + '+'}: ${e.her - e.pasan} se salvan`); }
      else if (sv > 6) { e.pasan = e.her; apunta('Salvar', `${nom} no tiene salvación posible: pasan ${e.pasan}`); }
      else if (e.sigue && e.sigue.sv === sv) e.pasan = e.sigue.pasan; else return;
      e.paso = 4;
    }
    else { const n = e.paso === 4 ? e.pasan : e.mort, i = Motor.toca(T.m, e.ord), sa = p.gs.some((g, k) => (e.paso === 5 ? g.SAM : g.SA) && T.m.g[k].v && (k === i || e.paso === 5)); if (n && (T.dif ? sa : !fijo(p.D) || !fijo(p.fusion) || p.gs.some((g, k) => (e.paso === 5 ? g.SAM : g.SA) && T.m.g[k].v && (k === i || e.paso === 5)))) return; pega(golpes(), null, !n); }
  }
}
// Daños de las heridas que entran, uno a uno, mientras quede a quién dárselos
function golpes(sa) { const T = S.tir, p = T.ps[T.gi], e = T.e, m = Motor.copia(T.m), l = []; let i = Motor.toca(m, e.ord); const i0 = i; for (let j = e.paso === 4 ? e.pasan : e.mort; j > 0 && i >= 0 && (e.paso === 5 || i === i0); j--) { const q = Motor.golpe(p, i, RND, null, sa, e.paso === 5); l.push(q); Motor.quita(m, i, q); i = Motor.toca(m, e.ord); } return l; }
// Reparte daños ya calculados. Si cae el grupo que recibe, los dados que quedan pasan al siguiente
function pega(l, dados, callar) {
  const T = S.tir, p = T.ps[T.gi], e = T.e, dev = e.paso === 5, v0 = Motor.vivas(T.m), d0 = T.m.dano, i = Motor.toca(T.m, e.ord); let usados = 0;
  for (const q of l) { const k = Motor.toca(T.m, e.ord); if (k < 0 || !dev && k !== i) break; Motor.quita(T.m, k, q); usados++; }
  const b = v0 - Motor.vivas(T.m), u = l.slice(0, usados); if (!callar) apunta(dev ? 'Devastadoras' : 'Daño', `${u.length > 12 ? uno(u.length, 'golpe', 'golpes') : u.join(' + ')}: ${T.m.dano - d0} de daño y ${bajasT(b)}`, dados, 1);
  if (dev) return otraArma();
  // n: si los que han caído no podían salvarse no se ha tirado aún; se tiran todos los dados y a ellos les tocan los más bajos
  const cae = !T.m.g[i]?.v && usados; e.sigue = cae ? { sv: p.gs[i].sv, pasan: e.pasan - usados, nom: T.bl.g[i].nom, n: p.gs[i].sv > 6 && !e.dad ? e.sigue?.n || e.her : 0 } : null; e.her = cae ? e.her - usados : 0; if (e.dad) e.dad = e.dad.slice(usados); e.paso = e.her ? 3 : 5;
}
function impacta(ok, cr, L) { const T = S.tir, p = T.ps[T.gi], e = T.e, n = e.at; Object.assign(e, Motor.trasImpactar(p, ok, cr, RND), { paso: 2 }); const ex = e.imp + e.solas - ok; apunta(`Impactar con ${Math.min(p.necH, p.critH)}+`, `${uno(ok, 'acierto', 'aciertos')} de ${n}${cr && (p.sost || p.letal) ? `, ${uno(cr, 'crítico', 'críticos')}` : ''}${ex ? `: ${uno(ex, 'impacto más', 'impactos más')} por Golpes sostenidos` : ''}${e.solas ? `; ${e.solas === 1 ? '1 hiere solo' : e.solas + ' hieren solos'}` : ''}`, L); }
function hiere(ok, cr, L) { const T = S.tir, p = T.ps[T.gi], e = T.e, n = e.imp; Object.assign(e, Motor.trasHerir(p, e.solas, ok, cr), { paso: 3 }); apunta(`Herir con ${Math.min(p.necW, p.critW)}+`, `${uno(ok, 'herida', 'heridas')} de ${n}${e.mort ? `, ${uno(e.mort, 'devastadora', 'devastadoras')}` : ''}`, L); }
function salvan(f, L) { const T = S.tir, p = T.ps[T.gi], e = T.e, i = Motor.toca(T.m, e.ord); e.pasan = f; e.paso = 4; apunta(`Salvar con ${p.gs[i].sv}+${p.gs[i].inv ? ' invulnerable' : ''}`, `${T.bl.g.filter(g => g.n).length > 1 ? T.bl.g[i].nom + ': s' : 'S'}e salvan ${e.her - f} de ${e.her}`, L, 1); }
function pacta(t, L) { const T = S.tir, ld = ldDe(T.us, T.at), ok = t >= ld; apunta(`Pacto con ${ld}+`, ok ? `Suman ${t}: superado` : `Suman ${t}: fallado, D3 heridas mortales a quien ataca`, L, 0, 'Pacto oscuro'); T.pre = ok ? '' : 'mortal'; }
function seHiere(k, L, sa) { const T = S.tir, logSA = [], q = T.pre === 'riesgo', r = mortalesA(T.us, T.at, k, sa, logSA); apunta(q ? 'De riesgo' : 'Heridas mortales', `${T.nA}: ${uno(k, 'herida mortal', 'heridas mortales')}${logSA.length ? `, ${logSA.filter(x => x.ok).length} paradas por No hay dolor` : ''}, ${bajasT(r.bajas)}`, L, q ? 1 : 0, q ? 'Armas de riesgo' : 'Pacto oscuro'); T.pre = ''; if (q) T.rie = rieT(T).slice(1); else calcula(); }
const danoRie = () => { const T = S.tir; return escuadra(T.us, T.at).every(i => esMV(F.get(T.us[i].f))) ? 3 : 1; };
// La app tira el paso que toca
function tiraPaso() {
  const T = S.tir, p = T.ps[T.gi], e = T.e, L = [];
  if (T.pre === 'pacto') { const d = [D6(), D6()]; pacta(d[0] + d[1], d.map(v => ({ v, ok: true }))); }
  else if (T.pre === 'mortal') { const v = D6(); seHiere(Math.ceil(v / 2), [{ v, ok: true }], true); }
  else if (T.pre === 'riesgo') { const [n, mal] = rieT(T)[0]; for (let i = 0; i < n; i++) { const v = D6(); L.push({ v, ok: v > mal }); } seHiere(L.filter(x => !x.ok).length * danoRie(), L, true); }
  else if (e.paso === 0) { e.at = Motor.nAtaques(p, RND); e.paso = 1; apunta('Número de ataques', uno(e.at, 'ataque', 'ataques')); }
  else if (e.paso === 1) { const x = Motor.tirada(e.at, p.necH, p.critH, p.rrH, RND, L); impacta(x.ok, x.cr, L); }
  else if (e.paso === 2) { const x = Motor.tirada(e.imp, p.necW, p.critW, p.rrW, RND, L); hiere(x.ok, x.cr, L); }
  else if (e.paso === 3) { const i = Motor.toca(T.m, e.ord); e.dad ||= Array.from({ length: e.sigue?.n || e.her }, D6).sort((a, b) => a - b).slice(-e.her); e.dad.forEach(v => L.push({ v, ok: Motor.salva(p, i, v) })); salvan(L.filter(x => !x.ok).length, L); }
  else { const sa = []; pega(golpes(sa), sa.length ? sa : null); }
  avanza();
}
// Se apuntan los dados que han salido en la mesa
function anota(v0, c0) {
  const T = S.tir, p = T.ps[T.gi], e = T.e, v = v0 ?? $('#d-ok').value.trim(), n = +v, c = v0 != null ? c0 || 0 : $('#d-cr') ? +$('#d-cr').value || 0 : 0, mal = v === '' || !Number.isInteger(n) || n < 0;
  const no = (min, max) => { if (mal || n < min || n > max) { aviso(`Tiene que ser un número de ${min} a ${max}`); return true; } };
  if (T.pre === 'pacto') { if (no(2, 12)) return; pacta(n); }
  else if (T.pre === 'mortal') { if (no(0, 3)) return; seHiere(n); }
  else if (T.pre === 'riesgo') { if (no(0, rieT(T)[0][0])) return; seHiere(n * danoRie()); }
  else if (e.paso >= 4) {
    const l = v.split(/[\s,+;]+/).filter(Boolean).map(Number), q = e.paso === 4 ? e.pasan : e.mort, m = Motor.copia(T.m), i = Motor.toca(m, e.ord); if (!l.length || l.some(x => !(x >= 0)) || l.length > q) return aviso(`Escribe ${uno(q, 'número', 'números')} de daño, separados por espacios`);
    for (const x of l) { const k = Motor.toca(m, e.ord); if (k >= 0) Motor.quita(m, k, x); } if (l.length < q && (e.paso === 4 ? m.g[i].v : Motor.vivas(m))) return aviso(`Faltan daños: escribe ${q} números, con 0 si no hace nada`); pega(l);
  } else {
    if (no(0, [999, e.at, e.imp, e.her][e.paso])) return; if (c < 0 || c > n) return aviso('No puede haber más críticos que aciertos');
    if (e.paso === 0) { e.at = n; e.paso = 1; apunta('Número de ataques', uno(n, 'ataque', 'ataques')); } else if (e.paso === 1) impacta(n, c); else if (e.paso === 2) hiere(n, c); else salvan(e.her - n);
  }
  avanza(); if (v0 == null) pon();
}
const prob = (nec, rr) => unDado(Math.min(nec, 7), 7, rr).ok;
// Mínimo de éxitos (o de fallos al salvar) con el que destruir la unidad pasa a ser lo más probable
function umbral() {
  const T = S.tir, p = T.ps[T.gi], e = T.e, n = [0, e.at, e.imp, e.her][e.paso], parte = (c, nec) => c > 6 ? 0 : (7 - c) / (7 - Math.min(nec, c));
  const con = k => {
    if (e.paso === 1) { const c = k * parte(p.critH, p.necH), solas = p.letal ? Math.round(c) : 0; return { paso: 2, solas, imp: Math.round(k + (p.sost ? c * Motor.media(p.sost) : 0)) - solas }; }
    if (e.paso === 2) { const c = p.dev ? Math.round(k * parte(p.critW, p.necW)) : 0; return { paso: 3, her: e.solas + k - c, mort: c }; }
    return { paso: 4, her: e.her, pasan: k, mort: e.mort, ord: e.ord };
  };
  const cae = k => pron(T, con(k), 400, semilla(clave(T) + k)).destruye >= .5;
  if (!cae(n)) return null; let a = 0, b = n; while (a < b) { const m = (a + b) >> 1; cae(m) ? b = m : a = m + 1; } return a;
}
function pasoD() {
  const T = S.tir, p = T.ps[T.gi], e = T.e, ja = T.us[T.at].j, jd = T.us[T.de].j, A = esc(T.bat ? S.bat.j[ja].nom : 'Quien ataca'), D = esc(T.bat ? S.bat.j[jd].nom : 'Quien defiende'), toca = T.bat && S.bat.j[!T.pre && e.paso === 3 ? jd : ja].uid === S.yo && !!S.yo, nd = n => uno(n, 'dado', 'dados'), sa = T.pre ? saDe(T.us, T.at) : 0, saT = sa ? ` Descontad las que paréis con No hay dolor <b>${sa}+</b>.` : '';
  let X, arma = '', pie = '';
  if (T.pre === 'cola' || T.pre === 'est') { arma = 'Salvaciones'; X = [T.pre === 'cola' ? `${A} ya ha tirado` : `${D} mira cómo se defiende`, `Luego salva ${D}.`, '']; }
  else if (T.pre === 'pacto') { const l = ldDe(T.us, T.at); arma = 'Pacto oscuro'; X = [`${A} tira 2D6 por el pacto`, `Hay que sumar <b>${l}</b> o más: sale el ${pct(p2d6(l))} de las veces. Si falla, la unidad sufre D3 heridas mortales; los ${T.pac === 'letal' ? 'impactos letales' : 'golpes sostenidos'} se ganan igual.`, 'Suma de los dos dados']; }
  else if (T.pre === 'mortal') { arma = 'Pacto oscuro'; X = [`${A} tira 1D3 y pierde esas heridas`, `El pacto ha salido mal. Tirad 1D6 y dividid entre dos hacia arriba.${saT}`, 'Heridas mortales que sufrís']; }
  else if (T.pre === 'riesgo') { arma = 'Armas de riesgo'; const [n, mal] = rieT(T)[0]; X = [`${A} tira ${nd(n)} por sus armas De riesgo`, `Cada <b>${mal > 1 ? '1 o 2' : '1'}</b> hace ${uno(danoRie(), 'herida mortal', 'heridas mortales')} a ${esc(T.nA)}${mal > 1 ? '' : ', porque suma 1 a estas tiradas'}.${saT}`, mal > 1 ? 'Cuántos 1 y 2 han salido' : 'Cuántos 1 han salido']; }
  else {
    const g = T.m.g, i = Motor.toca(T.m, e.ord || Motor.orden(T.m, p.prec)), G = p.gs[i], nom = esc(T.bl.g[i].nom), varios = g.filter(x => x.v).length > 1, H = g[i].H, cu = Math.ceil(H / Math.max(1, Motor.media(p.D) + p.dMas - (G.red === '1' ? 1 : 0)));
    const rr = x => x === 'todo' ? ' Repetid los fallos una vez.' : x === 'dos' ? ' Repetid los 1 y los 2 que fallen una vez.' : x === 'unos' ? ' Repetid los 1 una vez.' : '', SAx = e.paso === 5 ? G.SAM : G.SA, um = e.paso > 0 && e.paso < 4 ? umbral() : 0, pr = pron(T, e, 1500, semilla(clave(T)));
    const una = Motor.vivas(T.m) === 1, obj = una ? 'destruirlo' : 'destruir la unidad entera', meta = (s, t) => um === null ? `Ni sacándolos todos es probable ${obj}: aquí se busca hacer daño.` : um === 0 ? `Con lo que queda por tirar ya es probable ${obj}.` : `<strong>Para ${obj} necesitáis ${uno(um, s, t)} o más.</strong>`;
    const cada = una && H > 1 ? `Le quedan ${g[i].r} H.` : `Cada baja pide ${cu === 1 ? '1 herida' : `unas ${cu} heridas`} sin salvar.`, dano = `<b>${esc(p.D)}</b>${p.fusion ? ` más ${esc(p.fusion)} por Fusión` : ''}${p.dMas ? ` más ${p.dMas}` : ''}`, trasD = `${p.rrD ? ' Podéis repetir la tirada de daño.' : ''}${G.red ? ` Apuntad ya ${G.red === 'mitad' ? 'la mitad, hacia arriba' : '1 menos (mínimo 1)'}.` : ''}${SAx ? ` ${D} ignora cada punto con <b>${SAx}+</b> (No hay dolor): apuntad lo que quede.` : ''}`;
    arma = `${p.n} × ${p.nombre}${T.ps.length > 1 ? `, arma ${T.gi + 1} de ${T.ps.length}` : ''}`; pie = `<p>De aquí al final ${una ? '' : `lo normal son <b>${num(pr.bajas)}</b> bajas y `}hay un <b>${pct(pr.destruye)}</b> de ${obj}.</p>`;
    X = [
      () => [`${A} tira los ataques`, `${p.n === 1 ? 'Son' : `Cada una de las ${p.n} hace`} <b>${esc(p.A)}</b> ataques${p.rapid ? `, más ${esc(p.rapid)} por Fuego rápido` : ''}${p.area ? `, más ${p.area} por el tamaño del objetivo` : ''}${p.aMas ? `, más ${p.aMas}` : ''}.`, 'Ataques en total'],
      () => [`${A} tira ${nd(e.at)} para impactar`, `Acierta con <b>${Math.min(p.necH, p.critH)}+</b>.${rr(p.rrH)} Lo normal: ${num(e.at * prob(Math.min(p.necH, p.critH), p.rrH))} aciertos. ${meta('acierto', 'aciertos')}`, 'Aciertos', (p.sost || p.letal) && p.critH < 7 ? p.critH : 0],
      () => [`${A} tira ${nd(e.imp)} para herir`, `Fuerza ${p.F} contra Resistencia ${p.R}: hiere con <b>${Math.min(p.necW, p.critW)}+</b>.${rr(p.rrW)} Lo normal: ${num(e.imp * prob(Math.min(p.necW, p.critW), p.rrW))} heridas.${e.solas ? ` Otras ${e.solas} ya han herido solas.` : ''} ${meta('herida', 'heridas')} ${cada}`, 'Heridas', p.dev ? p.critW : 0],
      () => [e.sigue ? `Los dados que quedan van a ${nom}` : `${D} tira ${nd(e.her)} para salvarse`, `${e.sigue ? `Ya ha caído ${esc(e.sigue.nom)}. ${e.sigue.n ? `No podía salvarse. Tirad <b>${e.sigue.n}</b> dados y mirad` : 'Mirad'} los <b>${e.her}</b> más altos: ${nom} se salva con <b>${G.sv}+</b>` : `${varios ? `Recibe primero ${nom}. ` : ''}Se salva con <b>${G.sv}+</b>`}${G.inv ? ' (invulnerable)' : ''}. ${e.sigue ? '' : `Lo normal es salvar ${num(e.her * prob(G.sv))}. `}${e.mort ? `Luego vienen ${uno(e.mort, 'devastadora', 'devastadoras')}, sin tirada. ` : ''}${um === null ? 'Aunque las falle todas, lo normal es que aguante.' : um === 0 ? 'Lo tiene muy difícil para aguantar.' : `<strong>Aguanta si salva ${e.her - um + 1} o más; cae si falla ${um}.</strong>`} ${cada}`, 'Dados que se salvan'],
      () => [`${A} tira el daño`, `${uno(e.pasan, 'herida pasa a', 'heridas pasan a')} ${nom}; cada una hace ${dano} de daño.${trasD}`, e.pasan === 1 ? 'Daño' : 'Daño de cada una, separado por espacios'],
      () => [`${A} tira el daño de las devastadoras`, `${uno(e.mort, 'herida devastadora', 'heridas devastadoras')} sin salvación: cada una hace ${dano} de daño y mata como mucho a una miniatura.${trasD}`, e.mort === 1 ? 'Daño' : 'Daño de cada una, separado por espacios']
    ][e.paso]();
  }
  return { arma, X, pie, toca, def: !T.pre && (T.dif ? e.paso >= 3 : e.paso === 3) };
}
function pasoHTML() {
  const T = S.tir, e = T.e, { arma, X, pie, toca } = pasoD();
  if (T.bat && miro()) return `<div class="tir ahora"><p class="nota">${esc(arma)}</p><h3>${X[0]}</h3><p>${X[1]}</p>${pie}</div>`;
  return `<div class="tir ahora"><p class="nota">${esc(arma)}${toca ? ' <b class="tetoca">Te toca tirar</b>' : ''}</p><h3>${X[0]}</h3><p>${X[1]}</p>
  <div class="fila"><label class="crece">${X[2]}<input id="d-ok" inputmode="${!T.pre && e.paso > 3 ? 'text' : 'numeric'}" autocomplete="off"></label>${X[3] ? `<label class="crece">De ellos, ${X[3] === 6 ? 'seises' : X[3] + ' o más'}<input id="d-cr" inputmode="numeric" autocomplete="off" placeholder="0"></label>` : ''}</div>
  <div class="fila" style="margin-top:10px">${soloAT(T) ? '' : '<button class="pri" id="anotar">Apuntar mis dados</button>'}${soloMT(T) ? '' : '<button id="tirapaso">Que tire la app</button><button id="tiraresto">Tirar todo lo que queda</button>'}</div>${pie}${T.bat ? '<button id="cancelaT" class="modo">Cancelar este ataque</button>' : ''}</div>`;
}
const caras = (l, mal) => `<div class="dados">${l.slice(0, 150).map((x, i) => `<span class="dado ${x.crit ? 'cr' : x.ok ? 'ok' : mal ? 'mal' : ''} ${x.re ? 're' : ''}" style="animation-delay:${Math.min(i * 12, 500)}ms">${x.v}</span>`).join('')}${l.length > 150 ? ` y ${l.length - 150} más` : ''}</div>`;
const quedan = T => T.bl.g.map((g, i) => [g, T.m.g[i]]).filter(([, x]) => x.v).map(([g, x]) => x.v === 1 && g.n === 1 ? `${g.nom} con ${x.r} H` : `${x.v} de ${g.nom}${x.r < x.H ? ` (una con ${x.r} H)` : ''}`).join(' y ');
const cayoSG = (us, l) => l.some(i => us[i].sg && !vivas(us[i]));
function acaba() {
  const T = S.tir; T.fin = true; volcar(T.us, T.bl, T.m); if (!T.bat) return; if (T.dif) return acabaDif(T);
  const b = S.bat, a = T.us[T.at].j, n = Motor.vivas(T.m0) - Motor.vivas(T.m); T.antes = foto(T.toca);
  for (const i of T.toca) { b.u[i].g = T.us[i].g; if (!vivas(b.u[i]) && T.us[i].j !== a) { b.u[i].por = a; b.u[i].pu = T.at; b.u[i].pt = turnoDe(); } } apuntaG(T);
  unTiro(T); gastaT(T);
  T.cae = cayoSG(b.u, T.toca); anotaLog(`${b.j[a].nom}: ${T.nA} contra ${T.nD}: ${Motor.vivas(T.m) ? n ? bajasT(n) : T.m.dano ? `${T.m.dano} de daño` : 'sin daño' : 'unidad destruida'}${T.cae ? '. Ha caído un Señor de la Guerra' : ''}`);
}
const anotaLog = t => { S.bat.log.unshift(`Ronda ${S.bat.ronda}. ${t}`); S.bat.log.length = Math.min(S.bat.log.length, 80); };
function pintarRes() {
  const T = S.tir, vivo = $('#vivo'), res = $('#res'), otroM = !!T?.bat && !mio(T); if (vivo) vivo.innerHTML = ''; if (res) res.innerHTML = ''; const el = otroM ? vivo : res; pintado = clave(T); if (!el || !T || T.bat !== enBat()) return;
  const cab = otroM ? `<h2>${esc(S.bat.j[T.us[T.at].j].nom)} ataca</h2><p class="nota">${esc(T.nA)} contra ${esc(T.nD)}.${miro() ? '' : ' Cualquiera de los dos puede apuntar los dados desde su móvil.'}</p>` : '';
  const hist = (T.fin ? T.log : [...T.log].reverse()).map(g => `<div class="tir"><h3>${esc(g.arma)}</h3><div class="dl">${g.l.map(x => `<div>${esc(x.titulo)}</div><div>${x.dados?.length ? caras(x.dados, x.mal) : ''}<small>${esc(x.texto)}</small></div>`).join('')}</div></div>`).join('');
  if (!T.fin) return el.innerHTML = cab + pasoHTML() + hist;
  const b = Motor.vivas(T.m0) - Motor.vivas(T.m), q = quedan(T), otro = T.bat && S.bat.fase === 4 ? S.bat.j[sigueJ(S.atJ)].nom : '';
  el.innerHTML = cab + `<p class="vere">${!q ? Motor.vivas(T.m0) > 1 ? 'Unidad destruida' : 'Destruido' : b ? bajasT(b) : T.m.dano ? 'Herida, pero en pie' : 'Sin daño'}</p><p>${T.m.dano} de daño${q ? `. Quedan: ${esc(q)}` : ''}.${T.bat ? ' Ya está apuntado en la batalla.' : ''}${T.cae ? ' <b>Ha caído un Señor de la Guerra.</b>' : ''}</p>
  <div class="fila">${T.bat && miro() ? '' : T.bat && otroM ? '<button id="vistoT">Visto</button>' : T.bat ? `<button class="pri" id="otro">${otro ? 'Otro ataque mío' : 'Siguiente ataque'}</button>${otro ? `<button class="pri" data-aj="${sigueJ(S.atJ)}">Le toca a ${esc(otro)}</button>` : ''}` : T.aplicado ? '' : '<button id="aplicar">Dejar las bajas puestas</button><button id="repetir">Repetir desde el principio</button>'}${(S.ant || T.antes) && !(T.bat && miro()) ? '<button id="deshacer">Deshacer</button>' : ''}</div>${hist}<p class="nota">Hueso: éxito. Oro: crítico. Rojo: herida que entra. Borde discontinuo: dado repetido.</p>`;
}

// ---- Heridas mortales: habilidades de la ficha, granadas y embestidas
function especiales(sc) {
  const l = escuadra(sc.us, sc.at).flatMap(i => (F.get(sc.us[i].f).esp || []).map(e => ({ ...e, i, veces: e.veces || (/una vez por batalla/i.test(e.cu) ? 1 : 0), ...(e.mv && e.mvk && blanco(sc.us, sc.de).claves.some(k => e.mvk.split(',').includes(k)) ? { m: e.mv } : {}) }))), fs = escuadra(sc.us, sc.at).map(i => F.get(sc.us[i].f)), f = fs[0];
  const ej = sc.ej?.[0]; escuadra(sc.us, sc.at).forEach(i => { for (const e of mejDe(ej, sc.us[i].mej)?.esp || []) l.push({ ...e, i, veces: e.veces || (/una vez por batalla/i.test(e.cu) ? 1 : 0) }); });
  for (const d of destDe(ej)) for (const e of d.estr || []) if (e.esp && e.c && pasaU(fs, e.par, ej.fac)) l.push(...e.esp.map(x => ({ ...x, pm: e.c, i: sc.at })));
  if (fs.some(x => tieneC(x, 'GRENADES'))) l.push({ n: 'Explosivos', cu: 'Tu disparo, un enemigo a 8" que no esté trabado', d: '6', nec: 4, m: '1', pm: 1, i: sc.at });
  if (esMV(f)) l.push({ n: 'Impacto aplastante', cu: 'Al acabar su carga', d: String(f.modelos[0].R), nec: 5, m: '1', tope: 6, uno: 1, pm: 1, i: sc.at }); return l;
}
const nDados = (x, us) => Math.min(x.d === 'n' ? vivas(us[x.i]) : x.d === 'H' ? queda(us[x.i]) : +x.d || 1, x.max || 99);
const hmT = m => `${m} ${m === '1' ? 'herida mortal' : 'heridas mortales'}`;
// En la mesa online se sabe si está cerca, trabada o si ha cargado: lo que no se puede, no se tira
function noEsp(x, sc) {
  if (!enBat() || !S.bat.me) return ''; if (x.n === 'Explosivos') { const d = infoM(sc.at, sc.de).d; return S.bat.fase !== 2 ? 'Solo en tu disparo' : d > 8 ? `Está a ${pulg(d)}: demasiado lejos` : trabM(sc.de) ? 'El enemigo está trabado' : ''; } return x.n === 'Impacto aplastante' && !haCargado(sc.at) ? 'No ha cargado este turno' : '';
}
function mortalesHTML(sc, abre) {
  const l = especiales(sc), mA = soloM(), pd = enBat() && enLin() && dadosB() === 1;
  const gast = x => x.veces && sc.ju && sc.us[x.i].usado.filter(n => n === x.n).length >= x.veces;
  return `<details class="ctx" style="display:block" id="mort" ${abre || S.abH || S.mres ? 'open' : ''}><summary>Heridas mortales${l.length ? `: ${esc(l.map(x => x.n).join(', '))}` : ''}</summary>${l.map((x, k) => { const n = nDados(x, sc.us), J = sc.ju?.[0], no = x.pm && J && (J.pm < x.pm || J.est.includes(x.n)) || gast(x) || noEsp(x, sc);
    return `<div class="arma"><div><b>${esc(x.n)}</b><small>${esc([x.pm && `Estratagema, ${x.pm} PM`, x.cu].filter(Boolean).join('. '))}. ${x.d === 'n' && n > 1 ? 'Un dado por miniatura' : uno(n, 'dado', 'dados')}: ${x.t?.length ? x.t.map(([a, b, h]) => `${a === b ? a : `${a}-${b}`}, ${hmT(h)}`).join('; ') : `cada ${x.nec}+, ${hmT(x.m)}${x.tope ? ` (máximo ${x.tope})` : ''}${x.uno ? '; cada 1, una para quien carga' : ''}`}.${x.nota ? ' ' + esc(x.nota) : ''}${gast(x) ? ' <b>Ya se ha usado.</b>' : x.veces ? ` ${x.veces > 1 ? `${x.veces} veces` : 'Una vez'} por batalla.` : ''}${noEsp(x, sc) ? ` <b>${noEsp(x, sc)}.</b>` : ''}</small>${mA ? no ? '' : `<label class="numi">Heridas mortales que ha hecho<input type="number" inputmode="numeric" id="me${k}" min="0" max="99"></label>` : x.d === 'n' && n > 1 ? `<label class="numi">Cuántas miniaturas tiran<input type="number" inputmode="numeric" id="nd${k}" min="1" max="${n}" value="${n}"></label>` : ''}</div><button data-esp="${k}" ${no ? 'disabled' : ''}>${mA ? 'Apuntar' : 'Tirar'}</button></div>`; }).join('')}
  <div class="fila" style="margin:10px 0 4px"><label class="crece">${pd ? 'Otras heridas mortales, por una regla. El rival tiene que aceptarlas' : 'Heridas mortales que recibe el objetivo'}<input id="mm" inputmode="numeric" autocomplete="off"></label><button id="mmok" style="align-self:flex-end">${pd ? 'Pedir' : 'Apuntar'}</button></div><div id="mres">${S.mres ? `${S.mres.d ? caras(S.mres.d) : ''}<p>${esc(S.mres.t)}</p>${S.ant && !(enBat() && enLin()) && !soloA() ? '<button id="deshacer">Deshacer</button>' : ''}` : ''}</div></details>`;
}
// k: qué habilidad se tira; sin ella, m heridas mortales sacadas en la mesa
function mortal(k, m) {
  const sc = escena(), us = structuredClone(sc.us), x = k != null ? especiales(sc)[k] : null, L = [], nD = x ? Math.min(nDados(x, us), +$('#nd' + k)?.value || 99) : 0; let h = m || 0, mia = 0;
  if (x && noEsp(x, sc)) return aviso(noEsp(x, sc)); if (x && soloM()) { const c = $('#me' + k); if (!c || c.value === '') return aviso('Escribe cuántas heridas mortales ha hecho'); h = Math.min(99, Math.max(0, ent(c.value))); }
  else if (x) { for (let i = nD; i > 0; i--) { const v = D6(), q = x.t?.length ? x.t.find(([a, b]) => v >= a && v <= b)?.[2] : v >= x.nec ? x.m : 0; if (q) h += Motor.dado(q, RND); if (x.uno && v === 1) mia++; L.push({ v, ok: !!q }); } if (x.tope) h = Math.min(h, x.tope); }
  const sa = [], r = mortalesA(us, sc.de, h, !!x && !soloM(), sa), y = mia ? mortalesA(us, sc.at, mia, true, sa) : null, t = `${x ? x.n + ': ' : ''}${uno(h, 'herida mortal', 'heridas mortales')} a ${nomEsc(sc.us, sc.de)}${sa.length ? `, ${sa.filter(q => q.ok).length} paradas por No hay dolor` : ''}: ${r.fin ? 'destruida' : bajasT(r.bajas)}${y ? `. Quien carga sufre ${mia}` : ''}${x?.muere ? `. ${nomF(us[x.i].f)} se destruye` : ''}.`;
  if (x?.muere) us[x.i].n === 1 ? us[x.i].g[0] = { v: 0, h: 0 } : suma(us[x.i], -1); if (x?.veces && enBat()) us[x.i].usado.push(x.n);
  if (enBat()) { const b = S.bat; if (ajeno()) return aviso('Hay otro ataque a medias: terminadlo antes'); S.ant = { foto: foto([...escuadra(us, sc.at), ...escuadra(us, sc.de)]) }; b.u = us; for (const i of escuadra(us, sc.de)) if (!vivas(us[i])) us[i].por = us[sc.at].j; if (x?.pm) { const J = b.j[us[sc.at].j]; J.pm = Math.max(0, J.pm - x.pm); J.est.push(x.n); } anotaLog(t + (!L.length ? ' Apuntado a mano.' : '')); subirBat(); } else { S.ant = { lib: S.lib }; S.lib = us; }
  suelta(); S.mres = { t, d: L.length ? L : null }; red();
}
