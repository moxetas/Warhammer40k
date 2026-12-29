// Motor de combate (11ª edición). Lo usan igual la tirada real, paso a paso, y la simulación de miles de ataques.
const Motor = (() => {
  const d6 = r => 1 + Math.floor(r() * 6), RE = /^(\d*)D(\d+)([+-]\d+)?$/, lim = (x, a, b) => Math.min(b, Math.max(a, x));
  const parte = x => String(x ?? 0).toUpperCase().replace(/\s/g, '').match(RE);
  // "D6+2", "2D3", "3" -> número
  function dado(x, r) { const m = parte(x); if (!m) return parseInt(x) || 0; let t = +(m[3] || 0); for (let i = 0; i < (+m[1] || 1); i++) t += 1 + Math.floor(r() * +m[2]); return Math.max(0, t); }
  const media = x => { const m = parte(x); return m ? (+m[1] || 1) * (+m[2] + 1) / 2 + +(m[3] || 0) : parseInt(x) || 0; };
  // Reglas del arma, en inglés -> objeto
  function claves(kw = []) {
    const kk = { anti: [], solo: [] };
    for (const s of kw) {
      const [t, vs] = String(s).toLowerCase().trim().split(' vs '), k = vs ? {} : kk; let m; if (vs) kk.solo.push([k, vs.toUpperCase()]);
      if (m = t.match(/^anti-(.+?)\s+(\d)\+/)) kk.anti.push([m[1].toUpperCase(), +m[2]]);
      else if (m = t.match(/^rapid fire (\S+)/)) k.rapid = m[1].toUpperCase();
      else if (m = t.match(/^sustained hits (\S+)/)) k.sost = m[1].toUpperCase();
      else if (m = t.match(/^melta (\S+)/)) k.melta = m[1].toUpperCase();
      else if (m = t.match(/^blast\s*(\d*)/)) k.blast = +m[1] || 1;
      else if (m = t.match(/^cleave\s*(\d*)/)) k.cleave = +m[1] || 1;
      else if (m = t.match(/^conversion\s*(\d*)/)) k.conv = +m[1] || 1;
      else k[t.replace(/[^a-z]/g, '')] = true;
    }
    return kk;
  }
  // «MONSTER/VEHICLE» = contra unos u otros; «NON-MONSTER/VEHICLE» = contra todo lo demás
  const vale = (c, es) => c.replace(/^NON-/, '').split('/').some(es) !== c.startsWith('NON-');
  const paraHerir = (F, R) => F >= 2 * R ? 2 : F > R ? 3 : F === R ? 4 : 2 * F <= R ? 6 : 5;
  // Claves que una regla añade al arma: «Torrent» la pone si no la tenía; «+Rapid Fire 1» la pone o sube en 1 la que tenga
  function conMas(kw = [], mas) {
    if (!mas?.length) return kw; const l = [...kw];
    for (const m of mas) {
      const t = m.replace(/^\+/, ''), raiz = t.replace(/\s+\S*\d\S*$/, '').toLowerCase(), i = /^anti-/i.test(t) ? -1 : l.findIndex(k => !/ vs /i.test(k) && k.toLowerCase().startsWith(raiz)), n = x => x.slice(raiz.length).trim() || '1';
      if (i < 0) l.push(t); else if (m[0] === '+') { const x = parte(n(l[i])); l[i] = l[i].slice(0, raiz.length) + ' ' + (x ? `${x[1]}D${x[2]}+${+(x[3] || 0) + +n(t)}` : +n(l[i]) + +n(t)); } else if (media(n(t)) > media(n(l[i]))) l[i] = t;
    }
    return l;
  }
  const RR = ['', 'unos', 'dos', 'todo'], mejorRR = (a, b) => RR[Math.max(RR.indexOf(a || ''), RR.indexOf(b || ''), 0)];
  /* Un arma contra un blanco en una situación -> qué hay que sacar en cada paso.
     blanco: { R, claves, g: [{ u, z, nom, n, SV, INV, invD (solo disparos), invC (solo combate), H, SA, SAM (No hay dolor contra heridas mortales), red, per, herido }] }   (per = personaje: recibe el último)
     ctx: hp/hn (+/− a impactar), wp/wn (+/− a herir), hpMas (mejora HP o HA), cob, igcob, igmod, rrHit, rrWound ('unos', 'dos' = los 1 y los 2, 'todo'), rrD, critHit, critWound, letal, sost, dev, minH (falla con menos),
          fMas, fp, aMas, aSon (los ataques pasan a ser N), danoFijo (el Daño pasa a ser N), danoMas, mR, mWF (a herir si F > R), mWR (a herir si F < R), mSave, sv (salvación N+ como poco), svM (la mejora en 1 sin pasar de N+), inv, sinInv, sa, saM, red, d1, mitad, siMitad, quieto, carga, lejos, ind, over, ov (con qué impacta en Disparos preventivos),
          prec, lanza, pesada, riesgo (tiradas por arma), mRie (+1 a esas tiradas), kwMas (claves que gana), sinArea, port: [{ u, z, sa, saM, red, inv, sv }] (solo para ese grupo del blanco) */
  function preparar({ n, arma }, bl, ctx = {}) {
    const k = claves(conMas(arma.kw, ctx.kwMas)), c = arma.tipo === 'c', med = (ctx.mitad || ctx.siMitad) && !c, N = bl.g.reduce((s, g) => s + g.n, 0), cl = (bl.claves || []).map(x => x.toUpperCase()), es = q => cl.includes(q), ig = ctx.igmod || k.psychic;
    for (const [q, c2] of k.solo) if (vale(c2, es)) { if (q.sost && k.sost && media(k.sost) > media(q.sost)) delete q.sost; Object.assign(k, q); }
    if (ctx.sinArea) delete k.blast;
    const indir = k.indirectfire && ctx.ind ? +ctx.ind : 0, cob = !c && !ig && (ctx.sigilo || (ctx.cob || indir) && !k.ignorescover && !ctx.igcob) ? 1 : 0;
    const rh = (+ctx.hp || 0) + ((k.heavy || ctx.pesada) && ctx.quieto && !c ? 1 : 0) - (ig ? 0 : +ctx.hn || 0), mh = lim(rh, -1, 1), hab = (parseInt(arma.HP) || 4) - (+ctx.hpMas || 0) + cob;
    const F = (parseInt(arma.F) || 0) + (+ctx.fMas || 0), R = Math.max(1, bl.R + (+ctx.mR || 0)), fp = Math.max(0, Math.abs(parseInt(arma.FP) || 0) + (+ctx.fp || 0));
    const rw = (+ctx.wp || 0) + ((k.lance || ctx.lanza) && ctx.carga && c ? 1 : 0) - (+ctx.wn || 0) + (F > R ? +ctx.mWF || 0 : F < R ? +ctx.mWR || 0 : 0), mw = lim(rw, -1, 1);
    let critW = +ctx.critWound || 6; for (const [q, x] of k.anti) if (vale(q, es)) critW = Math.min(critW, x);
    let critH = +ctx.critHit || 6; if (k.conv && ctx.lejos && !c) critH = Math.min(critH, 4);
    let necH = Math.max(lim(hab - mh, 2, 6), +ctx.minH || 0), rrH = ctx.rrHit || '';
    if (indir) { necH = indir; rrH = ''; } if (ctx.over && !c) { necH = +ctx.ov || 6; critH = 7; rrH = ''; }
    const sost = [k.sost, ctx.sost].filter(Boolean).sort((a, b) => media(b) - media(a))[0] || 0, D = +ctx.danoFijo ? String(ctx.danoFijo) : arma.D, D1 = parte(D) ? 0 : +D === 1;
    const gs = bl.g.map(g => {
      const P = (ctx.port || []).filter(x => x.u === g.u && (x.z == null || x.z === g.z)), S0 = Math.min(...[g.SV, +ctx.sv, ...P.map(x => x.sv)].filter(Boolean)), S = +ctx.svM && S0 > +ctx.svM ? S0 - 1 : S0;
      const inv = ctx.sinInv ? 9 : Math.min(...[g.INV, c ? g.invC : g.invD, +ctx.inv, ...P.map(x => x.inv)].filter(Boolean), 9), sv = Math.max(2, S + fp - lim((+ctx.mSave || 0) + (D1 ? +ctx.mSave1 || 0 : 0), -1, 1));
      const SA = Math.min(...[g.SA, +ctx.sa, ...P.map(x => x.sa)].filter(Boolean), 9), SAM = Math.min(...[SA, g.SAM, +ctx.saM, ...P.map(x => x.saM)].filter(Boolean)), rd = [g.red, ctx.red, ...P.map(x => x.red)];
      return { S, arm: sv, sv: Math.min(sv, inv, 7), inv: inv < Math.min(sv, 7), SA: SA % 9, SAM: SAM % 9, red: rd.includes('mitad') ? 'mitad' : rd.find(Boolean) || '' };
    });
    return { n, nombre: arma.n, A: +ctx.aSon ? String(ctx.aSon) : arma.A, D, F, R, FP: fp, hab, mh, mw, topeH: rh !== mh, topeW: rw !== mw, auto: !!k.torrent, critH, critW, necH, necW: lim(paraHerir(F, R) - mw, 2, 6), sost, letal: !!(k.lethalhits || ctx.letal),
      dev: !!(k.devastatingwounds || ctx.dev), rrH, rrW: k.twinlinked ? 'todo' : ctx.rrWound || '', rrD: !!ctx.rrD,
      rapid: med ? k.rapid || 0 : 0, area: (c ? k.cleave || 0 : k.blast || 0) * Math.floor(N / 5), aMas: +ctx.aMas || 0, fusion: med ? k.melta || 0 : 0, dMas: +ctx.danoMas || 0,
      riesgo: Math.max(k.hazardous ? 1 : 0, +ctx.riesgo || 0), mRie: !!ctx.mRie, prec: !!(ctx.apunta && (k.precision || ctx.prec)), cob, gs };
  }
  const nAtaques = (p, r) => { let t = 0; for (let i = 0; i < p.n; i++) t += dado(p.A, r) + (p.rapid ? dado(p.rapid, r) : 0) + p.area + p.aMas; return t; };
  // Tira n dados. Devuelve aciertos, críticos y, si hay registro, las caras
  function tirada(n, nec, crit, rr, r, log) {
    let ok = 0, cr = 0; const falla = v => v === 1 || v < crit && v < nec;
    for (let i = 0; i < n; i++) {
      let v = d6(r), re = false; if (rr === 'todo' && falla(v) || rr === 'unos' && v === 1 || rr === 'dos' && v < 3 && falla(v)) { v = d6(r); re = true; }
      const o = !falla(v), c = o && v >= crit; if (o) ok++; if (c) cr++; log?.push({ v, ok: o, crit: c, re });
    }
    return { ok, cr };
  }
  const trasImpactar = (p, ok, cr, r) => { let ex = 0; if (p.sost) for (let i = 0; i < cr; i++) ex += dado(p.sost, r); return { solas: p.letal ? cr : 0, imp: ok + ex - (p.letal ? cr : 0) }; };
  const trasHerir = (p, solas, ok, cr) => ({ her: solas + ok - (p.dev ? cr : 0), mort: p.dev ? cr : 0 });
  // La unidad sobre la mesa: por grupos, v = en pie, r = heridas que le quedan a la que está recibiendo
  const mesa = bl => ({ dano: 0, g: bl.g.map(g => ({ v: g.n, r: g.n ? g.herido > 0 ? g.herido : g.H : 0, H: g.H, per: !!g.per })) });
  const vivas = m => m.g.reduce((s, g) => s + g.v, 0), copia = m => ({ dano: m.dano, g: m.g.map(g => ({ ...g })) });
  // Orden de los grupos: primero los no personajes (y antes el que ya está herido); con Precisión, el personaje. No cambia hasta acabar el arma
  const orden = (m, prec) => m.g.map((g, i) => [(g.per !== !!prec ? 2 : 0) + (g.v && g.r < g.H ? 0 : 1), i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[1]);
  const toca = (m, o) => o.find(i => m.g[i].v > 0) ?? -1;
  const salva = (p, i, v) => v !== 1 && v >= p.gs[i].sv;
  // mort: viene de una herida mortal o devastadora, y ahí puede valer otro No hay dolor
  function golpe(p, i, r, log, logSA, mort) {
    const g = p.gs[i], sa = mort ? g.SAM : g.SA, t = () => dado(p.D, r); let q = t(); if (p.rrD && q < media(p.D)) q = t(); q += (p.fusion ? dado(p.fusion, r) : 0) + p.dMas;
    if (g.red === 'mitad') q = Math.ceil(q / 2); else if (g.red) q = Math.max(1, q - 1); log?.push(q);
    if (sa) { let e = 0; for (let j = 0; j < q; j++) { const v = d6(r), ok = v >= sa; if (ok) e++; logSA?.push({ v, ok }); } q -= e; }
    return q;
  }
  // Lo que sobra al matar una miniatura no pasa a la siguiente
  function quita(m, i, q) { const g = m.g[i], x = Math.min(q, g.r); m.dano += x; g.r -= x; if (g.r <= 0 && g.v) { g.v--; g.r = g.v ? g.H : 0; } }
  // Resuelve un arma desde cualquier paso: 0 ataques, 1 impactar, 2 herir, 3 salvar, 4 daño, 5 devastadoras
  function seguir(p, m, e, r, t) {
    e = { ...e }; let i; const o = e.ord || orden(m, p.prec);
    if (e.paso < 1) { e.at = nAtaques(p, r); if (t) t.ataques += e.at; }
    if (e.paso < 2) { if (p.auto) { e.solas = 0; e.imp = e.at; } else { const y = tirada(e.at, p.necH, p.critH, p.rrH, r); Object.assign(e, trasImpactar(p, y.ok, y.cr, r)); } if (t) t.impactos += e.imp + e.solas; }
    if (e.paso < 3) { const y = tirada(e.imp, p.necW, p.critW, p.rrW, r); Object.assign(e, trasHerir(p, e.solas, y.ok, y.cr)); if (t) t.heridas += e.her + e.mort; }
    if (e.paso < 5) {
      let l = e.dad; i = toca(m, o);
      if (!l && i >= 0) { l = []; if (e.paso < 4) for (let j = 0; j < (e.sigue?.n || e.her); j++) l.push(d6(r)); else { const s = Math.min(p.gs[i].sv, 7) - 1; for (let j = 0; j < e.her; j++) l.push(j < e.pasan ? 1 + Math.floor(r() * s) : s + 1 + Math.floor(r() * Math.max(0, 6 - s))); } l.sort((a, b) => a - b); if (e.paso < 4 && l.length > e.her) l = l.slice(-e.her || l.length); }
      for (const v of l || []) { i = toca(m, o); if (i < 0) break; if (salva(p, i, v)) continue; if (t) t.sinSalvar++; quita(m, i, golpe(p, i, r)); }
    }
    for (let j = 0; j < (e.mort || 0); j++) { i = toca(m, o); if (i < 0) break; if (t) t.sinSalvar++; quita(m, i, golpe(p, i, r, null, null, 1)); }
  }
  // Heridas mortales sueltas: de una en una y pasan de miniatura en miniatura
  function mortales(m, k, r, SAs, log) { const o = orden(m); for (let j = 0; j < k; j++) { const i = toca(m, o); if (i < 0) break; const s = SAs?.[i]; if (s) { const v = d6(r), ok = v >= s; log?.push({ v, ok }); if (ok) continue; } quita(m, i, 1); } }
  function pronostico(ps, m0, e, N = 1500, r = Math.random) { let k = 0, b = 0; const n0 = vivas(m0); for (let i = 0; i < N; i++) { const m = copia(m0); ps.forEach((p, j) => seguir(p, m, Array.isArray(e) ? e[j] : j ? { paso: 0 } : e, r)); const v = vivas(m); if (!v) k++; b += n0 - v; } return { destruye: k / N, bajas: b / N }; }
  function simular(ps, bl, N = 3000) {
    const m0 = mesa(bl), n = vivas(m0), h = new Array(n + 1).fill(0), t = { ataques: 0, impactos: 0, heridas: 0, sinSalvar: 0 }; let dano = 0, per = 0; const ip = m0.g.findIndex(g => g.per && g.v);
    for (let i = 0; i < N; i++) { const m = copia(m0); for (const p of ps) if (p.n) seguir(p, m, { paso: 0 }, Math.random, t); h[n - vivas(m)]++; dano += m.dano; if (ip >= 0 && !m.g[ip].v) per++; }
    for (const k in t) t[k] /= N; return { ...t, dano: dano / N, bajas: h.reduce((s, x, i) => s + x * i, 0) / N, destruye: n ? h[n] / N : 0, personaje: ip >= 0 ? per / N : 0, h: h.map(x => x / N) };
  }
  return { dado, media, claves, conMas, paraHerir, mejorRR, preparar, nAtaques, tirada, trasImpactar, trasHerir, mesa, vivas, copia, orden, toca, salva, golpe, quita, seguir, mortales, pronostico, simular };
})();
if (typeof module !== 'undefined') { module.exports = Motor; globalThis.Motor = Motor; }
