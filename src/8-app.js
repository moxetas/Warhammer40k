// ---- Estrategia
function estrategia() {
  const r = base.reglas, sin = facsF().filter(x => !facDe(x) && !CAPITULOS.includes(x)).map(x => ({ id: slug(x), nombre: x, regla: [], dest: [] })), con = base.facciones.filter(f => f.regla.length), facs = [...con, ...base.facciones.filter(f => !f.regla.length), ...sin]; if (!facs.some(f => f.id === S.est)) S.est = facs[0]?.id;
  const op = x => `<option value="${esc(x.id)}" ${x.id === S.est ? 'selected' : ''}>${esc(x.nombre)}</option>`;
  const f = facs.find(x => x.id === S.est), ps = t => String(t || '').split('\n').filter(Boolean).map(x => `<p>${esc(x)}</p>`).join(''), reg = (t, s, d) => `<details class="regla"><summary>${esc(t)}${s ? `<small>${esc(s)}</small>` : ''}</summary>${d}</details>`, es = x => `<p><b>${esc(x.n)}, ${x.c} PM.</b> ${esc(x.cu)}. ${esc(x.t)}</p>`, h = t => `<h3 style="margin-top:22px">${t}</h3>`;
  main.innerHTML = `<h2>Estrategia</h2>${facs.length ? `<label style="max-width:380px">Facción<select id="est"><optgroup label="Con sus reglas">${con.map(op).join('')}</optgroup><optgroup label="Solo fichas, de momento">${facs.slice(con.length).map(op).join('')}</optgroup></select></label>` : ''}
  ${f && !f.regla.length ? '<p class="tir">Tus archivos traen perfiles, armas y puntos, pero no la regla del ejército, los destacamentos ni las estratagemas. Pásamelos y los añado; mientras tanto juegan con las estratagemas de todos.</p>' : f ? `${h('Regla del ejército')}${f.regla.map(x => reg(x.n, '', ps(x.t))).join('')}${h('Destacamentos')}${f.dest.map(d => reg(d.n, [d.es, `${d.pd} PD`, d.et && `etiqueta ${d.et}`, d.estr?.length && uno(d.estr.length, 'estratagema', 'estratagemas')].filter(Boolean).join(' · '), ps(d.t) + (d.nota ? `<p class="nota">${esc(d.nota)}</p>` : '') + (d.mejoras?.length ? `<h3>Mejoras</h3>${d.mejoras.map(x => `<p><b>${esc(x.n)}, ${x.p} puntos.</b> ${esc(x.t)}</p>`).join('')}` : '') + (d.estr?.length ? `<h3>Estratagemas</h3>${d.estr.map(es).join('')}` : ''))).join('')}` : ''}
  ${h('Estratagemas de todos')}${(r.basicas || []).map(x => reg(`${x.n}, ${x.c} PM`, x.cu, ps(x.t))).join('')}${h('Mezclar ejércitos')}${(r.alianzas || []).map(x => reg(x.n, x.s, ps(x.t))).join('')}
  ${h('Tamaños de partida')}<table class="stack"><thead><tr><th>Tamaño</th><th class="n">Puntos</th><th class="n">Destacamentos</th><th class="n">Mejoras</th><th class="n">Misma unidad</th><th class="n">Aliados</th></tr></thead><tbody>${(r.tamanos || []).map(x => `<tr><td>${esc(x.n)}</td>${[['Puntos', mil(x.p)], ['Destacamentos', x.d ? '1' : `${x.pd} PD`], ['Mejoras', x.mej], ['Misma unidad', x.rep], ['Aliados', `${x.ali} puntos`]].map(([l, v]) => `<td class="n" data-l="${l}">${v}</td>`).join('')}</tr>`).join('')}</tbody></table>
  ${r.mision ? h('Misión: ' + esc(r.mision.n)) + r.mision.t.map(x => `<p class="tx">${esc(x)}</p>`).join('') : ''}${r.glosario?.length ? h('Palabras de las reglas') + `<details class="regla"><summary>Ver las ${r.glosario.length}</summary>${r.glosario.map(x => `<p><b>${esc(x.n)}.</b> ${esc(x.t)}</p>`).join('')}</details>` : ''}${r.fuente ? `<p class="nota">${esc(r.fuente)}</p>` : ''}`;
}

// ---- Navegación
const RES = [['ficha-', ficha, 'fichas'], ['editar-', editor, 'fichas'], ['ejercito-', ejercito, 'ejercitos'], ['codex-', libro, 'codex'], ['unidad-', unidad, 'codex'], ['pagina-', pagina, 'codex']], VIS = { batalla, combate, posibilidades, fichas, codex, ejercitos, estrategia, 'nueva-ficha': () => editor('') };
// Al volver a una lista o a la batalla se queda donde estaba. espera: el sitio al que ir cuando lleguen los datos que faltan
const sitio = {}, VUELVE = /^(batalla|combate|fichas|codex|ejercito)/; let ult = null, espera = null;
try { history.scrollRestoration = 'manual'; } catch {}
const huella = el => !el || !main.contains(el) ? '' : el.id ? '#' + CSS.escape(el.id) : el.tagName.toLowerCase() + [...el.attributes].filter(a => a.name.startsWith('data-')).map(a => `[${a.name}="${CSS.escape(a.value)}"]`).join('');
function ir(mant) {
  const h = location.hash.slice(1) || 'batalla', r = RES.find(([p]) => h.startsWith(p)), tab = r ? r[2] : h === 'nueva-ficha' ? 'fichas' : VIS[h] ? h : 'batalla', igual = mant === true && ult === h, y = igual ? espera ?? scrollY : ult !== h && VUELVE.test(h) && sitio[h] || 0, foco = igual ? huella(document.activeElement) : '';
  if (ult && ult !== h) sitio[ult] = scrollY; abriendo = false;
  // Desde la lista se entra siempre por arriba
  if (h === 'codex' || h === 'ejercitos') for (const k in sitio) if (k.startsWith(h === 'codex' ? 'codex-' : 'ejercito-')) delete sitio[k];
  for (const a of $('#nav').children) a.hash === '#' + tab ? (a.setAttribute('aria-current', 'page'), $('#nav').scrollLeft = a.offsetLeft - 70) : a.removeAttribute('aria-current');
  r ? r[1](h.slice(r[0].length)) : (VIS[h] || batalla)(); espera = abriendo ? y : null; scrollTo(0, y); if (foco) $(foco, main)?.focus({ preventScroll: true }); ult = h; persistir();
}
const red = () => ir(true), tabAct = () => location.hash.slice(1) || 'batalla';
addEventListener('hashchange', ir);
document.addEventListener('change', e => {
  const t = e.target, d = t.dataset, v = t.type === 'checkbox' ? t.checked : t.value, num = x => x === '' || isNaN(+x) ? x : +x;
  if (d.x) { S.ctx[d.x] = v; S.tir = null; red(); } else if (d.man) { S.man[d.man] = num(v); S.tir = null; red(); } else if (d.on) { S.on[d.on] = v; S.tir = null; red(); }
  else if (t.id === 'atU' || t.id === 'deU') { ponU(t.id === 'deU' ? 1 : 0, +v); red(); }
  else if (d.le) { S.libE[d.le] = v; const ids = v[0] === '@' ? deFac(v.slice(1)).map(f => f.id) : v ? E.get(v).unidades.map(u => u.f).filter(i => lista(F.get(i))) : null, a = S.lib[d.le].f; if (!ids || ids.length) elegirL(+d.le, !ids || ids.includes(a) ? a : ids[0]); else { S.libE[d.le] = ''; aviso('Ese ejército no tiene unidades con la ficha completa'); } red(); }
  else if (d.lf) { elegirL(+d.lf, v); red(); } else if (d.ll) { const l = +d.ll; S.lib = S.lib.filter((u, i) => i < 2 || u.con !== l); if (v) S.lib.push(nueva(l, v, minis(F.get(v)), { con: l })); limpia(); red(); }
  else if (t.id === 'ptam') { S.pre.tam = +v; red(); } else if (t.id === 'pemp') { S.pre.emp = v; persistir(); } else if (/^p[je]\d$/.test(t.id)) { const j = +t.id[2]; S.pre[t.id[1]][j] = v; if (t.id[1] === 'j') S.pre.e[j] = ''; S.pre.sin[j] = []; S.pre.cmd[j] = null; red(); }
  else if (d.pon) { const i = d.pon.indexOf('.'), l = S.pre.sin[d.pon.slice(0, i)], k = d.pon.slice(i + 1); v ? l.splice(l.indexOf(k), 1) : l.push(k); red(); } else if (d.cmd) { S.pre.cmd[d.cmd] = v; persistir(); }
  else if (d.ue) cambiaE(x => cambiaU(x, d.k, d.ue, v)); else if (d.ee) cambiaE(x => { if (d.ee === 'faccion') cambiaFac(x, v); else x[d.ee] = d.ee === 'tam' ? +v : v; }); else if (d.de) cambiaE(x => { x.dest = (x.dest || []).filter(n => n !== d.de); if (v) x.dest.push(d.de); });
  else if (d.aco != null) { if (v === '') return; for (const k of escuadra(S.bat.u, +v)) S.bat.u[k].acob = true; subirBat(); red(); }
  else if (t.id === 'cq') S.cq = +v; else if (t.id === 'fav') { S.fav = v; red(); } else if (t.id === 'fac') { S.fac = v; lis(); persistir(); } else if (t.id === 'est') { S.est = v; red(); } else if (t.id === 'u-f') tam(); else if (t.id === 'pgs') location.replace('#pagina-' + v);
});
document.addEventListener('input', e => { const t = e.target; if (t.id === 'fil') { S.fil = t.value; lis(); persistir(); } else if (t.id === 'cxq') { S.cxq = t.value; listaCx(); persistir(); } else if (t.id === 'cxf') { S.cxf = t.value; listaLibro(); persistir(); } else if (t.dataset.e && S.borr) { campo(t.dataset.e, t.value); persistir(); } else if (t.id === 'u-n') tam(1); });
document.addEventListener('keydown', e => { if (e.key !== 'Enter') return; if (/^d-/.test(e.target.id)) anota(); else if (e.target.id === 'mm') $('#mmok').click(); });
document.addEventListener('toggle', e => { const t = e.target, o = t.open, k = { mas: 'abM', masarmas: 'abA', mort: 'abH', fuera: 'abF', ajus: 'abJ' }[t.id]; if (k) S[k] = o; else if (t.dataset?.cu) abreCx(t); else if (/^pd\d$/.test(t.id)) (S.abP ||= [])[t.id[2]] = o; else if (/^es\d$/.test(t.id)) (S.abS ||= [])[t.id[2]] = o; else if (t.classList?.contains('uni')) { const u = t.id.slice(4); if (o) S.abU = u; else if (S.abU === u) S.abU = ''; } }, true);
const resumen = (f, n) => ({ unidad: f.nombre, ...n, perfiles: f.modelos.map(m => Object.fromEntries(perfil(m))), armas: f.ataques.map(a => `${a.n}: ${linea(a)}${a.kw?.length ? ' [' + a.kw.map(kwES).join(', ') + ']' : ''}`), habilidades: f.hab.map(h => `${h.n}: ${h.t}`), basicas: f.basicas });
async function pide(t, texto) {
  const p = $('#ia'); t.disabled = true; p.innerHTML = '<p class="tir" style="white-space:pre-wrap">Pensando…</p>'; const q = p.firstChild;
  try { const r = await sample(texto, { modelTier: 'default', onText: x => q.textContent = x.text }); q.textContent = r.text; } catch (x) { q.textContent = errIA(x); } t.disabled = false;
}
function cambiaLado(j) { const a = S.atU, d = S.deU, us = S.bat.u; if (j === S.atJ) return; S.atJ = j; limpia(); S.sb = null; if (us[a] && us[d] && cabeza(us, a) && cabeza(us, d)) { S.deU = a; ponU(0, d); } }
const seguro = (t, txt) => { if (t.dataset.ok) return true; t.dataset.ok = 1; t.textContent = txt; t.classList.add('pri'); return false; };
document.addEventListener('click', async e => {
  const t = e.target.closest('button'); if (!t) return; const d = t.dataset, h = location.hash.slice(1), b = S.bat, dd = +d.d;
  if (d.modo) { S.modo = d.modo; S.nAt = {}; S.tir = null; red(); }
  else if (d.mo) { S.nAt[d.a] = +t.closest('.arma').querySelector('output').textContent; S.nAt[d.mo] = 0; S.tir = null; red(); }
  else if (d.fa) { S.fac = d.fa; red(); scrollTo(0, 0); }
  else if (d.pg) location.replace('#pagina-' + d.pg); else if (d.est) { S.est = d.est; location.hash = 'estrategia'; }
  else if (d.w) { S.nAt[d.w] = Math.max(0, +t.parentNode.querySelector('output').textContent + dd); S.tir = null; red(); }
  else if (d.u) { const bt = enBat(), us = bt ? b.u : S.lib, u = us[d.u]; suma(u, dd, !bt); S.tir = S.ant = null; if (bt) subirBat(); red(); }
  else if (d.pac != null) { S.pac = d.pac; S.tir = null; red(); }
  else if (d.m) { const [i, k] = d.m.split('.'), j = b.j[i]; j[k] = Math.max(0, j[k] + dd); subirBat(); red(); }
  else if (d.aj) { cambiaLado(+d.aj); red(); baja('.duelo'); }
  else if (d.es) { const J = b.j[d.es]; J.pm = Math.max(0, J.pm - d.c); J.est.push(d.n); if (d.n === 'Valor insensato') J.vu.push(d.n); anotaLog(`${J.nom} usa ${d.n}`); subirBat(); red(); }
  else if (d.ch) { const i = +d.ch, l = [D6(), D6()], s = l[0] + l[1], L = ldDe(b.u, i), ok = d.r === 't' ? s >= L : d.r === 's', n = nomEsc(b.u, i); for (const k of escuadra(b.u, i)) Object.assign(b.u[k], { acob: !ok, chq: marca() }); const x = `${n}${d.r === 't' ? ` saca ${s} y necesitaba ${L}` : ''}: ${ok ? 'aguanta' : 'acobardada'}.`; S.dfase = { m: marca(), l: d.r === 't' ? l.map(v => ({ v, ok: true })) : [], t: x }; if (!ok) anotaLog(x); subirBat(); red(); }
  else if (d.ob) { const J = b.j[b.turno], p = Math.min(15, 5 * d.ob); J.pv += p; b.obj = marca(); anotaLog(`${J.nom} gana ${p} puntos por objetivos`); subirBat(); red(); }
  else if (d.ac) { for (const k of escuadra(b.u, +d.ac)) b.u[k].acob = false; subirBat(); red(); }
  else if (d.esp) mortal(+d.esp);
  else if (d.pos) { S.pos = d.pos; red(); }
  else if (d.usa) { asegurar(); const l = +d.usa, x = [...E.values()], q = x.find(y => y.id === S.libE[l] && deEj(y.id, d.id)) || (l ? null : x.find(y => deEj(y.id, d.id))); S.libE[l] = q?.id || ''; elegirL(l, d.id); delete sitio.combate; location.hash = 'combate'; }
  else if (d.qa) { S.borr.ataques.splice(+d.qa, 1); red(); } else if (d.qm) { S.borr.modelos.splice(+d.qm, 1); red(); }
  else if (d.ex) cambiaE(x => cambiaX(x, d.ex, d.z, dd)); else if (d.ar) cambiaE(x => cambiaA(x, d.ar, d.z, dd)); else if (d.arb) cambiaE(x => { delete x.unidades.find(u => u.k === d.arb).arm; });
  else if (d.sg) cambiaE(x => { x.sg = d.sg; });
  else if (d.du) cambiaE(x => { const i = x.unidades.findIndex(u => u.k === d.du), u = structuredClone(x.unidades[i]); u.k = libreK(x, u.f); u.con = ''; u.mejora = null; x.unidades.splice(i + 1, 0, u); S.abU = u.k; });
  else if (d.qu) cambiaE(x => { x.unidades = x.unidades.filter(u => u.k !== d.qu); x.unidades.forEach(u => { if (u.con === d.qu) u.con = ''; }); if (x.sg === d.qu) x.sg = ''; });
  else switch (t.id) {
    case 'recx': ir(); break;
    case 'zoom': S.zoom = !S.zoom; red(); break;
    case 'tirar': empezar(true); break;
    case 'guiado': empezar(false); break;
    case 'anotar': anota(); break;
    case 'tirapaso': tiraPaso(); pon(); break;
    case 'tiraresto': while (!S.tir.fin) tiraPaso(); pon(); break;
    case 'aplicar': S.ant = { lib: S.lib }; S.lib = S.tir.us; S.tir.aplicado = true; red(); break;
    case 'repetir': S.tir = null; red(); baja('.duelo'); break;
    case 'deshacer': if (S.ant?.bat) { S.bat = S.ant.bat; subirBat(); } else if (S.ant?.lib) S.lib = S.ant.lib; S.ant = S.tir = S.mres = null; red(); break;
    case 'otro': S.sb = [-1, S.deU]; limpia(); red(); baja('.duelo'); break;
    case 'mmok': { const n = ent($('#mm').value); if (n < 1) return aviso('Escribe cuántas heridas mortales recibe'); mortal(null, n); break; }
    case 'dsueltos': { const n = Math.min(150, Math.max(1, ent($('#ds-n').value))), x = +$('#ds-x').value, l = Array.from({ length: n }, () => { const v = D6(); return { v, ok: v >= x }; }); S.ds = { n, x }; $('#dsres').innerHTML = `${caras(l)}<p><b>${uno(l.filter(y => y.ok).length, 'éxito', 'éxitos')}</b> de ${n}. Suman ${l.reduce((s, y) => s + y.v, 0)}.</p>`; persistir(); break; }
    case 'empieza': empieza(); break;
    case 'dadof': { const x = FASES[b.fase].d, l = Array.from({ length: x[1] }, D6), n = l.reduce((a, y) => a + y, 0); S.dfase = { m: marca(), l: l.map(v => ({ v, ok: true })), t: x[2](n) }; red(); break; }
    case 'ctira': { const i = +$('#cq').value, l = [D6(), D6()], n = l[0] + l[1]; S.cq = i; S.dfase = { m: marca(), l: l.map(v => ({ v, ok: true })), t: `${nomEsc(b.u, i)} puede cargar contra enemigos a ${n}" o menos.${n === 2 ? ' Con un doble 1 no llega.' : ''}` }; red(); break; }
    case 'cllega': { const i = +$('#cq').value; for (const k of escuadra(b.u, i)) b.u[k].carg = turnoDe(); anotaLog(`${nomEsc(b.u, i)} carga`); S.cq = null; subirBat(); red(); break; }
    case 'sigfase': sigFase(); break;
    case 'finbat': if (!seguro(t, 'Pulsa otra vez para terminar')) break; limpia(); b.fin = true; subirBat(); ir(); break;
    case 'seguir': b.fin = false; subirBat(); ir(); break;
    case 'nuevabat': S.bat = null; S.sb = null; limpia(); subirBat(); ir(); break;
    case 'ayuda': { const res = i => b.u.filter(u => u.j === i && vivas(u) && lista(F.get(u.f))).map(u => resumen(F.get(u.f), { quedan: queda(u), de: u.n === 1 ? Hde(u) : u.n })); pide(t, `Eres un jugador experto de Warhammer 40,000 (11ª edición). Aconseja a ${b.j[b.turno].nom} para esta fase en español sencillo y menos de 180 palabras, sin markdown: qué unidad usar contra cuál y por qué. Usa SOLO estos datos, no inventes reglas, y no sabes la posición en la mesa: dilo si importa.\nRonda ${b.ronda}, fase de ${FASES[b.fase].n}. Tiene ${b.j[b.turno].pm} puntos de mando y puede usar: ${estrs(b.turno).map(x => `${x.n} (${x.t})`).join('; ')}\nSUS UNIDADES: ${JSON.stringify(res(b.turno))}\nENEMIGO: ${JSON.stringify(res(1 - b.turno))}`); break; }
    case 'consejo': { const f = F.get(h.slice(6)), ej = [...E.values()].find(x => cabe(f, x.faccion)); pide(t, `Eres un jugador experto de Warhammer 40,000 (11ª edición). Usando SOLO estos datos, explica en español sencillo y en menos de 200 palabras: para qué sirve esta unidad, contra qué usarla, qué evitar y con quién combinarla de la lista. Sin markdown. No cites reglas que no estén en los datos.\nUNIDAD: ${JSON.stringify(resumen(f, { puntos: f.pts }))}\nLISTA (${f.faccion}): ${(ej?.unidades || []).map(u => nomF(u.f)).join(', ') || 'ninguna todavía'}`); break; }
    case 'masarma': S.borr.ataques.push({ n: '', tipo: 'd', alc: '24', A: '1', HP: '3+', F: 4, FP: 0, D: '1', kw: [], x: 'n' }); red(); break;
    case 'masperfil': S.borr.modelos.push(mod0()); red(); break;
    case 'leer': leer(); break;
    case 'gficha': {
      const { _de, ...x } = structuredClone(S.borr); if (!x.nombre && x.en) x.nombre = x.en;
      if (!x.nombre || !x.faccion) return aviso('Faltan el nombre o la facción'); if (x.modelos.some(m => !+m.R || !+m.SV || !+m.H)) return aviso('Faltan R, S o H del perfil'); if (!x.modelos.every(m => /\d/.test(m.LD))) return aviso('Falta la L del perfil');
      for (const k of ['prov', 'propio', 'eqp', 'lidp', 'sinhab']) delete x[k]; if (!_de) for (const k of ['cod', 'de', 'demL']) delete x[k]; x.id = _de || slug(x.nombre); if (!_de && F.has(x.id)) x.id = slug(x.nombre + ' ' + x.faccion); if (!_de && (F.has(x.id) || ordenF().some(f => f.faccion === x.faccion && [f.nombre, f.en].some(n => n && norm(n) === norm(x.nombre))))) return aviso('Esa unidad ya tiene ficha en esa facción: búscala en Fichas y pulsa Editar');
      t.disabled = true; if (await guardar('fichas', x)) { S.borr = null; aviso(local ? 'Ficha guardada en este dispositivo' : 'Ficha guardada'); location.hash = 'ficha-' + x.id; } t.disabled = false; break; }
    case 'bficha': case 'bejer': { const c = t.id === 'bficha' ? 'fichas' : 'ejercitos', id = h.slice(c === 'fichas' ? 7 : 9), o = esBase(c, id); if (!seguro(t, o ? 'Pulsa otra vez para confirmar' : 'Pulsa otra vez para borrar')) break; if (await borrar(c, id)) { S.borr = null; if (o && c === 'ejercitos') red(); else location.hash = c; } break; }
    case 'nuevoE': { const nombre = $('#n-nom').value.trim(); if (!nombre) return aviso('Ponle un nombre'); const id = slug(nombre); if (!id || E.has(id) || nube.ejercitos[id] && !nube.ejercitos[id].borrado) return aviso('Ya hay un ejército con ese nombre'); if (await guardar('ejercitos', { id, nombre, jugador: $('#n-jug').value.trim(), faccion: $('#n-fac').value, tam: 2000, dest: [], notas: [], sg: '', unidades: [] })) location.hash = 'ejercito-' + id; break; }
    case 'copiaE': { const x = structuredClone(ejAct()); let n = 2; while (E.has(`${x.id}-${n}`)) n++; if (await guardar('ejercitos', { ...x, id: `${x.id}-${n}`, nombre: `${x.nombre} (copia)`, notas: [] })) location.hash = `ejercito-${x.id}-${n}`; break; }
    case 'masU': { const f = $('#u-f').value, n = Math.max(1, ent($('#u-n').value)), g = $('#u-g').value.trim() || 'Unidades'; cambiaE(x => { x.unidades.push({ k: libreK(x, f), f, n, fase: g }); }); break; }
  }
});

// ---- Arranque
const cargar = async n => { const r = await fetch('data/' + n + '.json'); if (!r.ok) throw Error(n); return r.json(); };
async function arrancar(d) {
  if (d?.S?.v === S.v) Object.assign(S, d.S);
  try { const [f, m, i, z, e, x, r] = await Promise.all(['fichas', 'marines', 'imperio', 'xenos', 'ejercitos', 'facciones', 'reglas'].map(cargar)); Object.assign(base, { fichas: [...f, ...m, ...i, ...z], ejercitos: e, facciones: x, reglas: r }); }
  catch { main.innerHTML = '<p>No se han podido cargar las fichas. Vuelve a abrir la página.</p>'; return; }
  mezclar(); ir();
  const c = window.claude, solo = () => { local = true; try { const g = JSON.parse(localStorage.getItem('fm-nube') || 'null'); if (g) { Object.assign(nube, g); mezclar(); red(); } } catch {} };
  if (!c?.use) return solo();
  c.use('sample').then(async s => { sample = s; fotosOK = s && (await s.limits().catch(() => null))?.images || null; if (s && /^(editar|nueva)/.test(tabAct()) && !$('#txt')?.value) red(); if (s) for (const q of ['#consejo', '#imp', '#ayuda']) if ($(q)) $(q).hidden = false; }).catch(() => {});
  db = await c.use('db').catch(() => null); if (!db) return solo();
  const tarda = setTimeout(() => aviso('No llego a los datos guardados; lo que ves puede no estar al día'), 10000), escribe = () => /INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName);
  db.doc('batallas/actual').onSnapshot(s => { const b = s.exists && s.data(); if (!b || b.t === ecoT || b.t <= (S.bat?.t || ecoT) || S.tir?.bat && !S.tir.fin) return; ecoT = Number(b.t) || 0; S.bat = b.nada || !b.u ? null : limpiaB(b); if (S.bat) S.atJ = S.bat.turno; S.sb = null; if (S.tir?.bat) S.tir = null; S.ant = S.mres = null; if (tabAct() === 'batalla' && !escribe()) red(); }, () => {});
  for (const col of ['fichas', 'ejercitos']) db.collection(col).onSnapshot(s => { if (!s.metadata.fromCache) { listo[col] = true; if (listo.fichas && listo.ejercitos) clearTimeout(tarda); } nube[col] = Object.fromEntries(s.docs.map(x => [x.id, x.data()])); mezclar(); if (!/^(editar|nueva)/.test(tabAct()) && !escribe()) red(); }, () => { clearTimeout(tarda); aviso('No se han podido leer los datos guardados'); });
}
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ S }));
hot?.ready ? hot.ready(arrancar) : arrancar(hot?.data);
