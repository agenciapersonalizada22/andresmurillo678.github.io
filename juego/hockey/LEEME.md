# Hockey de mesa (air hockey)
Modos: 1 vs bot (4 dificultades), 1 vs 1 en linea (Red/Lobby), 2 jugadores en un telefono, torneo (8 jugadores), reto (8 niveles con obstaculos y power-ups). Tienda con monedas virtuales (mesas y discos).
Controles: tactil (arrastrar en tu mitad; multitouch en 2P), raton, WASD/flechas (remapeables), mando Xbox (stick izq. = jugador 1, stick der. = jugador 2 en pantalla dividida; Menu = pausa).
Estructura: `js/fisica.js` y `js/bot.js` (UMD, sin DOM, probados con `node pruebas/fisica.test.mjs`), `datos.js`, `almacen.js` (claves `hockey_ajustes_dispositivo`, `hockey_progreso`, `hockey_sala`, `hockey_partida`), `partida.js` (bucle y red), `render.js`, `entrada.js`, `ui.js`, `ajustes.js`, `cuenta-hockey.js`.
En linea: el anfitrion simula todo y difunde instantaneas a ~30 Hz (`hk_s`, no fiable) y eventos fiables (`hk_ev`); el invitado predice su propio mazo y interpola disco y mazo rival (Red.Interpolador). La sala del anfitrion guarda el marcador (`hockey_sala`) y se reanuda desde el menu; el invitado vuelve con un enlace nuevo. Partidas contra bot se guardan en `hockey_partida` y se ofrece Continuar.
Nube: solo `hockey_progreso` (ajustes por dispositivo nunca). Ranking: `victorias` y `goles` (acumulados, bot y en linea; 2P local no cuenta).

## Reto del día

Desafío distinto cada día, igual para todos (semilla = fecha local): bot, meta de goles, obstáculos y power-ups se generan en `js/datos.js` (`retoDiario`). Se cobra el bono una vez al día; la racha de días seguidos aumenta el bono (hasta +50). Estado en `P.diario` (`hockey_progreso`, sincronizable). Logros: `diario_primero`, `diario_racha_3`, `diario_racha_7`, `diario_20`. Prueba: `node pruebas/diario.test.mjs`.

## Contrarreloj

Modo `contrarreloj` (1, 1:30 o 2 min): gana quien tenga más goles al acabar el tiempo (`spec.limite`, `tJuego` en `js/partida.js`); si hay empate se activa el gol de oro (`spec.meta = marcador + 1`). El reloj se dibuja en `render.js` (`f.tiempo`) y se guarda con la partida. Récord de goles por duración en `P.contra`. Logros: `contra_primero`, `contra_goles_8`, `contra_oro`, `contra_experto`.
