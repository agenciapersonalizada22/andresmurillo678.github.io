# CHISPA (juego/uno)

Juego de descarte por colores con identidad y arte SVG propios (elementos Fuego, Rayo, Hoja y Agua), 2-6 asientos (hasta 4 personas por Red/Lobby + bots Novato/Medio/Estratega), reglas de la casa y sin dependencias externas.

## Modulos (`js/`)
- `reglas.js` motor puro (sin DOM): mazo de 108, jugadas, +4 con desafio, CHISPA/caza, puntuacion, `vista()` filtrada.
- `bots.js` IA por vista publica (el Estratega deduce colores que faltan a cada rival con los eventos publicos).
- `mesa.js` arbitro del anfitrion: temporizadores, bots, ausentes, guardado; reloj inyectable (`relojVirtual` para simular).
- `sesion.js` une Mesa con `Red`/`Lobby` (mensajes `uno_ini`, `uno_p`, `uno_cmd`, `uno_hola`, `uno_no`) y guarda/restaura la mesa.
- `ui.js`, `entrada.js`, `ajustes.js`, `principal.js`, `cartas.js`, `sonido.js`, `progreso.js`, `almacen.js`.

## Privacidad
El anfitrion reparte y arbitra. Cada cliente recibe solo su mano y el conteo de las demas; los eventos de robo ajenos no llevan ids de carta y el desafio revela solo un booleano. `pruebas/pruebas.mjs` lo verifica en miles de partidas.

## Reconexion y guardado (documentacion del flujo)
- Cada asiento humano tiene un token. El cliente lo guarda en `uno_asiento` al recibir `uno_ini`.
- Si un cliente se cae, el anfitrion marca el asiento ausente y un bot juega por el. Para volver: el anfitrion abre Menu > "Invitar / reconectar amigos", envia el enlace nuevo, el cliente lo abre (Lobby, conexion manual) y la pagina envia `uno_hola` con su token; el anfitrion lo reasigna a su asiento y le reenvia la vista. Sin token, se acepta un asiento vacante con el mismo nombre.
- El anfitrion guarda la mesa en `uno_mesa_host` (cada cambio y al ocultar la pagina). Al recargar, el menu ofrece "Continuar partida": en solitario reanuda; en multijugador abre la sala, invita de nuevo (los clientes recuperan asiento por token) y al pulsar Iniciar la mesa se restaura.
- Claves: `uno_progreso` (unica clave que se sincroniza con la nube), `uno_ajustes` y `uno_ajustes_dispositivo` (ajustes; por dispositivo, nunca a la nube), `uno_mesa_host`, `uno_asiento`, `uno_tutorial`.

## Pruebas
`node juego/uno/pruebas/pruebas.mjs [rapido]`

## Cuenta de la plataforma
- `js/arranque.js` exige sesion (`Cuenta.requerir()`) antes de importar `principal.js`; `js/cuenta-uno.js` concentra perfil, nube, puntajes, logros/XP y ranking (todo tolerante a falta de sesion/red).
- Nube: solo `uno_progreso` (`autoSincronizar`); los ajustes quedan por dispositivo. Puntajes (`puntos`, `racha`, `victorias`) se envian al terminar cada ronda; logros con ids de `juegos.js`; XP 10 por ronda ganada, +40 por partida ganada (+10 por partida perdida).
- UI: chip de cuenta en el menu, panel Cuenta, Rankings (Global/Amigos), bloque «Cuenta y nube» en Ajustes > Datos, boton Ranking al fin de partida.

## Reto del día

Partida local con las mismas reglas, rivales y mazo barajado para todos cada día (semilla = fecha local): de 2 a 5 jugadores, reglas opcionales (apilar, múltiples, 0 y 7, robar hasta tener jugada), puntuación por rondas o ronda única, meta y nivel de cada bot (`retoDiario` en `js/progreso.js`; `Sesion.nuevaLocal(setup, semilla)` fija el mazo). Al ganar la partida se cobra un bono de puntos una vez al día y sube la racha (+3 por día, hasta +30). Estado en `datos.diario` (`uno_progreso`, sincronizable). No cuenta en mesas multijugador ni al reanudar una partida guardada. Logros: `diario_primero`, `diario_racha_3`, `diario_racha_7`, `diario_20`. Prueba: `node pruebas/diario.test.mjs`.
