// Solo en la versión de GitHub: instalarla en el móvil, abrirla sin conexión y ponerse al día
(() => {
  // El código del grupo viaja en el enlace (?g=…) y se queda guardado en este móvil
  const q = new URLSearchParams(location.search), g = q.get('g');
  try { if (g && /^[a-z0-9-]{8,60}$/i.test(g)) localStorage.setItem('fm-grupo', g.toLowerCase()); const mio = q.get('mio'); if (/^[a-z0-9]{12,40}$/.test(mio || '')) { localStorage.setItem('fm-mio', mio); q.delete('mio'); history.replaceState(null, '', location.pathname + (q.size ? '?' + q : '') + location.hash); } } catch {}
  const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || /Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
  const puesta = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  // En iPhone la app instalada no comparte lo guardado con Safari: su icono abre la misma dirección que se estaba viendo, con el código del grupo
  const m = document.createElement('link'); m.rel = 'manifest'; m.href = iOS ? 'manifest-iphone.webmanifest' : 'manifest.webmanifest'; document.head.append(m);
  let instalar = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); instalar = e; dispatchEvent(new Event('fm-instalar')); });
  globalThis.PWA = { iOS, puesta, puede: () => !!instalar, instala: async () => { if (!instalar) return false; instalar.prompt(); const r = await instalar.userChoice; instalar = null; return r.outcome === 'accepted'; }, codex: null };
  if (!('serviceWorker' in navigator)) return;
  const nace = Date.now(), habia = !!navigator.serviceWorker.controller; let ya = false;
  navigator.serviceWorker.register('sw.js').then(r => { const mira = () => document.visibilityState === 'visible' && r.update().catch(() => {}); document.addEventListener('visibilitychange', mira); setInterval(mira, 20 * 60000); }).catch(() => {});
  // Versión nueva: si se acaba de abrir, se recarga sola; si se está usando, se avisa
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!habia || ya) return; ya = true; if (Date.now() - nace < 8000 || document.hidden) return location.reload();
    const b = document.createElement('button'); b.id = 'nuevav'; b.className = 'pri'; b.textContent = 'Hay una versión nueva: toca para ponerla'; b.style.cssText = 'position:fixed;left:16px;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:50;box-shadow:0 4px 20px #000'; b.onclick = e => { e.stopPropagation(); location.reload(); }; document.body.append(b);
  });
  PWA.codex = alVer => navigator.serviceWorker.ready.then(r => { const c = new MessageChannel(); c.port1.onmessage = e => alVer(e.data); (navigator.serviceWorker.controller || r.active).postMessage('codex', [c.port2]); });
})();
