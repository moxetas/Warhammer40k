// ---- Códex: todas las unidades de los PDF, para consultarlas en la partida. data/codex.json es el índice y data/codex/*.json, los datos tal cual
const cx = {};
let abriendo = false;
// Llama a fn cuando están esos datos. Mientras llegan, lo dice y vuelve a pintar al tenerlos
function conDatos(ns, fn) {
  const faltan = ns.filter(n => !cx[n]), h = location.hash; if (!faltan.length) return fn(...ns.map(n => cx[n]));
  abriendo = true; main.innerHTML = '<p class="nota">Abriendo el códex…</p>';
  Promise.all(faltan.map(traeCx)).then(() => { if (location.hash === h) ir(true); }, () => { if (location.hash === h) main.innerHTML = '<p>No se ha podido abrir el códex.</p><button id="recx">Probar otra vez</button>'; });
}
async function traeCx(n) {
  if (cx[n]) return cx[n]; const x = await cargar(n);
  if (n === 'codex') { x.por = new Map(x.u.map(r => [x.libros[r[0]].lib + '-' + r[2], r])); x.txt = new Map(); }
  return cx[n] = x;
}
// La entrada de una ficha en los códex; si varias facciones llevan esa unidad, la de la facción pedida
const deFicha = (f, fac) => cx.codex.u.find(r => r[5] === f.id && libCx(r).fac === fac) || f.cod && cx.codex.por.get(f.cod.join('-'));
const libCx = r => cx.codex.libros[r[0]], uniCx = r => cx['codex/' + libCx(r).lib]?.[r[2]], idCx = r => libCx(r).lib + '-' + r[2];
// El nombre en español, si la app lo tiene
const esCx = r => { const x = F.get(r[5]), n = x && (F.get(x.de) || x).nombre.replace(/ \([^)]*\)$/, ''); return n && norm(n) !== norm(r[3]) ? n : ''; };
const gruposP = u => { const g = []; for (const p of u.puntos) g.at(-1)?.[0] === p.tramo ? g.at(-1)[1].push(p) : g.push([p.tramo, [p]]); return g; };
const ptsCx = ([,,,,,, a, b]) => !b ? '' : a === b ? mil(a) : `${mil(a)}–${mil(b)}`;
const nomK = k => k.split(': ')[0].replace(/ (\d*D\d+([+-]\d+)?|\d+\+?)$/i, ''), esK = k => k === 'CLOSE-QUARTERS' ? KW.pistol : KW[k.toLowerCase()] || '';
const entrada = ([k, t], es) => `<p><b>${esc(k)}${es ? ` (${esc(es)})` : ''}.</b> ${esc(t)}</p>`;
const claveCx = e => entrada(e, esK(e[0].replace(/ N$/, ''))), basicaCx = ([en, es, t]) => entrada([en, t], es);
// Qué hacen las reglas que salen en esa unidad
function reglasCx(u) {
  const C = cx.codex, l = new Map(), ks = u.armas.flatMap(a => a.claves);
  for (const k of ks) { const n = nomK(k), e = /^ANTI-/.test(n) ? C.claves[0] : C.claves.find(([x]) => x.replace(/ N$/, '') === n); l.set(e ? e[0] : n, e ? claveCx(e) : entrada([n, 'Es propia de esa unidad: léela en su ficha oficial.'])); }
  if (ks.some(k => k.includes(': '))) l.set('con', entrada(C.otras[0]));
  for (const r of u.reglas_basicas) { const e = C.basicas.find(([n]) => r.startsWith(n)); if (e) l.set(e[0], basicaCx(e)); }
  return [...l.values()].join('');
}
const tablaCx = (u, t) => { const l = u.armas.filter(a => a.tipo === t), c = t === 'combate', h = c ? 'HA' : 'HP'; return l.length ? `<table class="stack"><caption>${c ? 'Combate' : 'Disparo'}</caption><thead><tr><th>Arma</th>${c ? '' : '<th class="n">Alc.</th>'}<th class="n">A</th><th class="n">${h}</th><th class="n">F</th><th class="n">FP</th><th class="n">D</th></tr></thead><tbody>${l.map(a => `<tr><td>${esc(a.nombre)}${a.claves.length ? ` <small class="kw">[${esc(a.claves.join(', '))}]</small>` : ''}</td>${[...(c ? [] : [['Alc.', a.alcance || '—']]), ['A', a.A], [h, a.impacta], ['F', a.F], ['FP', a.FP.replace('-', '−')], ['D', a.D]].map(([k, v]) => `<td class="n" data-l="${k}">${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>` : ''; };
// La unidad como sale en el PDF
function tarjetaCx(r) {
  const u = uniCx(r), b = libCx(r), una = u.perfiles.length === 1, inv = u.invulnerable, iv = inv.map(v => v.valor + (v.condicion ? ` (${v.condicion})` : '')).join('; '), f = F.get(r[5]);
  return `<div class="cxt">${u.perfiles.map(p => `${p.miniatura ? `<b>${esc(p.miniatura)}</b>` : ''}<div class="stats">${[['M', p.M], ['R', p.R], ['TS', p.TS], ['H', p.H], ['L', p.L], ['CO', p.CO], ...(una && inv.length ? [['Inv', inv.map(v => v.valor + (v.condicion ? '*' : '')).join('/')]] : [])].map(([k, v]) => `<div><span>${k}</span>${esc(v)}</div>`).join('')}</div>`).join('')}
  ${!inv.length ? '' : !una || inv.some(v => v.condicion) ? `<p>${una ? '* ' : ''}<b>Salvación invulnerable.</b> ${esc(iv)}</p>` : ''}${tablaCx(u, 'disparo')}${tablaCx(u, 'combate')}
  <p><b>Puntos.</b> ${gruposP(u).map(([t, l]) => (t ? esc(May(t)) + ': ' : '') + l.map(p => `${esc(p.composicion || uno(p.miniaturas, 'miniatura', 'miniaturas'))} = <b>${mil(p.puntos)}</b>`).join(', ')).join(' · ') || '—'}${u.extras.length ? ` · Extras: ${esc(u.extras.map(e => `${e.opcion} +${e.puntos}`).join(', '))}` : ''}</p>
  ${u.reglas_basicas.length ? `<p><b>Reglas básicas.</b> ${esc(u.reglas_basicas.join(', '))}</p>` : ''}<p class="nota"><b>Claves.</b> ${esc(u.claves.join(', ')) || 'El PDF las trae vacías.'}</p>${u.nota ? `<p class="nota">${esc(u.nota)}</p>` : ''}
  ${u.armas.some(a => a.claves.length) || u.reglas_basicas.length ? `<details><summary>Qué hacen sus reglas</summary>${reglasCx(u)}</details>` : ''}
  <div class="fila">${lista(f) ? `<button data-usa="0" data-id="${esc(f.id)}">Atacar con ella</button>` : ''}${f ? `<a class="btn" href="#ficha-${esc(f.id)}">Su ficha en la app</a>` : ''}<a class="btn" href="#pagina-${esc(b.pdf)}-${r[4]}">Página ${r[4]} del PDF</a></div></div>`;
}
// Una fila que se despliega. sub: de qué códex es, cuando la lista mezcla varios
const filaCx = (r, sub) => { const id = idCx(r), u = uniCx(r), ab = S.cxa.includes(id) && !!u, s = [esCx(r), sub && libCx(r).fac, sub && r[1] === 'Legends' && 'Legends'].filter(Boolean).join(' · '); return `<details class="uni cxu" data-cu="${esc(id)}" ${ab ? 'open' : ''}><summary><span><b>${esc(r[3])}</b>${s ? `<small>${esc(s)}</small>` : ''}</span><b class="n">${ptsCx(r)}</b></summary>${ab ? tarjetaCx(r) : ''}</details>`; };
// Al abrir una fila se pone la unidad; si su archivo no ha llegado, se pide
async function abreCx(d) {
  const id = d.dataset.cu, o = d.open; S.cxa = S.cxa.filter(x => x !== id); if (o) S.cxa = [id, ...S.cxa].slice(0, 30); persistir();
  if (!o || d.children.length > 1) return; const r = cx.codex.por.get(id); d.insertAdjacentHTML('beforeend', uniCx(r) ? tarjetaCx(r) : '<p class="nota">Abriendo…</p>'); if (uniCx(r)) return;
  try { await traeCx('codex/' + libCx(r).lib); d.lastElementChild.outerHTML = tarjetaCx(r); } catch { d.lastElementChild.textContent = 'No se ha podido abrir. Cierra y prueba otra vez.'; S.cxa = S.cxa.filter(x => x !== id); }
}
const pagsT = l => l.map(([a, z]) => a === z ? a : `${a}–${z}`).join(' y ');
// Portada: buscador, lo que hay en la batalla y los códices por familia
function codex() { conDatos(['codex'], () => { main.innerHTML = `${vuelta()}<h2>Códex</h2><label>Buscar en todos<input id="cxq" value="${esc(S.cxq)}" placeholder="Una unidad o una regla: Boyz, Rhino, Melta…" autocomplete="off"></label><a class="btn" href="#oficiales">Documentos oficiales</a><div id="cxl"></div>`; listaCx(); }); }
function listaCx() {
  const C = cx.codex, q = norm(S.cxq), el = $('#cxl');
  if (!q) {
    const b = S.bat && !S.bat.fin && S.bat, suyas = j => [...new Set(b.u.filter(u => u.j === j).map(u => u.f))].map(i => F.get(i)).filter(Boolean), libs = b ? [...new Set(b.u.map(u => F.get(u.f)?.cod?.[0]).filter(Boolean))].filter(l => !cx['codex/' + l]) : [];
    if (libs.length) Promise.all(libs.map(l => traeCx('codex/' + l))).then(() => { if (tabAct() === 'codex' && !S.cxq) listaCx(); }, () => {});
    el.innerHTML = `${b ? `<h3 style="margin-top:20px">En esta batalla</h3><div class="dos" style="margin-top:8px">${[0, 1].map(j => `<section class="fase" style="margin:0"><h3>${esc(b.j[j].nom)}</h3>${suyas(j).map(f => { const r = deFicha(f, b.j[j].fac); return r ? filaCx(r) : `<div class="arma"><div><a href="#ficha-${esc(f.id)}">${esc(f.nombre)}</a><small>No sale en tus códex: está en Fichas</small></div></div>`; }).join('')}</section>`).join('')}</div>` : ''}
    ${FAMS.map(g => { const l = C.libros.map((x, k) => [x, k]).filter(([x]) => x.fam === g); return l.length ? `<h3 style="margin-top:22px">${esc(g)}</h3><div class="rej cor">${l.map(([x, k]) => `<a href="#codex-${esc(x.id)}"><b>${esc(x.n)}</b><small>${uno(C.u.filter(r => r[0] === k).length, 'unidad', 'unidades')}</small></a>`).join('')}</div>` : ''; }).join('')}
    <h3 style="margin-top:22px">Reglas de las tablas</h3><details class="regla"><summary>Tirada para herir</summary>${C.herir.map(([a, x]) => `<p>${esc(a)}: <b>${esc(x)}</b></p>`).join('')}</details><details class="regla"><summary>Claves de las armas</summary>${C.claves.map(claveCx).join('')}${C.otras.map(e => entrada(e)).join('')}</details><details class="regla"><summary>Reglas básicas de las unidades</summary>${C.basicas.map(basicaCx).join('')}</details><details class="regla"><summary>Cómo leer las tablas</summary>${C.leer.map(([a, x]) => `<p><b>${esc(a)}</b> ${esc(x)}</p>`).join('')}<p>Si hay «1.ª y 2.ª unidad / 3.ª y siguientes», las copias siguientes cuestan más. «Legends» son unidades antiguas, pensadas para partidas entre amigos.</p></details>
    <p class="nota">Son los datos de los PDF de diciembre de 2026. No traen las habilidades propias de cada unidad, los destacamentos ni las estratagemas.</p>`; return;
  }
  if (!C.txt.size) for (const r of C.u) C.txt.set(r, norm([r[3], esCx(r), ...(F.get(r[5])?.alias || []), libCx(r).n].join(' ')));
  const w = q.split(' '), n0 = r => (norm(r[3]).startsWith(q) || norm(esCx(r)).startsWith(q) ? 0 : 2) + (r[1] === 'Legends' ? 1 : 0), l = C.u.filter(r => w.every(x => C.txt.get(r).includes(x))).sort((a, b) => n0(a) - n0(b) || Col.compare(a[3], b[3]));
  const gl = q.length > 2 ? [...C.claves.map(e => [e[0] + ' ' + esK(e[0].replace(/ N$/, '')), claveCx(e)]), ...C.basicas.map(e => [e[0] + ' ' + e[1], basicaCx(e)])].filter(([t]) => norm(t).includes(q)) : [];
  el.innerHTML = `${gl.length ? `<div class="regla" style="margin-top:14px">${gl.map(x => x[1]).join('')}</div>` : ''}${l.length ? `<section class="fase">${l.slice(0, 40).map(r => filaCx(r, 1)).join('')}</section>${l.length > 40 ? `<p class="nota">Hay ${l.length - 40} más: escribe algo más para afinar.</p>` : ''}` : gl.length ? '' : '<p>No sale nada con ese nombre. Los de los PDF están en inglés.</p>'}`;
}
// Un códex entero, en el orden del PDF
function libro(id) {
  conDatos(['codex'], C => {
    const k = C.libros.findIndex(b => b.id === id), b = C.libros[k]; if (!b) return main.innerHTML = '<p>Ese códex no existe.</p><a href="#codex">Ver todos</a>';
    conDatos(['codex', 'codex/' + b.lib], () => {
      if (S.cxi !== id) { S.cxi = id; S.cxf = ''; } const n = C.u.filter(r => r[0] === k).length;
      main.innerHTML = `${vuelta()}<a class="btn volver" href="#codex">Todos los códex</a><h2>${esc(b.fac)}</h2><p class="nota">${b.fac === MAR ? 'Unidades comunes a todos los capítulos. ' : ''}${uno(n, 'unidad', 'unidades')} del PDF «${esc(C.pdf.find(p => p.id === b.pdf).n)}», ${b.pag.length > 1 || b.pag[0][0] < b.pag[0][1] ? 'páginas' : 'página'} ${pagsT(b.pag)}. </p><div class="fila" style="margin:10px 0 14px"><a class="btn" href="#pagina-${esc(b.pdf)}-${b.pag[0][0]}">Ver las páginas</a>${CAPITULOS.includes(b.fac) ? '<a class="btn" href="#codex-marines-comunes">Unidades comunes</a>' : ''}${facDe(b.fac)?.regla.length ? `<button data-est="${esc(facDe(b.fac).id)}">Su regla, destacamentos y estratagemas</button>` : ''}</div><label>Buscar en este códex<input id="cxf" value="${esc(S.cxf)}" autocomplete="off"></label><div id="packof"></div><div id="cxl"></div>`; listaLibro(); packOf(b.fac);
    });
  });
}
function listaLibro() {
  const C = cx.codex, k = C.libros.findIndex(b => b.id === S.cxi), w = norm(S.cxf).split(' '), g = new Map(); for (const r of C.u) if (r[0] === k && w.every(x => norm([r[3], esCx(r), ...(F.get(r[5])?.alias || [])].join(' ')).includes(x))) g.set(r[1], [...(g.get(r[1]) || []), r]);
  $('#cxl').innerHTML = [...g].map(([t, l]) => t === 'Legends' ? `<details class="fase" ${S.cxf || g.size === 1 ? 'open' : ''}><summary>${l.length} Legends: unidades antiguas, para jugar en casa</summary>${l.map(r => filaCx(r)).join('')}</details>` : `<section class="fase"><h3>${esc(t)}</h3>${l.map(r => filaCx(r)).join('')}</section>`).join('') || '<p>No sale nada con ese nombre.</p>';
}
function unidad(id) {
  const lib = id.replace(/-\d+$/, ''); if (!['astra', 'caos', 'imperio', 'marines', 'orkos', 'xenos'].includes(lib)) return main.innerHTML = '<p>Esa unidad no existe.</p><a href="#codex">Ver los códex</a>';
  conDatos(['codex', 'codex/' + lib], C => { const r = C.por.get(id); if (!r) return main.innerHTML = '<p>Esa unidad no existe.</p><a href="#codex">Ver los códex</a>'; const b = libCx(r), mas = C.u.filter(x => x !== r && x[5] === r[5]); main.innerHTML = `${vuelta()}<a class="btn volver" href="#codex-${esc(b.id)}">Códex: ${esc(b.fac)}</a><article class="ficha"><h2>${esc(r[3])}</h2><p class="nota">${esc([esCx(r), b.fac, r[1]].filter(Boolean).join(' · '))}</p>${fotoG(F.get(r[5]))}${tarjetaCx(r)}${mas.length ? `<p class="nota">También en el códex de: ${mas.map(x => `<a href="#unidad-${esc(idCx(x))}">${esc(libCx(x).fac)}</a>`).join(', ')}</p>` : ''}</article>`; });
}
// La página original. Cada imagen lleva varias páginas seguidas: se enseña la que toca
function pagina(x) {
  conDatos(['codex'], C => {
    const [, id, m] = x.match(/^(.+)-(\d+)$/) || [], d = C.pdf.find(p => p.id === id); if (!d) return main.innerHTML = '<p>Esa página no existe.</p><a href="#codex">Ver los códex</a>';
    const n = Math.min(d.p, Math.max(1, +m)), k = Math.floor((n - 1) / C.tira), j = (n - 1) % C.tira, hojas = Math.min(C.tira, d.p - k * C.tira), us = C.u.filter(r => libCx(r).pdf === id && r[4] === n), b = C.libros.find(b => b.pdf === id && b.pag.some(([a, z]) => n >= a && n <= z)), src = q => `codex/${id}-${q + 1}.webp`;
    main.innerHTML = `${vuelta()}<a class="btn volver" href="#codex${b ? '-' + esc(b.id) : ''}">${b ? 'Códex: ' + esc(b.fac) : 'Todos los códex'}</a><h2>${esc(d.n)}</h2><div class="fila pags"><button data-pg="${id}-${n - 1}" ${n < 2 ? 'disabled' : ''}>Anterior</button><label><span class="ov">Página</span><select id="pgs" aria-label="Página">${Array.from({ length: d.p }, (_, i) => `<option value="${id}-${i + 1}" ${i + 1 === n ? 'selected' : ''}>${i + 1} de ${d.p}</option>`).join('')}</select></label><button data-pg="${id}-${n + 1}" ${n >= d.p ? 'disabled' : ''}>Siguiente</button><button id="zoom" aria-pressed="${!!S.zoom}" class="${S.zoom ? 'pri' : ''}">Ampliar</button></div>
    <div class="lee ${S.zoom ? '' : 'par'}"><div class="hoja ${S.zoom ? 'grande' : ''}" tabindex="0" role="region" aria-label="Página ${n}"><div class="pag"><img src="${src(k)}" alt="Página ${n} de ${esc(d.n)}${us.length ? ': ' + esc(us.map(r => r[3]).join(', ')) : ''}" style="transform:translateY(${-j * 100 / hojas}%)"></div></div>
    ${us.length ? `<section class="fase"><h3>En esta página</h3>${us.map(r => `<div class="arma"><a href="#unidad-${esc(idCx(r))}">${esc(r[3])}</a></div>`).join('')}</section>` : ''}</div>`;
    if (j === C.tira - 1 && n < d.p) new Image().src = src(k + 1);
  });
}
