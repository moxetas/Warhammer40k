const $ = (s, e = document) => e.querySelector(s), main = $('#main');
const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slug = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const norm = s => slug(s).replace(/-/g, ' ');
const num = (x, n = 1) => Number(x).toLocaleString('es-ES', { minimumFractionDigits: n, maximumFractionDigits: n });
const pct = x => x > 0 && x < .01 ? '<1 %' : x < 1 && x > .99 ? '>99 %' : Math.round(x * 100) + ' %';
const mil = x => Number(x).toLocaleString('es-ES', { useGrouping: 'always' });
const May = s => s && s[0].toUpperCase() + s.slice(1);
const uno = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const aviso = t => { if (IAA) return; const a = $('#aviso'); a.textContent = t; clearTimeout(aviso.t); aviso.t = setTimeout(() => a.textContent = '', 3800); };

// Emblema: el orko del grupo
const emblema = '<image href="orko.webp" x="-48" y="-48" width="96" height="96" style="clip-path:circle(50%)"/>';
$('#emblema').innerHTML = emblema;
const medio = `<div class="medio"><svg viewBox="-50 -50 100 100" aria-hidden="true">${emblema}</svg></div>`;

// ---- Lo guardado puede venir de otra persona o de una foto: se deja en números y textos antes de usarlo
const ent = v => parseInt(v) || 0, txt = v => String(v ?? '').slice(0, 4000), arr = v => Array.isArray(v) ? v : [], obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
const parejas = v => arr(v).filter(Array.isArray).map(p => [ent(p[0]), ent(p[1])]).filter(p => p[0] > 0);
const dadoTxt = v => /^\d*D\d+([+-]\d+)?$|^\d+$/i.test(txt(v).replace(/\s/g, '')) ? txt(v).replace(/\s/g, '').toUpperCase() : '';
const deQ = ['yo', 'un', 'def', 'defU', 'aura', 'auraD', 'lid', 'port', 'ofi'], enteros = ['mHit', 'mWound', 'critHit', 'critWound', 'letal', 'dev', 'igcob', 'igmod', 'cob', 'fMas', 'fp', 'aMas', 'danoMas', 'mSave', 'mR', 'mRd', 'inv', 'sa', 'mWF', 'mWR', 'lanza', 'pesada', 'riesgo', 'rrD', 'hpMas', 'd1', 'dan', 'uso', 'm', 'pm', 'prec', 'gr', 'sv', 'svM', 'saM', 'minH', 'sinTrab', 'siMitad', 'sinArea', 'ov', 'aSon', 'danoFijo', 'mRie', 'furia', 'doc3', 'ord2', 'xN', 'minA', 'cerca', 'num'];
const limpiaX = l => arr(l).filter(x => x && typeof x === 'object').slice(0, 20).map(x => {
  const r = { n: txt(x.n), q: deQ.includes(x.q) ? x.q : 'yo' }; if (x.a === 'c' || x.a === 'd') r.a = x.a;
  for (const k of enteros) if (ent(x[k]) || k === 'gr' && x[k] === 0) r[k] = ent(x[k]); for (const k of ['rrHit', 'rrWound']) if (['unos', 'dos', 'todo'].includes(x[k])) r[k] = x[k];
  if (dadoTxt(x.sost)) r.sost = dadoTxt(x.sost); if (['1', 'mitad'].includes(txt(x.red))) r.red = txt(x.red); for (const k of ['kw', 'arma', 's', 'b', 'g1', 'op', 'vez', 'numT']) if (x[k]) r[k] = txt(x[k]);
  for (const k of ['con', 'no', 'si', 'kwMas']) if (arr(x[k]).length) r[k] = arr(x[k]).map(txt); if (x.par) { r.par = {}; for (const k of ['k', 'o', 'no', 'f', 'en']) if (arr(x.par[k]).length) r.par[k] = arr(x.par[k]).map(txt); if (ent(x.par.H)) r.par.H = ent(x.par.H); }
  return r;
});
const llevan = x => x === 'n' || x === 'r' || /^\d+\/[1-9]\d*$/.test(x) ? x : ent(x), mas = v => Array.isArray(v) && ent(v[0]) ? [ent(v[0]), parejas(v[1])] : null;
const enLista = v => Array.isArray(v) ? v : v && typeof v === 'object' ? [v] : [];
const limpiaF = f => ({
  ...f, nombre: txt(f.nombre), en: txt(f.en), alias: arr(f.alias).map(txt), faccion: txt(f.faccion), pts: parejas(f.pts), mas: mas(f.mas), ptsEn: Object.fromEntries(Object.entries(obj(f.ptsEn)).map(([k, o]) => [k, { pts: parejas(o?.pts), mas: mas(o?.mas), lidera: arr(o?.lidera).map(txt), apoya: arr(o?.apoya).map(txt), ...(o?.linea == null ? {} : { linea: !!o.linea }) }])),
  agente: parejas(f.agente), agenteMas: mas(f.agenteMas), reg: txt(f.reg), de: txt(f.de), demL: !!f.demL, cod: Array.isArray(f.cod) ? [txt(f.cod[0]), ent(f.cod[1])] : null,
  modelos: arr(f.modelos).filter(Boolean).map(m => ({ n: txt(m.n), M: txt(m.M), R: ent(m.R), SV: ent(m.SV), INV: ent(m.INV), invD: ent(m.invD), invC: ent(m.invC), H: ent(m.H), LD: txt(m.LD), OC: txt(m.OC), x: typeof m.x === 'number' ? m.x : /^\d+$/.test(m.x) ? +m.x : txt(m.x), sa: ent(m.sa), per: !!m.per })),
  ataques: arr(f.ataques).filter(Boolean).map(a => ({ n: txt(a.n), tipo: a.tipo === 'c' ? 'c' : 'd', alc: txt(a.alc).replace(/["”]/g, ''), A: dadoTxt(a.A) || '1', HP: txt(a.HP), F: ent(a.F), FP: -Math.abs(ent(a.FP)), D: dadoTxt(a.D) || '1', kw: arr(a.kw).map(txt), x: llevan(a.x), ...(a.g == null ? {} : { g: ent(a.g) }) })),
  hab: arr(f.hab).filter(Boolean).map(h => ({ n: txt(h.n), t: txt(h.t), en: txt(h.en), ...(h.cu ? { cu: txt(h.cu) } : {}), ...(h.f == null ? {} : { f: txt(h.f) }), ...(h.doc ? { doc: { f: txt(h.doc.f), q: txt(h.doc.q) } } : {}) })), claves: arr(f.claves).map(c => txt(c).toUpperCase()), lidera: arr(f.lidera).map(txt), apoya: arr(f.apoya).map(txt), vale: arr(f.vale).map(txt), legion: arr(f.legion).map(txt), ext: arr(f.ext).filter(x => x?.n).map(x => ({ n: txt(x.n), p: ent(x.p) })), sa: ent(f.sa), red: ['1', 'mitad'].includes(txt(f.red)) ? txt(f.red) : '', fx: limpiaX(f.fx),
  esp: enLista(f.esp).filter(Boolean).slice(0, 6).map(e => ({ n: txt(e.n), cu: txt(e.cu), d: txt(e.d), max: ent(e.max), nec: ent(e.nec), m: dadoTxt(e.m), t: arr(e.t).filter(Array.isArray).map(x => [ent(x[0]), ent(x[1]), dadoTxt(x[2])]), nota: txt(e.nota), mv: dadoTxt(e.mv), mvk: txt(e.mvk), veces: ent(e.veces), f: txt(e.f), muere: ent(e.muere) })),
  pack: f.pack ? 1 : 0, web: /^https:\/\//.test(f.web) ? txt(f.web) : '', cons: f.cons ? { b: txt(f.cons.b), m: txt(f.cons.m) } : null, ops: arr(f.ops).filter(o => o?.n).map(o => ({ n: txt(o.n), x: ent(o.x), H: ent(o.H) })), comp: txt(f.comp), eq: txt(f.eq), sineq: txt(f.sineq), une: arr(f.une).map(txt), guia: !!f.guia
});
const limpiaA = a => { const r = {}; for (const [k, v] of Object.entries(obj(a))) if (/^\d+$/.test(k)) r[k] = llevan(v); return Object.keys(r).length ? r : null; };
// Opciones de equipo marcadas: { número de la opción: 1 o 0 }
const limpiaO = o => { const r = {}; for (const [k, v] of Object.entries(obj(o))) if (/^\d+$/.test(k)) r[k] = ent(v) ? 1 : 0; return Object.keys(r).length ? r : null; };
// Reglas que duran hasta un turno: { k o n: cuál, h: turno en el que se acaba }
const limpiaH = (o, c) => o && txt(o[c]) ? { [c]: txt(o[c]), h: ent(o.h) } : null;
const limpiaE = e => ({ ...e, nombre: txt(e.nombre), jugador: txt(e.jugador), uid: txt(e.uid), faccion: txt(e.faccion), tam: ent(e.tam) || 2000, casa: !!e.casa, dest: arr(e.dest).map(txt), sg: txt(e.sg), notas: arr(e.notas).map(txt), unidades: arr(e.unidades).filter(Boolean).map((u, i) => ({ k: txt(u.k) || 'u' + i, f: txt(u.f), n: ent(u.n) || 1, pts: ent(u.pts), fase: txt(u.fase), nota: txt(u.nota), con: txt(u.con), arm: limpiaA(u.arm), ext: limpiaA(u.ext), ops: limpiaO(u.ops), mejora: u.mejora?.n ? { n: txt(u.mejora.n), p: ent(u.mejora.p) } : null })) });
// Un ataque a medias que llega de otro móvil: solo números, textos sin marcas y listas
const limpiaT = (v, d = 0) => d > 10 || v == null ? null : typeof v === 'string' ? v.slice(0, 500).replace(/[<>]/g, '') : typeof v === 'number' ? Number.isFinite(v) ? v : 0 : typeof v === 'boolean' ? v : Array.isArray(v) ? v.slice(0, 3000).map(x => limpiaT(x, d + 1)) : typeof v === 'object' ? Object.fromEntries(Object.entries(v).slice(0, 200).filter(([, x]) => x !== undefined).map(([k, x]) => [k.replace(/[^\w$|. -]/g, ''), limpiaT(x, d + 1)])) : null;
const valeT = t => !!(t && Array.isArray(t.ps) && Array.isArray(t.us) && Array.isArray(t.log) && Array.isArray(t.toca) && Array.isArray(t.bl?.g) && Array.isArray(t.m?.g) && t.e && t.m.g.length === t.bl.g.length);
const limpiaU = u => ({ nombre: txt(u.nombre).trim().slice(0, 24), c: Math.abs(ent(u.c)) % 8, alta: Number(u.alta) || 0, fac: txt(u.fac).slice(0, 60), ej: txt(u.ej).slice(0, 80) });
let PREU = 0, PERS = 0; // ver conPre, en 4k-turnos.js
const limpiaC = c => ({ u: Object.fromEntries(Object.entries(obj(c.u)).map(([k, n]) => [txt(k), Math.min(999, ent(n))]).filter(([, n]) => n > 0)) });
// De 2 a 6 jugadores. bd: su bando; ord: el orden de los turnos; gv: por dónde va la guía de la fase; av, ret, cint: ha avanzado, ha retrocedido o ha intentado cargar en ese turno; por: quién la eliminó
const nJ = b => Math.min(6, Math.max(2, arr(b?.j).length)), limpiaO2 = b => { const n = nJ(b), l = [...new Set([...arr(b.ord), b.pri ? 1 : 0, ...Array(n).keys()].map(ent))].filter(i => i >= 0 && i < n); return l; };
const limpiaUB = n => u => ({ p: /^[-\d,;]*$/.test(txt(u.p)) ? txt(u.p) : '', mi: txt(u.mi), an: Number.isInteger(u.an) && u.an >= 0 && u.an < 360 ? u.an : -1, gir: txt(u.gir), res: ent(u.res) ? 1 : 0, tr: Number.isInteger(u.tr) ? u.tr : -1, j: Math.min(n - 1, Math.max(0, ent(u.j))), av: txt(u.av), ret: txt(u.ret), cint: txt(u.cint), por: Number.isInteger(u.por) ? u.por : -1, k: txt(u.k), f: txt(u.f), n: ent(u.n), g: arr(u.g).map(g => ({ v: Math.max(0, ent(g?.v)), h: Math.max(0, ent(g?.h)) })), con: Number.isInteger(u.con) ? u.con : -1, hecho: txt(u.hecho), dis: /^[\d.]*\|[\dm:,]*(\|[01]*)?$/.test(txt(u.dis)) ? txt(u.dis) : '', chq: txt(u.chq), carg: txt(u.carg), usado: arr(u.usado).map(txt), acob: !!u.acob, sg: !!u.sg, arm: limpiaA(u.arm), ops: limpiaO(u.ops), mej: txt(u.mej), fur: ent(u.fur), ord: limpiaH(u.ord, 'n'), doc: limpiaH(u.doc, 'k'), mk: arr(u.mk).map(txt), lleg: txt(u.lleg), des: txt(u.des), ac: txt(u.ac), vg: txt(u.vg), pu: Number.isInteger(u.pu) ? u.pu : -1, pt: txt(u.pt), cg: u.cg ? 1 : 0 });
// Algo que se ha apuntado a mano y el rival tiene que aceptar
const limpiaPet = (p, n) => { const i = x => Number.isInteger(x) && x >= 0, q = arr(p?.q).filter(x => i(x) && x < n); return p && /^(mm|cor|otra|dd)$/.test(p.t) && i(p.de) && p.de < n && q.length ? { t: p.t, de: p.de, q, tx: txt(p.tx).slice(0, 400), i: ent(p.i), k: ent(p.k), n: ent(p.n), m: p.m === 'c' ? 'c' : 'd', y: p.y ? 1 : 0, l: arr(p.l).filter(x => /^(h\.\d+|(pv|pm)\.[0-5])$/.test(x?.[0]) && ent(x[1]) > 0).map(x => [x[0], Math.min(99, ent(x[1]))]) } : null; };
const limpiaB = b => ({ id: txt(b.id), ini: Number(b.ini) || 0, tir: valeT(b.tir) ? limpiaT(b.tir) : null, ord: limpiaO2(b), gv: { m: txt(b.gv?.m), l: arr(b.gv?.l).map(txt), cj: ent(b.gv?.cj) }, j: Array.from({ length: nJ(b) }, (_, i) => { const j = obj(b.j?.[i]); return { mi: limpiaMi(j.mi), dl: j.dl ? 1 : 0, bd: Number.isInteger(j.bd) ? j.bd : i, nom: txt(j.nom), uid: txt(j.uid), ej: txt(j.ej), fac: txt(j.fac), dest: arr(j.dest).map(txt), casa: !!j.casa, cmd: !!j.cmd, pv: ent(j.pv), pm: ent(j.pm), est: arr(j.est).map(txt), vu: arr(j.vu).map(txt), waa: ent(j.waa), waaU: !!j.waaU, doc: limpiaH(j.doc, 'k'), docU: arr(j.docU).map(txt), usos: arr(j.usos).map(txt), un: arr(j.un).filter(Boolean).map(limpiaUB(nJ(b))) }; }), tam: ent(b.tam), ronda: ent(b.ronda) || 1, turno: Math.min(nJ(b) - 1, Math.max(0, ent(b.turno))), pri: limpiaO2(b)[0], obj: txt(b.obj), fase: Math.min(4, Math.max(0, ent(b.fase))), fin: !!b.fin, ani: b.ani ? 1 : 0, sigue: b.sigue ? 1 : 0, dd: [1, 2].includes(b.dd) ? b.dd : 0, pet: limpiaPet(b.pet, nJ(b)), mis: b.mis ? 1 : 0, gi: Math.min(6, Math.max(0, ent(b.gi))), tn: limpiaTn(b.tn), mu: arr(b.mu).map(q => [txt(q?.[0]), ent(q?.[1]), ent(q?.[2])]), du: b.du ? 1 : 0, ia: b.ia ? 1 : 0, nia: [1, 3].includes(b.nia) ? b.nia : 0, cs: b.cs ? 1 : 0, cola: arr(b.cola).slice(0, 40).map(x => limpiaT(x)).filter(x => x && Array.isArray(x.ps) && Array.isArray(x.es) && Array.isArray(x.sa)), me: b.me ? { t: Math.min(2, Math.max(0, ent(b.me.t))), m: /^(\d\d|azar)$/.test(b.me.m) ? b.me.m : '', at: b.me.at ? 1 : 0, w: Math.min(3, Math.max(0, ent(b.me.w))) } : null, log: arr(b.log).map(txt), t: Number(b.t) || 0, u: arr(b.u).filter(Boolean).map(limpiaUB(nJ(b))) });

// ---- Datos: base publicada + lo guardado (manda lo guardado)
// alm: dónde se guarda. En claude.ai, la base de datos de la página; en GitHub, este móvil y los del grupo (0-red.js)
const base = { fichas: [], ejercitos: [], facciones: [], reglas: {} }, nube = { fichas: {}, ejercitos: {}, usuarios: {}, colecciones: {}, fotos: {}, batallas: {} };
// IAA: la máquina de entrenar está jugando lo suyo (4u-maquina)
let IAA = 0;
let F = new Map(), E = new Map(), U = new Map(), alm = null, sample = null, fotosOK = null;
const listo = {}, Col = new Intl.Collator('es'), VER = new Map(); let enOrden = [];
// Una ficha retocada con una versión anterior de la app conserva lo que el editor no toca: su códex, su legión y su precio de agente
const hereda = (y, o) => { if (o) for (const c of ['cod', 'reg', 'de', 'demL', 'agente', 'agenteMas']) if (o[c] && !(Array.isArray(y[c]) ? y[c].length : y[c])) y[c] = o[c]; return y; };
function mezclar() {
  for (const [k, set] of [['fichas', m => F = m], ['ejercitos', m => E = m]]) {
    const m = new Map(base[k].map(x => [x.id, x]));
    for (const [id, x] of Object.entries(nube[k])) x.borrado ? m.delete(id) : x.original ? 0 : m.set(id, { ...(k === 'fichas' ? hereda(limpiaF(x), m.get(id)) : limpiaE(x)), id, propio: true });
    set(m);
  }
  U = new Map(Object.entries(nube.usuarios).filter(([id, x]) => !x.borrado && /^[a-z0-9-]{1,40}$/.test(id)).map(([id, x]) => [id, { id, ...limpiaU(x) }]).filter(([, x]) => x.nombre).sort((a, b) => a[1].alta - b[1].alta));
  enOrden = [...F.values()].sort((a, b) => Col.compare(a.nombre, b.nombre));
  // La misma unidad con otros números en otra legión: «ficha|facción» -> la ficha de esa legión
  VER.clear(); for (const f of enOrden) if (f.de) VER.set(f.de + '|' + f.faccion, f.id);
}
async function guardar(col, o) {
  const { id, propio, ...r } = o, limpio = JSON.parse(JSON.stringify(r));
  if (!alm || !listo[col]) { aviso('Todavía estoy cargando lo guardado. Prueba en unos segundos.'); return false; }
  const antes = nube[col][id]; nube[col][id] = limpio; mezclar();
  try { await alm.guarda(col + '/' + id, limpio); return true; }
  catch (e) { if (nube[col][id] === limpio) { if (antes) nube[col][id] = antes; else delete nube[col][id]; mezclar(); } aviso(e?.code === 'invalid_argument' ? 'No se ha guardado: tu cuenta solo puede mirar' : e?.code === 'quota_exceeded' ? 'No se ha guardado: no queda espacio' : 'No se ha guardado. Prueba otra vez'); return false; }
}
// Lo que venía con la app y se ha cambiado vuelve a su versión original; lo demás se borra
const esBase = (col, id) => (base[col] || []).some(x => x.id === id) && !!nube[col][id] && !nube[col][id].original;
const borrar = (col, id) => guardar(col, esBase(col, id) ? { id, original: true } : { id, borrado: true });

// ---- Estado
const S = { v: 3, modo: 'c', lib: [], libE: ['', ''], atU: 0, deU: 1, atJ: 0, nAt: {}, ctx: {}, man: {}, on: {}, pac: '', fil: '', fac: '', cxq: '', cxf: '', cxi: '', cxa: [], zoom: false, pos: 'ataco', est: '', tir: null, ant: null, borr: null, bat: null, bid: '', pend: false, yo: '', abU: '', sb: null, mres: null, pre: { j: ['', ''], e: ['', ''], sin: [[], []], cmd: [null, null], tam: 2000 } };
try { const g = JSON.parse(localStorage.getItem('fm-estado') || '{}'); if (g.v === 3) Object.assign(S, g); if (S.bat?.id) { S.bat = limpiaB(S.bat); S.tir = S.bat.tir && S.bat.tir.id !== S.visto ? S.bat.tir : S.tir?.bat ? null : S.tir; } } catch {}
const persistir = () => { if (IAA) return; if (PREU) { PERS = 1; return; } try { const { ant, tir, ...x } = S; if (tir && !tir.bat) x.tir = tir; localStorage.setItem('fm-estado', JSON.stringify(x)); } catch {} };

// ---- Vocabulario: los términos oficiales en español de la 11ª
const KW = { 'rapid fire': 'Fuego rápido', 'sustained hits': 'Golpes sostenidos', 'lethal hits': 'Impactos letales', 'devastating wounds': 'Heridas devastadoras', 'twin-linked': 'Acoplada', 'ignores cover': 'Ignora cobertura', 'indirect fire': 'Indirecta', 'extra attacks': 'Ataques adicionales', 'one shot': 'Disparo único', torrent: 'Ráfaga', blast: 'Área', melta: 'Fusión', heavy: 'Pesada', assault: 'Asalto', pistol: 'Pistola', precision: 'Precisión', hazardous: 'De riesgo', lance: 'Lanza', psychic: 'Psíquica', cleave: 'Tajar', conversion: 'Conversión' };
const KW2 = { 'impactos sostenidos': 'sustained hits', 'fuego indirecto': 'indirect fire', torrente: 'torrent', explosiva: 'blast', peligrosa: 'hazardous', 'a quemarropa': 'pistol' };
const CL = { INFANTRY: 'infantería', VEHICLE: 'vehículo', MONSTER: 'monstruo', CHARACTER: 'personaje', 'EPIC HERO': 'héroe épico', PSYKER: 'psíquico', MOUNTED: 'montado', BEAST: 'bestia', SWARM: 'enjambre', WALKER: 'bípode', FLY: 'volar', CAPTAIN: 'capitán', CHAPLAIN: 'capellán', LIBRARIAN: 'bibliotecario', LIEUTENANT: 'teniente', APOTHECARY: 'apotecario', TECHMARINE: 'tecnomarine', ANCIENT: 'portaestandarte', 'CHAPTER MASTER': 'señor de capítulo', 'DEATH COMPANY': 'compañía de la muerte', AIRCRAFT: 'aeronave', FORTIFICATION: 'fortificación', ARTILLERY: 'artillería', DAEMON: 'demonio', BATTLELINE: 'línea de batalla', 'DEDICATED TRANSPORT': 'transporte asignado', TRANSPORT: 'transporte', CHAOS: 'Caos', UNDIVIDED: 'Caos indiviso', IMPERIUM: 'Imperio', TITANIC: 'titánico', TOWERING: 'imponente', TERMINATOR: 'exterminador', 'JUMP PACK': 'retrorreactor', GRENADES: 'granadas', SMOKE: 'humo', DAMNED: 'malditos', 'WAR DOG': 'perro de guerra', 'BEAST SNAGGA': 'Beast Snagga', 'SPEED FREEKS': 'Speed Freeks', WAGON: 'Wagon', ABHUMAN: 'abhumano', RECON: 'reconocimiento', 'MILITARUM TEMPESTUS': 'Militarum Tempestus', KASRKIN: 'Kasrkin', ORDNANCE: 'artillería pesada', 'ADEPTUS ASTARTES': 'Adeptus Astartes', DEATHWING: 'Ala de Muerte', RAVENWING: 'Ala de Cuervo', GRAVIS: 'Gravis', PHOBOS: 'Phobos', TACTICUS: 'Tacticus', MUTANT: 'mutante', PRIMARCH: 'primarca', POSSESSED: 'poseído', RUBRICAE: 'rubricae', HORROR: 'horrores', FIGURE: 'figura', DREADNOUGHT: 'dreadnought', OFFICER: 'oficial', REGIMENT: 'regimiento', PLATOON: 'pelotón', SQUADRON: 'escuadrón', RETINUE: 'séquito', COMMISSAR: 'comisario', INQUISITOR: 'inquisidor', 'TECH-PRIEST': 'tecnosacerdote', PENITENT: 'penitente', SYNAPSE: 'sinapsis', BATTLESUIT: 'armadura de combate', NOBLE: 'noble', GROTS: 'grots', 'C’TAN': 'C’tan', "C'TAN": 'C’tan', KHORNE: 'Khorne', TZEENTCH: 'Tzeentch', NURGLE: 'Nurgle', SLAANESH: 'Slaanesh' };
const claveES = c => CL[String(c).toUpperCase()] || String(c)[0] + String(c).slice(1).toLowerCase();
const PLU = { MONSTER: 'monstruos', VEHICLE: 'vehículos', INFANTRY: 'infantería', CHARACTER: 'personajes', PSYKER: 'psíquicos', MOUNTED: 'montados' }, plu = c => c.split('/').map(x => PLU[x.toUpperCase()] || claveES(x)).join(' y '), sinPlu = t => t.split(/ y /).map(x => Object.keys(PLU).find(c => norm(PLU[c]) === norm(x)) || Object.keys(CL).find(c => norm(CL[c]) === norm(x)) || x.trim().toUpperCase()).join('/');
const kwES = k => {
  const [a, c] = String(k).split(/ vs /i), t = a.toLowerCase(), fin = c ? (/^non-/i.test(c) ? ' salvo contra ' : ' contra ') + plu(c.replace(/^non-/i, '')) : '';
  if (t.startsWith('anti-')) { const m = t.match(/^anti-(non-)?(.+?)\s+(\d\+|\?)$/); return m ? `Anti-${m[1] ? 'todo salvo ' + plu(m[2]) : m[2].split('/').map(claveES).join('/')} ${m[3] === '?' ? '(falta el número)' : m[3]}` : k; }
  for (const e in KW) if (t.startsWith(e)) return KW[e] + t.slice(e.length).toUpperCase() + fin; return k;
};
const kwEN = k => {
  let or = String(k).trim(), vs = ''; const v = or.match(/^(.+?) (salvo )?contra (.+)$/i); if (v) { or = v[1]; vs = ` vs ${v[2] ? 'NON-' : ''}${sinPlu(v[3])}`; } const t = norm(or);
  if (/^anti/i.test(or)) { const m = or.match(/^anti-?\s*(todo salvo )?(.+?)\s+(\d)\+/i); return m ? `Anti-${m[1] ? 'NON-' + sinPlu(m[2]) : m[2].split('/').map(sinPlu).join('/')} ${m[3]}+` : or; }
  for (const [es, en] of [...Object.entries(KW).map(([a, b]) => [b, a]), ...Object.entries(KW2)]) if (t.startsWith(norm(es))) return (en + ' ' + or.slice(es.length).trim()).trim() + vs; return or + vs;
};
const tieneC = (f, c) => (f?.claves || []).includes(c), esMV = f => tieneC(f, 'VEHICLE') || tieneC(f, 'MONSTER');
const hpTxt = a => parseInt(a.HP) ? parseInt(a.HP) + '+' : 'auto';
const alcT = a => a.alc ? a.alc + '"' : '—';
const linea = a => `${a.tipo === 'c' ? 'Combate' : `Alc\u00a0${alcT(a)}`} · A\u00a0${a.A} · ${a.tipo === 'c' ? 'HA' : 'HP'}\u00a0${hpTxt(a)} · F\u00a0${a.F} · FP\u00a0${String(a.FP).replace('-', '−')} · D\u00a0${a.D}`;
const perfil = m => [['M', m.M], ['R', m.R], ['S', m.SV + '+'], ['H', m.H], ['L', m.LD], ['CO', m.OC], ...(m.INV || m.invD || m.invC ? [['S Inv', [m.INV && m.INV + '+', (m.invD || m.invC) && (m.invD || m.invC) + '+*'].filter(Boolean).join('/')]] : [])];
const stats = f => f.modelos.map(m => `${f.modelos.length > 1 && m.n ? `<b>${esc(m.n)}</b>` : ''}<div class="stats">${perfil(m).map(([a, b]) => `<div><span>${a}</span>${esc(b)}</div>`).join('')}</div>`).join('') + (f.modelos.some(m => m.invD || m.invC) ? `<p class="nota">* ${f.modelos.some(m => m.INV) ? 'La segunda' : 'La'} invulnerable solo vale ${f.modelos.some(m => m.invC) ? 'en combate' : 'contra disparos'}.</p>` : '');
const lista = f => !!f?.modelos?.length, prov = f => f.prov ? `<p class="prov">${esc(f.prov === true ? 'Ficha provisional, sin comprobar' : f.prov)}</p>` : '';
const ordenF = () => enOrden;
const nomF = id => F.get(id)?.nombre || id;
// Los packs oficiales no traen los puntos de las mejoras, ni el coste de dos estratagemas; los de fuera del Caos, tampoco los PD de sus destacamentos. El nombre oficial en español va detrás del inglés
const pmT = c => c == null ? 'coste sin datos' : `${c} PM`, ptsT = p => p == null ? 'puntos sin datos' : `${p} puntos`, conES = x => x.es ? `${x.n} (${x.es})` : x.n, pdT = d => d.pd == null ? 'PD sin datos' : `${d.pd} PD`;

// ---- Efectos que cambian una tirada: qué hacen, en palabras
const SI = { furia: 'si está enfurecida', objU: 'si ella o su objetivo está en un objetivo', objA: 'si está en un objetivo', a6: 'a 6" o menos', a9: 'a 9" o menos', a12: 'a 12" o menos', llego: 'si ha llegado este turno', desemb: 'si ha desembarcado este turno', mitad: 'a media distancia', mermA: 'si está mermada', medioA: 'si está bajo mitad', choque: 'si una de las dos ha cargado', r7: 'si nadie del objetivo tiene R 7 o más', orden: 'si tiene una orden', ordenFR: 'con la orden First Rank, Fire!', cob: 'si tiene cobertura', devas: 'con la doctrina devastadora', tact: 'con la doctrina táctica', asalto: 'con la doctrina de asalto', pers: 'si lleva un personaje', carga: 'si ha cargado', quieto: 'si no se ha movido', obj: 'contra quien está en un objetivo', merm: 'contra unidades mermadas', medio: 'contra unidades bajo mitad', acob: 'contra unidades acobardadas', acobM: 'contra unidades acobardadas o bajo mitad', acobH: 'contra unidades acobardadas, a mitad o menos', acobR: 'contra unidades acobardadas o mermadas', acobA: 'si quien ataca está acobardado', acobHA: 'si quien ataca está acobardado, a mitad o menos', afl: 'contra Afligidos', pacto: 'con Pacto oscuro', dan: '', pm: 'quedan PM', fase: 'no se ha usado ya en esta fase' };
function fxTxt(x) {
  const p = [], s = v => (v > 0 ? '+' : '−') + Math.abs(v), df = /^def|^auraD|^port|^ofi/.test(x.q);
  if (x.mHit) p.push(`${s(x.mHit)} a impactar${df ? 'le' : ''}`); if (x.mWound) p.push(`${s(x.mWound)} a herir${df ? 'le' : ''}`); if (x.mWF) p.push(`${s(x.mWF)} a herirle si la F supera su R`); if (x.mWR) p.push(`${s(x.mWR)} a herir si su F es menor que la R`);
  if (x.hpMas) p.push(`mejora en ${x.hpMas} la ${x.a === 'c' ? 'HA' : 'HP'}`); if (x.rrHit) p.push(x.rrHit === 'todo' ? 'repite para impactar' : 'repite los 1 al impactar'); if (x.rrWound) p.push(x.rrWound === 'todo' ? 'repite para herir' : x.rrWound === 'dos' ? 'repite los 1 y los 2 al herir' : 'repite los 1 al herir'); if (x.rrD) p.push('repite el daño');
  if (x.critHit) p.push(`impacto crítico con ${x.critHit}+`); if (x.critWound) p.push(`herida crítica con ${x.critWound}+`); if (x.letal) p.push('impactos letales'); if (x.sost) p.push(`golpes sostenidos ${x.sost}`); if (x.dev) p.push('heridas devastadoras');
  if (x.igmod) p.push('ignora lo que empeora su puntería'); if (x.igcob) p.push('ignora la cobertura'); if (x.cob) p.push('tiene Sigilo'); if (x.prec) p.push('Precisión'); if (x.lanza) p.push('Lanza'); if (x.pesada) p.push('Pesada'); if (x.riesgo) p.push(x.riesgo > 1 ? `De riesgo, con ${x.riesgo} tiradas por arma` : 'De riesgo'); if (x.kwMas) p.push(...x.kwMas.map(k => k[0] === '+' ? `suma ${kwES(k.slice(1))}` : kwES(k))); if (x.mRie) p.push('+1 a las tiradas de riesgo'); if (x.sinArea) p.push('pierde Área'); if (x.sinTrab) p.push('dispara trabado sin penalización'); if (x.siMitad) p.push('siempre cuenta como a media distancia'); if (x.minH) p.push(`le impactan con ${x.minH}+ como mucho`); if (x.ov) p.push(`en disparos preventivos impacta con ${x.ov}+`); if (x.aSon) p.push(`pasa a tener ${x.aSon} ataques`); if (x.danoFijo) p.push(`su Daño pasa a ser ${x.danoFijo}`); if (x.furia) p.push('está enfurecida: invulnerable 5+'); if (x.doc3) p.push('tiene las tres doctrinas a la vez'); if (x.ord2) p.push('puede tener dos órdenes a la vez');
  const cada = x.num ? ` por cada una de las ${x.numT.toLowerCase()}` : x.xN ? ` por cada ${x.xN} miniaturas` : ''; if (x.aMas) p.push(`${s(x.aMas)} ${Math.abs(x.aMas) === 1 ? 'ataque' : 'ataques'}${cada}`); if (x.fMas) p.push(`${s(x.fMas)} F${cada}`); if (x.fp) p.push(df ? `el FP que recibe empeora en ${Math.abs(x.fp)}` : `${s(x.fp)} FP`); if (x.danoMas) p.push(`${s(x.danoMas)} D`);
  if (x.mSave) p.push(`${s(x.mSave)} a la salvación${x.d1 ? ' contra Daño 1' : ''}`); if (x.mR) p.push(`${s(x.mR)} R`); if (x.mRd) p.push(`${s(x.mRd)} a la R del objetivo`); if (x.sv) p.push(`salvación ${x.sv}+`); if (x.svM) p.push(`mejora en 1 la salvación, hasta ${x.svM}+`); if (x.inv) p.push(`invulnerable ${x.inv}+`); if (x.sa) p.push(`No hay dolor ${x.sa}+${x.q === 'ofi' ? ' a los oficiales' : ''}`); if (x.saM) p.push(`No hay dolor ${x.saM}+ contra heridas mortales`); if (x.red) p.push(x.red === 'mitad' ? 'recibe la mitad de daño' : 'recibe 1 menos de daño');
  const c = [...(x.a && !x.hpMas ? [x.a === 'c' ? 'en combate' : 'al disparar'] : []), ...(x.kw ? ['con armas ' + x.kw.split('|').map(k => ({ psychic: 'psíquicas', torrent: 'de Ráfaga', melta: 'de Fusión', heavy: 'Pesadas', rapid: 'de Fuego rápido', pistol: 'de Pistola' }[k] || k)).join(' o ')] : []), ...(x.arma ? ['con ' + x.arma] : []), ...(x.minA ? [`con ${x.minA} miniaturas o más`] : []), ...(x.op ? ['si lleva ' + x.op] : []), ...(x.con ? [(df ? 'cuando ataca ' : 'contra ') + x.con.map(claveES).join(', ')] : []), ...(x.no ? [(df ? 'no si ataca ' : 'no contra ') + x.no.map(claveES).join(', ')] : []), ...(x.si || []).map(k => SI[k]).filter(Boolean), ...(x.dan ? [`con ${x.dan} heridas o menos`] : [])];
  return p.join(', ') + (c.length ? ` (${c.join('; ')})` : '');
}
