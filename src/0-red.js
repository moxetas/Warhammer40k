// ---- La red del grupo. Cada móvil guarda todo y lo comparte con los demás a través de buzones de mensajes públicos y gratuitos (MQTT).
// Va cifrado con la clave que sale del código del grupo, así que los buzones no pueden leer nada. No hace falta cuenta ni correo.
// Si un buzón se cae o pierde los mensajes, cualquier móvil que los tenga los vuelve a dejar al conectarse.
const Red = (() => {
  const BUZONES = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://mqtt.eclipseprojects.io:443/mqtt'];
  const enc = new TextEncoder(), dec = new TextDecoder(), azar = n => [...crypto.getRandomValues(new Uint8Array(n))].map(x => 'abcdefghijkmnpqrstuvwxyz23456789'[x % 32]).join(''), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  const lee = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, apunta = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };

  // ---- MQTT 3.1.1, lo justo: conectar, escuchar, dejar mensajes y latir
  const str = s => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
  function paquete(tipo, partes) { const n = partes.reduce((s, p) => s + p.length, 0), l = []; let q = n; do { let b = q % 128; q = Math.floor(q / 128); if (q) b |= 128; l.push(b); } while (q); const r = new Uint8Array(1 + l.length + n); r[0] = tipo; r.set(l, 1); let i = 1 + l.length; for (const p of partes) { r.set(p, i); i += p.length; } return r; }
  class Buzon {
    constructor(url, tema, on) { Object.assign(this, { url, tema, on, ok: false, espera: 800, nid: 1, visto: new Map(), intentos: new Map(), parado: true }); }
    abre() {
      this.parado = false; clearTimeout(this.reint); if (this.ws) { const w = this.ws; this.ws = null; try { w.close(); } catch {} }
      this.ok = false; this.buf = new Uint8Array(0); this.visto.clear(); this.intentos.clear(); let ws; try { ws = this.ws = new WebSocket(this.url, 'mqtt'); } catch { return this.cae(); } ws.binaryType = 'arraybuffer';
      this.lim = setTimeout(() => this.ws === ws && !this.ok && this.cae(), 10000);
      ws.onopen = () => ws.send(paquete(0x10, [str('MQTT'), [4, 2, 0, 60], str('fm' + azar(14))])); ws.onmessage = e => this.ws === ws && this.llega(new Uint8Array(e.data)); ws.onclose = ws.onerror = () => this.ws === ws && this.cae();
    }
    cae() { const w = this.ws; this.ws = null; try { w?.close(); } catch {} clearTimeout(this.lim); clearInterval(this.late); clearTimeout(this.calma); const antes = this.ok; this.ok = this.alDia = false; if (antes) this.on.cambia(this); clearTimeout(this.reint); if (!this.parado) { this.reint = setTimeout(() => this.abre(), this.espera + Math.random() * 400); this.espera = Math.min(30000, this.espera * 1.8); } }
    para() { this.parado = true; clearTimeout(this.reint); this.cae(); }
    llega(b) {
      this.ult = Date.now(); if (this.buf.length) { const r = new Uint8Array(this.buf.length + b.length); r.set(this.buf); r.set(b, this.buf.length); b = r; }
      for (;;) { let i = 1, n = 0, m = 1, x; if (b.length < 2) break; do { if (i >= b.length) { this.buf = b; return; } x = b[i++]; n += (x & 127) * m; m *= 128; } while (x & 128); if (b.length < i + n) break; this.trata(b[0], b.subarray(i, i + n)); b = b.subarray(i + n); }
      this.buf = b.slice();
    }
    trata(t, c) {
      const q = t >> 4;
      if (q === 2) { if (c[1]) return this.cae(); clearTimeout(this.lim); this.ws.send(paquete(0x82, [[0, 1], str(this.tema + '/#'), [0]])); this.late = setInterval(() => { if (Date.now() - this.ult > 55000) return this.cae(); this.manda(paquete(0xc0, [])); }, 20000); }
      else if (q === 9) { this.ok = true; this.espera = 800; this.on.cambia(this); this.sosiega(); }
      else if (q === 3) { const n = c[0] << 8 | c[1], tema = dec.decode(c.subarray(2, 2 + n)), qos = t >> 1 & 3, d = 2 + n + (qos ? 2 : 0); if (qos === 1) this.manda(paquete(0x40, [c.subarray(2 + n, 4 + n)])); if (!this.alDia && t & 1) this.sosiega(); this.on.llega(this, tema.slice(this.tema.length + 1), c.slice(d)); }
    }
    // Lo guardado en el buzón llega de golpe al conectar. Cuando deja de llegar, ya se sabe qué le falta
    sosiega() { clearTimeout(this.calma); this.calma = setTimeout(() => { this.alDia = true; this.on.alDia(this); }, 2200); }
    manda(p) { if (this.ws?.readyState === 1) { try { this.ws.send(p); return true; } catch {} } return false; }
    // queda: el buzón lo guarda para quien entre después. Lo que se deja vuelve también a este móvil, y así se sabe que ha llegado
    deja(tema, cuerpo, queda) { if (!this.ok) return false; if (!queda) return this.manda(paquete(0x30, [str(this.tema + '/' + tema), cuerpo])); const id = this.nid = this.nid % 65000 + 1; return this.manda(paquete(0x33, [str(this.tema + '/' + tema), [id >> 8, id & 255], cuerpo])); }
  }

  // ---- Juntar dos cambios hechos a la vez sobre la misma versión: b la de antes, m la mía, s la del otro. gs: si chocan, gana la suya
  const igual = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b), esO = x => x && typeof x === 'object' && !Array.isArray(x);
  const SUMAN = ['pv', 'pm', 'v'];      // puntos y miniaturas en pie: si los cambian los dos, cuentan los dos cambios
  function tres(b, m, s, gs, c) {
    if (igual(m, s) || igual(b, s)) return m; if (igual(b, m)) return s; if (c === 'tir') return gs ? s : m;      // un ataque a medias no se mezcla: vale uno de los dos entero
    if (esO(m) && esO(s)) { const r = {}, B = esO(b) ? b : {}; for (const k of new Set([...Object.keys(m), ...Object.keys(s)])) { const q = tres(B[k], m[k], s[k], gs, k); if (q !== undefined) r[k] = q; } return r; }
    if (Array.isArray(m) && Array.isArray(s) && Array.isArray(b)) {
      if ([m, s, b].every(l => l.every(x => typeof x === 'string'))) return [...m.filter(x => !b.includes(x) && !s.includes(x)), ...s.filter(x => m.includes(x) || !b.includes(x))];
      if (m.length === b.length && s.length === b.length) return m.map((x, i) => tres(b[i], x, s[i], gs));
    }
    if (SUMAN.includes(c) && [b, m, s].every(x => typeof x === 'number')) return m + s - b; return gs ? s : m;
  }

  // ---- El almacén del grupo. Con cod vacío guarda solo en este móvil
  async function abre(cod, { buzones = globalThis.FM_BUZONES || BUZONES, alCambiar = () => {} } = {}) {
    let gid = 'solo', clave = null, macs = null; const APA = lee('fm-aparato') || azar(8); apunta('fm-aparato', APA);
    // Cada versión lleva la hora y el móvil que la hizo: dos cambios en el mismo instante no se confunden
    const SUF = [...APA].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 4096, 7), ahora = () => reloj = Math.max(Date.now(), Math.floor(reloj / 4096) + 1) * 4096 + SUF;
    if (cod) {
      const b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(cod.split('-').slice(0, 2).join('-') + '/1'), iterations: 60000 }, await crypto.subtle.importKey('raw', enc.encode(cod), 'PBKDF2', false, ['deriveBits']), 640);
      clave = await crypto.subtle.importKey('raw', b.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']); macs = await crypto.subtle.importKey('raw', b.slice(32, 64), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); gid = hex(b.slice(64, 80)).slice(0, 24);
    }
    const PRE = `fm-g:${gid}:`, HI = `fm-h:${gid}:`, arr0 = x => Array.isArray(x) ? x : [], docs = new Map(), oyen = [], hist = new Map(), temas = new Map(), gente = new Map(); let reloj = 0;
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k?.startsWith(PRE)) { const d = lee(k); if (d?.t) { docs.set(k.slice(PRE.length), d); reloj = Math.max(reloj, d.t); } } }
    const recuerda = (p, d, sinG) => { const h = hist.get(p) || []; if (!h.some(x => x.t === d.t)) h.push({ t: d.t, v: d.v }); while (h.length > 12) h.shift(); hist.set(p, h); if (!sinG) apunta(HI + p, h.slice(-6)); }, deAntes = (p, t) => (hist.get(p) || []).find(x => x.t === t)?.v; for (const [p, d] of docs) if (p.startsWith('batallas/')) { hist.set(p, arr0(lee(HI + p))); recuerda(p, d, 1); }
    // Avisar a quien escucha, todo junto si llegan muchos seguidos
    const toca = new Set(); let avT = 0; const avisaA = p => { toca.add(p); if (!avT) avT = setTimeout(() => { avT = 0; const l = [...toca]; toca.clear(); for (const o of oyen) if (l.some(q => q.startsWith(o.c + '/'))) o.f(); }, 25); };
    const pon = (p, d, callado) => { docs.set(p, d); if (p.startsWith('batallas/')) recuerda(p, d); apunta(PRE + p, d); if (!callado) avisaA(p); };
    const cifra = async o => { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, clave, enc.encode(JSON.stringify(o)))), r = new Uint8Array(13 + c.length); r[0] = 1; r.set(iv, 1); r.set(c, 13); return r; };
    const descifra = async b => { if (b[0] !== 1) return null; try { return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(1, 13) }, clave, b.subarray(13)))); } catch { return null; } };
    const tema = async p => { if (!temas.has(p)) temas.set(p, 'd/' + hex(await crypto.subtle.sign('HMAC', macs, enc.encode(p))).slice(0, 24)); return temas.get(p); };
    // Dejar en los buzones lo que ha cambiado, de uno en uno y siempre la última versión
    const cola = new Map(); let yendo = false;
    const sale = (p, bs) => { if (!cod) return; const q = cola.get(p); cola.set(p, q && bs ? new Set([...q, ...bs]) : new Set(bs || L)); if (!yendo) vacia(); };
    async function vacia() {
      yendo = true;
      while (cola.size) {
        const [p, bs] = cola.entries().next().value; cola.delete(p); const d = docs.get(p); if (!d) continue; const c = await cifra({ p, ...d }), t = await tema(p);
        for (const b of bs) if (b.deja(t, c, true)) setTimeout(() => { const n = b.intentos.get(p) || 0; if (b.ok && n < 4 && docs.get(p)?.t === d.t && (b.visto.get(p) || 0) < d.t) { b.intentos.set(p, n + 1); sale(p, [b]); } }, 7000);
      } yendo = false;
    }
    const curas = new Map(), cura = (p, b) => { if (curas.has(p)) return; curas.set(p, setTimeout(() => { curas.delete(p); if ((b.visto.get(p) || 0) < (docs.get(p)?.t || 0)) sale(p, [b]); }, 300 + Math.random() * 1500)); };
    async function llega(b, te, c) {
      const o = await descifra(c); if (!o) return;
      if (te.startsWith('p/')) { if (o.a !== APA) { const y = gente.get(o.a); gente.set(o.a, { ...o, l: Date.now() }); if (!y || Date.now() - y.l > 95000) setTimeout(late, Math.random() * 900); alCambiar(); } return; }
      const { p, t, a, an, v } = o; if (typeof p !== 'string' || !(t > 0) || !/^[a-z]+\/[^/]{1,80}$/.test(p)) return; b.visto.set(p, t); reloj = Math.max(reloj, t);
      const d = docs.get(p); if (d && d.t === t && d.a === a) return; const suya = !d || t > d.t || t === d.t && a > d.a, x = { t, a, v, ...(Array.isArray(an) ? { an } : {}) };
      // Una batalla cambiada a la vez en dos móviles, sin haber visto uno el cambio del otro: se juntan los dos
      if (d?.v && v && p.startsWith('batallas/') && !igual(d.v, v)) {
        const A = [d.t, ...(d.an || [])], B = [t, ...(x.an || [])];
        if (!B.includes(d.t) && !A.includes(t)) {
          const c = B.find(q => A.includes(q)), y = c && deAntes(p, c); recuerda(p, x);
          if (y) { const j = tres(y, d.v, v, suya); if (igual(j, v) && suya) return pon(p, x); if (igual(j, d.v) && !suya) return cura(p, b); ahora(); pon(p, { t: reloj, a: APA, an: [...new Set([...A, ...B])].sort((q, w) => w - q).slice(0, 40), v: j }); return sale(p); }
        }
      }
      if (suya) pon(p, x); else cura(p, b);
    }
    const L = !cod ? [] : buzones.map(u => new Buzon(u, 'fm1/' + gid, { llega, cambia: () => { alCambiar(); repuesto(); if (L.some(b => b.ok)) late(); }, alDia: b => { for (const [p, d] of docs) if ((b.visto.get(p) || 0) < d.t) sale(p, [b]); alCambiar(); } }));
    // El tercero solo entra si no van los dos primeros
    let repT = 0; const repuesto = () => { clearTimeout(repT); repT = setTimeout(() => { const n = L.slice(0, 2).filter(b => b.ok).length; for (const b of L.slice(2)) if (n < Math.min(2, L.length)) b.parado && b.abre(); else if (!b.parado) b.para(); }, 7000); };
    // Quién está conectado ahora
    let yo = {}; const late = async () => { if (!cod || document.hidden) return; const c = await cifra({ a: APA, ...yo }); for (const b of L) b.deja('p/' + APA, c, false); };
    if (cod) {
      L.slice(0, 2).forEach(b => b.abre()); repuesto(); setInterval(late, 35000); let oculto = 0;
      document.addEventListener('visibilitychange', () => { if (document.hidden) oculto = Date.now(); else if (Date.now() - oculto > 8000) L.forEach(b => { if (!b.parado) { b.espera = 800; b.abre(); } }); }); addEventListener('online', () => L.forEach(b => { if (!b.parado && !b.ok) { b.espera = 800; b.abre(); } }));
    }
    // Guarda y comparte. de: la versión sobre la que se ha trabajado; si mientras tanto ha llegado otra, se juntan las dos (mez)
    const fija = (p, v, de) => {
      const d = docs.get(p), bat = p.startsWith('batallas/'); let mez = false; v = JSON.parse(JSON.stringify(v)); if (bat) { delete v.t; delete v.id; }
      if (de && d?.v && de !== d.t) { const x = deAntes(p, de); if (x) { v = tres(x, v, d.v, false); mez = true; } }
      if (d && igual(d.v, v)) return { t: d.t, mez, v }; ahora(); pon(p, { t: reloj, a: APA, ...(bat ? { an: d ? [d.t, ...(d.an || [])].slice(0, 40) : [] } : {}), v }); sale(p); return { t: reloj, mez, v };
    };
    const de = c => Object.fromEntries([...docs].filter(([p, d]) => p.startsWith(c + '/') && d.v).map(([p, d]) => [p.slice(c.length + 1), c === 'batallas' ? { ...structuredClone(d.v), t: d.t } : structuredClone(d.v)]));
    // Lo que se hizo en este móvil antes de entrar en el grupo pasa al grupo
    if (cod) { const S0 = 'fm-g:solo:', ks = Object.keys(localStorage).filter(k => k.startsWith(S0)); for (const k of ks) { const p = k.slice(S0.length), d = lee(k); if (d?.v && !docs.has(p)) fija(p, d.v); localStorage.removeItem(k); } }
    return {
      red: true, cod, gid, apa: APA, fija, guarda: async (p, v) => { fija(p, v); }, oye: (c, f) => { const g = () => f(de(c), false); oyen.push({ c, f: g }); g(); },
      estado: () => ({ n: L.filter(b => b.ok).length, dia: L.some(b => b.alDia), buzones: L.map(b => ({ url: b.url, ok: b.ok, parado: b.parado })) }),
      yo: o => { yo = o; late(); }, gente: () => [...gente.values()].filter(x => Date.now() - x.l < 95000), cierra: () => L.forEach(b => b.para())
    };
  }
  return { abre, tres, hace: t => Date.now() - (t > 1e15 ? t / 4096 : t), codigo: () => 'waaagh-' + azar(12).replace(/(.{4})(?=.)/g, '$1-'), azar };
})();
