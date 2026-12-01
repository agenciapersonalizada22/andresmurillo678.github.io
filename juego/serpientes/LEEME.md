# Serpientes

Serpientes arcade (solo, bots y multijugador). Módulos sin DOM (`config.js`, `mundo.js`, `ia.js`, `protocolo.js`) se prueban con `node pruebas/todas.js`.

## Reto del día

Misma arena para todos cada día (semilla = fecha local): modo, dificultad de los bots, número de serpientes y un objetivo con límite de tiempo (longitud, eliminaciones, orbes o supervivencia). Definido en `S.Diario` (`js/config.js`, puro y probado en Node). Se evalúa cada segundo en `vida()` (`js/principal.js`); no se guarda como partida en curso. Recompensa: experiencia de cuenta y racha de días seguidos (Serpientes no tiene monedas). Estado en `prog.diario` (`serpientes_progreso`, sincronizable). Logros: `diario_primero`, `diario_racha_3`, `diario_racha_7`, `diario_20`.

## Campaña

Diez desafíos fijos de dificultad creciente (`S.Diario.CAMPANA` en `js/config.js`, con la misma mecánica de objetivos que el reto del día). Se abren en orden y dan experiencia la primera vez (`S.Diario.campanaAplicar`). Estado en `prog.campana.max` (`serpientes_progreso`, sincronizable). Logros: `campana_3`, `campana_6`, `campana_completa`. Prueba: `node pruebas/diario.js`.
