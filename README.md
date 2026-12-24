# Batallas 40k

App para las partidas de Warhammer 40,000. Se abre en el móvil, se instala como una app y funciona también sin conexión.

**Abrirla:** https://moxetas.github.io/Warhammer40k/

## Instalarla en el móvil

- **iPhone:** abre el enlace en Safari, toca el botón de compartir y elige «Añadir a pantalla de inicio».
- **Android:** abre el enlace en Chrome, toca los tres puntos y elige «Instalar aplicación».

Cuando hay una versión nueva, la app se actualiza sola al abrirla.

## Qué hace

- Cada uno entra con su nombre, sin correo ni contraseña. Los móviles del mismo grupo ven los mismos ejércitos y siguen la misma partida a la vez.
- Lleva la batalla por rondas, turnos y fases.
- Guía cada ataque: cuántos dados tirar, con cuánto se impacta, se hiere y se salva, y qué bajas causa. Los dados pueden ser reales o de la app.
- Suma los puntos de cada ejército y avisa de lo que no se puede juntar.
- Trae fichas para consultar, y un Códex con sus páginas.

## El grupo

Al grupo se entra con un enlace que lleva su código. No está escrito aquí: lo pasa cualquiera del grupo desde Inicio, «Pasar el enlace a un colega».

Los móviles se hablan a través de servidores de mensajes públicos y gratuitos. Lo que se envía va cifrado con el código del grupo, y además cada móvil guarda su copia de todo. Si un servidor falla, se usa otro; si no hay conexión, se sigue jugando y se envía al volver.

## Qué hay en esta carpeta

| Archivo | Para qué sirve |
| --- | --- |
| `index.html`, `estilo.css`, `engine.js`, `src/` | La app |
| `data/` | Las fichas, los ejércitos y las reglas |
| `codex/` | Las páginas del Códex |
| `personal/` | Ejércitos y fichas de una sola persona, cifrados: solo se abren con su código |
| `pwa.js`, `sw.js`, `manifest*.webmanifest`, `iconos/` | Lo que permite instalarla y abrirla sin conexión |

Es una app casera y sin ánimo de lucro. No es oficial ni tiene relación con Games Workshop. Warhammer 40,000 y sus nombres son de Games Workshop Limited.
