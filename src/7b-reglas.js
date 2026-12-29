// ---- Reglas: la guía por capítulos (data/guia.json) y un buscador que entiende preguntas. Mira también los ejércitos y las habilidades de las fichas
const neg = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/__(.+?)__/g, '<i>$1</i>').replace(/\u0001/g, '<mark>').replace(/\u0002/g, '</mark>'), liso = t => String(t).replace(/\*\*|__/g, '');
const listaB = ([k, a]) => `<${k} class="lis">${a.map(([t, s]) => `<li>${neg(t)}${s ? `<ul class="lis">${s.map(y => `<li>${neg(y[0])}</li>`).join('')}</ul>` : ''}</li>`).join('')}</${k}>`;
const tablaB = ([, c, l]) => `<table class="stack"><thead><tr>${c.map(x => `<th>${neg(x)}</th>`).join('')}</tr></thead><tbody>${l.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${esc(liso(c[i] || ''))}"` : ''}>${neg(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const bloque = b => b[0] === 'h' ? `<h3>${neg(b[1])}</h3>` : b[0] === 'h3' ? `<h4>${neg(b[1])}</h4>` : b[0] === 'p' ? `<p>${neg(b[1])}</p>` : b[0] === 't' ? tablaB(b) : b[0] === 'c' ? `<div class="caja">${b[2] ? `<h4>${neg(b[2])}</h4>` : ''}${b[3].map(bloque).join('')}</div>` : listaB(b);
const nomCap = c => (c.n ? c.n + '. ' : '') + c.t, bloques = c => c.b.map((b, i) => `<div id="b-${c.id}-${i}">${bloque(b)}</div>`).join('');
function capitulo(id) {
  conDatos(['guia'], G => {
    const i = G.caps.findIndex(c => c.id === id), c = G.caps[i]; if (!c) return main.innerHTML = '<p>Ese capítulo no existe.</p><a href="#reglas">Ver las reglas</a>'; const a = G.caps[i - 1], z = G.caps[i + 1], f = c.f && facDe(c.f);
    main.innerHTML = `${vuelta()}<a class="btn volver" href="#reglas">Todas las reglas</a><article class="ficha guia"><h2>${esc(nomCap(c))}</h2><p class="nota">Del documento ${esc(G.partes[c.p].d)}, página ${c.pg}.</p>${f?.regla.length ? `<button data-est="${esc(f.id)}">Su regla, destacamentos y estratagemas</button>` : ''}${bloques(c)}</article><div class="fila" style="margin-top:14px">${a ? `<a class="btn" href="#regla-${a.id}">Anterior: ${esc(a.t)}</a>` : ''}${z ? `<a class="btn" href="#regla-${z.id}">Siguiente: ${esc(z.t)}</a>` : ''}</div>`;
    if (S.rgb != null) { const n = S.rgb; S.rgb = null; requestAnimationFrame(() => { const el = $(`#b-${id}-${n}`); if (!el) return; el.classList.add('luce'); el.scrollIntoView({ block: 'center' }); }); }
  });
}
// En la batalla: los capítulos de la fase en la que estáis
const FASER = [['5'], ['6'], ['7', '8'], ['9'], ['10', '8']], dentroR = i => FASER[i].map(id => { const c = cx.guia.caps.find(x => x.id === id); return `${FASER[i].length > 1 ? `<h3>${esc(c.t)}</h3>` : ''}${c.b.map(bloque).join('')}`; }).join('');
const faseR = i => `<details class="regla guia" id="rfase" ${S.abR ? 'open' : ''}><summary>Cómo va la fase de ${FASES[i].n.toLowerCase()}, paso a paso</summary><div>${S.abR && cx.guia ? dentroR(i) : ''}</div></details>`;
async function abreR(d) { const el = d.lastElementChild; if (!d.open || el.innerHTML) return; el.innerHTML = '<p class="nota">Abriendo…</p>'; try { await traeCx('guia'); el.innerHTML = dentroR(S.bat.fase); } catch { el.innerHTML = '<p>No se ha podido abrir. Cierra y prueba otra vez.</p>'; } }

// ---- El buscador. Cada regla es una entrada con sus palabras reducidas a la raíz; pesan más las raras y las del título
const HUECAS = new Set('a al algo aqui asi aun como con cual cuales cuando cuanto cuantos cuanta cuantas de del desde despues donde e el ella ellos en entonces eres es esa ese eso esta estan estar este esto estos estas estoy fue ha han has hay he hace hacer hago hasta la las le les lo llevar llevo los luego mas me mi mis muy ni nos o para pero poder podemos por porque puede pueden puedes puedo que quien quiero se sea ser si sobre son su sus tambien te tengo tener tiene tienen tu tus un una uno unos unas va vale van ver vez voy y ya yo'.split(' '));
const IRR = { hier: 'heri', muev: 'movi', move: 'movi', vuel: 'vola', repit: 'repet', muer: 'mori', muert: 'mori', avanc: 'avanz', cargu: 'carg', fuerz: 'fuer', adjunt: 'adjunt' };
const raizP = w => { if (/\d/.test(w) || w.length < 5) return IRR[w] || w; let r = w.replace(/(aciones|acion|iciones|icion|amientos?|imientos?|mente|ando|iendo|yendo|aron|ieron|adoras?|adores|ador|edores|edor|adas?|ados?|idas?|idos?|arse|erse|irse|aban?|aran?|aras|amos|emos|imos|an|en|ar|er|ir|as|es|os|a|e|o|s)$/, ''); if (r.length < 4) r = w.slice(0, 4); return IRR[r] || r; };
const pals = t => norm(t).split(' ').filter(w => w && !HUECAS.has(w) && (w.length > 1 || /\d/.test(w))).map(raizP);
// Otras maneras de decirlo, y los nombres en inglés
const SINON = { correr: 'avanzar', esprintar: 'avanzar', sprint: 'avanzar', advance: 'avanzar', melee: 'combate', cuerpo: 'combate', fight: 'combate', pelear: 'combate', luchar: 'combate', moral: 'acobardamiento', miedo: 'acobardamiento', battleshock: 'acobardamiento', shock: 'acobardada', cover: 'cobertura', cubierto: 'cobertura', tapado: 'cobertura visible', overwatch: 'disparos preventivos', deepstrike: 'despliegue rapido', strike: 'despliegue rapido', teleportar: 'despliegue rapido', fnp: 'dolor', huir: 'retroceder huida', escapar: 'retroceder', retirarse: 'retroceder', retirarme: 'retroceder', retreat: 'retroceder', reroll: 'repetir', cp: 'mando pm', oc: 'control objetivos', stealth: 'sigilo', shoot: 'disparo', charge: 'carga', tanque: 'vehiculo', coche: 'transporte', bajar: 'desembarcar', bajarse: 'desembarcar', subir: 'embarcar', subirse: 'embarcar', meter: 'embarcar unirse', ganar: 'victoria puntos', punteria: 'impactar', armadura: 'salvacion', invul: 'invulnerable', lider: 'lider unirse', granadas: 'explosivos granadas', granada: 'explosivos granadas', muro: 'terreno', ruina: 'terreno', ruinas: 'terreno', bosque: 'terreno', empezar: 'inicio', enganchado: 'trabada', atascado: 'trabada', pegado: 'trabada', trabarse: 'trabada', apuntar: 'objetivo', aliados: 'aliados mezclar', juntar: 'mezclar unirse' };
const FRASES = [['deep strike', 'despliegue rapido'], ['fall back', 'retroceder'], ['feel no pain', 'no hay dolor'], ['battle shock', 'acobardamiento'], ['lone operative', 'agente solitario'], ['fights first', 'combatir primero'], ['deadly demise', 'final violento'], ['firing deck', 'cubierta de disparo'], ['heroic intervention', 'intervencion heroica'], ['tank shock', 'impacto aplastante'], ['insane bravery', 'valor insensato'], ['command re roll', 'repeticion de mando'], ['counter offensive', 'contraofensiva'], ['smokescreen', 'pantalla de humo'], ['rapid ingress', 'insercion rapida'], ['fire overwatch', 'disparos preventivos'], ['epic challenge', 'desafio epico'], ['strategic reserves', 'reservas estrategicas'], ['scouts', 'avanzadilla'], ['infiltrators', 'infiltradores'], ['hover', 'planeador'], ['torrente', 'rafaga'], ['impactos sostenidos', 'golpes sostenidos'], ['fuego indirecto', 'indirecta'], ['cuerpo a cuerpo', 'combate'], ['linea de vision', 'visibilidad'], ['primero en combatir', 'combatir primero'], ...Object.entries(KW).filter(([a]) => / /.test(a) || ['torrent', 'blast', 'melta', 'lance', 'cleave', 'hazardous', 'heavy', 'assault', 'pistol'].includes(a)).map(([a, b]) => [norm(a), norm(b)])];
let indR = null;
function indiceR() {
  if (indR?.de === F && indR.n === base.facciones.length) return indR; const L = [], uni = new Map(), pon = (g, o) => L.push({ g, ...o });
  for (const c of cx.guia.caps) {
    let h = ''; const va = (b, i) => {
      if (b[0] === 'h' || b[0] === 'h3') h = b[1]; else if (b[0] === 'p') pon('g', { c, i, h, x: b[1] }); else if (b[0] === 't') for (const r of b[2]) pon('g', { c, i, h, x: r.map((y, k) => k ? `${b[1][k] && r.length > 2 ? liso(b[1][k]) + ': ' : ''}${y}` : /^\*\*/.test(y) ? y : `**${liso(y)}**`).filter(y => liso(y)).join('. ').replace(/\.\./g, '.') });
      else if (b[0] === 'c') { const q = h; h = b[2] || h; b[3].forEach(y => va(y, i)); h = q; } else for (const [t, s] of b[1]) { pon('g', { c, i, h, x: t }); for (const y of s || []) pon('g', { c, i, h, x: y[0] }); }
    }; c.b.forEach(va);
  }
  for (const f of base.facciones) {
    const e = (n, s, x, cu) => pon('e', { n, s, f: f.nombre, id: f.id, x: (cu ? `__${cu}.__ ` : '') + x });
    for (const r of f.regla) e(r.n, `Regla de ${f.nombre}`, r.t, r.cu); for (const o of f.ord || []) e(o.n, `Orden de ${f.nombre}`, o.t); for (const o of f.doct || []) e(o.n, `Doctrina de ${f.nombre}`, o.t);
    for (const d of f.dest) { const s = `${d.n}, de ${f.nombre}`; e(d.n, `Destacamento de ${f.nombre}, ${pdT(d)}`, d.t); for (const o of d.ord || []) e(o.n, `Orden de ${s}`, o.t); for (const m of d.mejoras || []) e(conES(m), `Mejora de ${s}: ${ptsT(m.p)}`, m.t, [m.qn, m.cu].filter(Boolean).join('. ')); for (const y of d.estr || []) e(conES(y), `Estratagema de ${s}: ${pmT(y.c)}`, y.t, [y.cu, y.ob].filter(Boolean).join('. ')); }
  }
  for (const f of F.values()) for (const h of f.hab || []) { const k = norm(h.n) + '|' + h.t, y = uni.get(k); if (y) y.de.push(f); else { const o = { n: h.n, x: (h.cu ? `__${h.cu}.__ ` : '') + h.t, de: [f] }; uni.set(k, o); pon('u', o); } }
  // Dónde está cada palabra y cuánto pesa ahí
  const P = new Map(); let suma = 0;
  L.forEach((e, k) => {
    const w = new Map(), mete = (t, v) => { for (const p of pals(t)) w.set(p, Math.max(w.get(p) || 0, v)); }, cab = e.x.match(/^\*\*(.+?)\*\*/)?.[1]; const cu = pals(liso(e.x)); suma += e.l = cu.length; for (const p of cu) w.set(p, (w.get(p) || 0) + 1); for (const [p, v] of w) w.set(p, v / (v + 1.2) * 2.2);
    if (e.g === 'g') { mete(e.c.t, 1.7); mete(e.h, 2); if (cab) mete(cab, 3); } else { mete(e.n, 4); mete(e.s || e.de.slice(0, 6).map(f => f.nombre).join(' '), 1.6); }
    for (const [p, v] of w) (P.get(p) || P.set(p, []).get(p)).push([k, v]);
  });
  return indR = { de: F, n: base.facciones.length, L, P, med: suma / L.length, voc: [...P.keys()] };
}
function buscaR(q) {
  const I = indiceR(), n0 = norm(q), n = FRASES.reduce((s, [a, b]) => (' ' + s + ' ').replace(` ${a} `, ` ${b} `).trim(), n0), T = new Map(), N = I.L.length, usadas = new Set(), b = S.bat && !S.bat.fin ? S.bat : null, enJ = new Set(b ? b.j.map(j => j.fac) : []), fs = new Set(b ? b.u.map(u => u.f) : []);
  for (const w of n.split(' ')) { if (!w || HUECAS.has(w) || w.length < 2 && !/\d/.test(w)) continue; T.set(raizP(w), [[raizP(w), 1], ...(SINON[w] ? pals(SINON[w]).map(x => [x, .8]) : [])]); }
  const pt = new Float64Array(N), hay = new Uint8Array(N); let z = 0, falta = 0;
  for (const alt of T.values()) {
    z++; const mejor = new Map(); for (const [t, v] of alt) for (const p of I.voc) { const s = p === t ? 1 : t.length > 3 && p.startsWith(t) ? .75 : p.length > 3 && t.startsWith(p) && t.length - p.length < 3 ? .7 : 0; if (!s) continue; usadas.add(p); const l = I.P.get(p), idf = Math.log(1 + N / l.length); for (const [k, w] of l) mejor.set(k, Math.max(mejor.get(k) || 0, w * idf * s * v)); }
    if (!mejor.size) { falta++; continue; } for (const [k, v] of mejor) { pt[k] += v; hay[k]++; }
  }
  const de = Math.max(1, z - falta), r = []; for (let k = 0; k < N; k++) if (hay[k]) { const e = I.L[k]; let p = pt[k] * Math.pow(hay[k] / de, 1.6) / Math.sqrt(.55 + .45 * Math.max(.6, e.l / I.med)); if (e.g === 'g') p *= [1.15, 1.35, 1.1, .7, .5, .4][e.c.p]; else if (e.g === 'e' ? enJ.has(e.f) : e.de.some(f => fs.has(f.id))) p *= 1.6; if (e.n && (norm(e.n) === n0 || norm(e.n) === n)) p *= 3; r.push([p, e]); }
  return { l: r.sort((a, b) => b[0] - a[0]), usadas, traducida: n !== n0 || n0.split(' ').some(w => SINON[w]) };
}
const marcaR = (t, u) => t.replace(/[\p{L}\p{N}]+/gu, w => w.length > 2 && !HUECAS.has(norm(w)) && u.has(raizP(norm(w))) ? `\u0001${w}\u0002` : w);
// Las mejores de cada clase; de la guía se juntan las que van bajo el mismo título
function mejoresR(q) {
  const { l, usadas, traducida } = buscaR(q), top = l[0]?.[0] || 0, de = (g, n, c) => l.filter(([p, e]) => e.g === g && p > top * c).slice(0, n), g = new Map();
  for (const [p, e] of de('g', 14, .42)) { const k = e.c.id + '|' + e.h; if (!g.has(k)) g.set(k, { p, c: e.c, h: e.h, l: [] }); g.get(k).l.push(e); }
  return { usadas, top, traducida, g: [...g.values()], e: de('e', S.rgm ? 60 : 8, .4), u: de('u', S.rgm ? 60 : 8, .4), mas: l.filter(([p, e]) => e.g !== 'g' && p > top * .4).length };
}
function guia() {
  conDatos(['guia'], () => { main.innerHTML = `${vuelta()}<h2>Reglas</h2><label>Pregunta o busca una regla<input id="rgq" value="${esc(S.rgq || '')}" placeholder="¿Puedo cargar después de avanzar?" autocomplete="off" enterkeyhint="search"></label><div class="fila" style="margin-top:8px"><button id="duda" ${sample && S.rgq ? '' : 'hidden'}>Preguntar a Claude</button></div><div id="ia"></div><div id="rgl"></div>`; listaR(); });
}
function listaR() {
  const G = cx.guia, q = S.rgq || '', el = $('#rgl'), b = S.bat && !S.bat.fin && S.bat, u = $('#duda'); if (u) u.hidden = !sample || !q;
  if (!norm(q)) {
    el.innerHTML = `${b ? `<h3 style="margin-top:20px">Ahora, fase de ${FASES[b.fase].n.toLowerCase()}</h3><div class="rej cor">${FASER[b.fase].map(i => G.caps.find(c => c.id === i)).map(c => `<a href="#regla-${c.id}"><b>${esc(c.t)}</b></a>`).join('')}</div>` : ''}
    ${MIS.p.length ? '<div class="rej cor" style="margin-top:18px"><a href="#misiones"><b>Tarjetas de misión</b><small>25 principales, 18 secundarias y 6 giros</small></a></div>' : ''}${G.partes.map((p, i) => { const l = G.caps.filter(c => c.p === i); return `<h3 style="margin-top:22px">${esc(p.n)}</h3><div class="rej cor">${l.map(c => `<a href="#regla-${c.id}"><b>${esc(c.t)}</b>${c.n ? `<small>Capítulo ${c.n}</small>` : ''}</a>`).join('')}</div>`; }).join('')}
    <h3 style="margin-top:22px">Regla, destacamentos y estratagemas</h3><div class="rej cor">${base.facciones.filter(f => f.regla.length).map(f => `<button data-est="${esc(f.id)}"><b>${esc(f.nombre)}</b><small>${uno(f.dest.length, 'destacamento', 'destacamentos')}</small></button>`).join('')}</div><p class="nota" style="margin-top:18px">Los textos son resúmenes; el reglamento completo está en <a href="#oficiales">Documentos oficiales</a>. Parte de los datos: <a href="https://wahapedia.ru/wh40k11ed/the-rules/data-export" target="_blank" rel="noopener">powered by Wahapedia</a>.</p>`; return;
  }
  const r = mejoresR(q), m = t => neg(marcaR(t, r.usadas)), casa = l => l.map(([, e]) => `<div class="hall"><h4>${m(e.n)}</h4><p class="nota">${e.g === 'e' ? esc(e.s) : `Habilidad de ${e.de.slice(0, 4).map(f => `<a href="#ficha-${esc(f.id)}">${esc(f.nombre)}</a>`).join(', ')}${e.de.length > 4 ? ` y ${e.de.length - 4} más` : ''}`}</p>${m(e.x).split('\n').map(x => `<p>${x}</p>`).join('')}</div>`).join('');
  const par = { g: r.g.length && [r.g[0].p * (r.traducida ? 4 : 1.2), `<h3>En la guía</h3>${r.g.slice(0, 7).map(x => `<div class="hall"><h4>${m(x.h || x.c.t)}</h4>${x.h ? `<p class="nota">${esc(nomCap(x.c))}</p>` : ''}${x.l.slice(0, 5).map(e => `<p>${m(e.x)}</p>`).join('')}<button class="enlb" data-rgc="${x.c.id}" data-n="${x.l[0].i}">Ver el capítulo</button></div>`).join('')}`], e: r.e.length && [r.e[0][0], `<h3>En los ejércitos</h3>${casa(r.e)}`], u: r.u.length && [r.u[0][0], `<h3>En las unidades</h3>${casa(r.u)}`] };
  const l = Object.values(par).filter(Boolean).sort((a, b) => b[0] - a[0]);
  el.innerHTML = l.length ? l.map(x => `<section class="fase">${x[1]}</section>`).join('') + (!S.rgm && r.mas > r.e.length + r.u.length ? `<button id="rgmas" style="margin-top:12px">Ver ${r.mas - r.e.length - r.u.length} más</button>` : '') : '<p>No sale nada. Prueba con otras palabras: «cobertura», «cargar», «golpes sostenidos»…</p>';
}
// La duda, contestada por Claude con las reglas que salen en el buscador (solo en claude.ai)
function dudaIA() {
  const r = mejoresR(S.rgq), b = S.bat && !S.bat.fin && S.bat, corta = (t, n) => liso(t).slice(0, n), l = [...r.g.flatMap(x => x.l.map(e => `[${nomCap(x.c)}${x.h ? ': ' + x.h : ''}] ${corta(e.x, 700)}`)), ...[...r.e, ...r.u].slice(0, 10).map(([, e]) => `[${e.n}, ${e.s || 'habilidad de ' + e.de.slice(0, 3).map(f => f.nombre).join(', ')}] ${corta(e.x, 700)}`)];
  return `Eres árbitro de Warhammer 40,000 (11ª edición) en una partida entre amigos. Contesta a la duda en español sencillo, en menos de 120 palabras y sin markdown. Empieza por la respuesta. Usa SOLO estas reglas y di de cuál sale; si no bastan, dilo y no inventes nada.\nDUDA: ${S.rgq}\n${b ? `SITUACIÓN: ronda ${b.ronda}, fase de ${FASES[b.fase].n.toLowerCase()}, turno de ${b.j[b.turno].nom} (${b.j[b.turno].fac}) contra ${b.j[1 - b.turno].nom} (${b.j[1 - b.turno].fac}).\n` : ''}REGLAS:\n${l.join('\n')}`;
}
