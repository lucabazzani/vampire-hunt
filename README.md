# Vampire Hunt

Juego retro de acción/plataformas 2D inspirado en la estética y el diseño de los clásicos Castlevania de 8/16 bits, implementado con **HTML5 Canvas + JavaScript vanilla**, sin bundler y sin módulos ES (`import/export`).

El proyecto utiliza un canvas lógico de **256×144 píxeles**, escalado mediante CSS a una pantalla 16:9 con `image-rendering: pixelated` para conservar la estética de pixel art. La entrada, las entidades, la configuración, el renderizado y el game loop están separados en archivos independientes, aunque la arquitectura actual todavía presenta varias responsabilidades duplicadas y acopladas.

---

## 1. Estado actual del proyecto

### Arquitectura actual

```text
Vampire Hunt/
├── index.html
├── css/
│   └── styles.css
└── js/
    ├── config.js
    ├── sprites.js
    ├── input.js
    ├── entities.js
    └── game.js
```

El HTML carga los scripts explícitamente en este orden:

```html
<script src="js/config.js"></script>
<script src="js/sprites.js"></script>
<script src="js/input.js"></script>
<script src="js/entities.js"></script>
<script src="js/game.js"></script>
```

Este orden es importante porque el proyecto no utiliza módulos ES y todas las clases están expuestas en el scope global. `game.js` es el último archivo cargado y actúa como orquestador principal.

---

# 2. Visión general del juego

`Vampire Hunt` es un platformer/action retro con:

- Movimiento horizontal.
- Salto.
- Gravedad y física simple.
- Ataque con látigo.
- Enemigos terrestres y aéreos.
- Daño y puntos de vida.
- Invulnerabilidad temporal después de recibir daño.
- Plataformas semisólidas.
- Plataformas móviles.
- Cámara horizontal con seguimiento suave.
- Tres stages.
- Jefe final: Dracula.
- Teletransporte del boss.
- Proyectiles.
- HUD.
- Pantallas de inicio, derrota y victoria.
- Efectos de sonido sintetizados mediante Web Audio API.
- Renderizado procedural de pixel art mediante Canvas.
- Overlay CRT y carcasa visual mediante CSS.

El juego no utiliza imágenes externas para sprites: los personajes, tiles, armas, proyectiles y efectos visuales se dibujan proceduralmente con primitivas de Canvas.

---

# 3. Pipeline general del juego

El flujo general es:

```text
index.html
    │
    ├── carga config.js
    │
    ├── carga sprites.js
    │
    ├── carga input.js
    │
    ├── carga entities.js
    │
    └── carga game.js
            │
            ▼
        new Game()
            │
            ▼
      requestAnimationFrame
            │
       ┌────┴────┐
       ▼         ▼
    update()    draw()
       │         │
       │         ├── backdrop
       │         ├── level
       │         ├── enemies
       │         ├── boss
       │         ├── fireballs
       │         ├── player
       │         └── HUD
       │
       └── estado PLAYING
            │
            ├── level.update()
            ├── player.update()
            ├── cámara
            ├── enemigos
            ├── boss
            ├── proyectiles
            ├── colisiones
            └── input.update()
```

---

# 4. Responsabilidad de cada archivo

## `index.html`

### Responsabilidad

Es el entry point de la aplicación.

Actualmente contiene:

- Documento HTML.
- Meta viewport.
- Título.
- Referencia a `styles.css`.
- Wrapper visual del juego.
- Canvas principal.
- Overlay CRT.
- Guía de controles.
- Carga ordenada de scripts.

El canvas se identifica como:

```html
<canvas id="gameCanvas"></canvas>
```

El HTML no contiene lógica de gameplay.

### Controles mostrados

```text
A / D       MOVE
X           JUMP
Z           WHIP
SPACE       START
```

### Punto importante para futuras refactorizaciones

`index.html` debería continuar siendo extremadamente liviano. La lógica del juego no debería trasladarse al HTML.

Fuente: el HTML monta el canvas, overlay, controles y carga los cinco scripts en orden explícito. fileciteturn0file0L9-L30

---

# 5. `config.js`

## Responsabilidad

`config.js` es el archivo de configuración global.

Contiene:

- Resolución del canvas.
- Tamaño de tile.
- Física.
- Parámetros del jugador.
- Parámetros de enemigos.
- Parámetros del boss.
- Colores.
- Definición de stages.
- Mapas.
- Spawn points.
- Enemigos.
- Plataformas móviles.
- Configuración de Dracula.

Actualmente existe un objeto global:

```js
const CONFIG = {
    ...
};
```

## Parámetros principales

### Render

```js
CANVAS_WIDTH: 256;
CANVAS_HEIGHT: 144;
TILE_SIZE: 16;
```

Por lo tanto:

```text
256 / 16 = 16 columnas visibles
144 / 16 = 9 filas visibles
```

Esto coincide con la resolución lógica actualmente utilizada por `game.js`, aunque la metadata de stages declara `heightInTiles: 10`.

### Física

```js
GRAVITY: 0.22;
MAX_FALL_SPEED: 4.2;
FRICTION: 0.82;
```

Nota: `FRICTION` está declarada pero en el código mostrado no participa realmente del movimiento del jugador.

### Player

Actualmente existen parámetros como:

```js
WIDTH;
HEIGHT;
SPEED;
JUMP_FORCE;
MAX_HP;
ATTACK_DURATION;
ATTACK_COOLDOWN;
WHIP_REACH;
WHIP_HEIGHT;
INVULNERABLE_FRAMES;
INVULN_DURATION;
```

### Enemigos

Existen configuraciones diferenciadas para:

- Skeleton.
- Bat.

### Boss

Se define:

- Width.
- Height.
- Max HP.
- Intervalo de teletransporte.
- Velocidad de fireball.

### Stages

`CONFIG.STAGES` ya contiene una estructura de nivel bastante completa:

```text
Stage
├── id
├── name
├── bgColor
├── widthInTiles
├── heightInTiles
├── spawnX
├── spawnY
├── nextStageTriggerX
├── map
├── enemies
├── movingPlatforms
└── boss
```

Esto es importante porque **`game.js` actualmente vuelve a declarar esta información manualmente**.

Fuente: `CONFIG` concentra render, física, player, enemigos, boss y los tres stage definitions. fileciteturn0file1L6-L10 fileciteturn0file1L12-L29 fileciteturn0file1L32-L50 fileciteturn0file1L109-L124

---

# 6. `sprites.js`

## Responsabilidad

`SpriteRenderer` es la capa visual procedural del juego.

No debería decidir:

- quién recibe daño,
- cuándo atacar,
- cuándo cambiar de stage,
- cuándo morir.

Su responsabilidad es exclusivamente convertir el estado actual de una entidad en píxeles.

## Renderizadores disponibles

### Tiles

```js
SpriteRenderer.drawTile(...)
```

Soporta:

```text
0 = vacío
1 = sólido
2 = plataforma
3 = puerta
```

El estilo de los tiles puede variar según el stage.

### Plataformas móviles

```js
SpriteRenderer.drawMovingPlatform(...)
```

### Player

```js
SpriteRenderer.drawPlayer(...)
```

Incluye:

- orientación.
- animación de pasos.
- capa.
- pelo.
- ropa.
- botas.
- flash de daño.
- postura de ataque.

### Whip

```js
SpriteRenderer.drawWhip(...)
```

El látigo actualmente posee una animación procedural basada en:

- progreso del ataque.
- longitud dinámica.
- ondas con `Math.sin`.
- punta amarilla.
- efecto azul.

### Enemigos

```js
drawSkeleton();
drawBat();
```

### Boss

```js
drawDracula();
```

Soporta:

- estado normal.
- teleport.
- preparación de disparo.
- flash de daño.
- orientación.

### Fireball

```js
drawFireball();
```

---

# 7. `input.js`

## Responsabilidad

Gestiona exclusivamente el teclado.

Mantiene:

```js
this.keys;
```

con:

```text
left
right
up
down
jump
attack
```

También mantiene:

```js
previousKeys;
```

para detectar transiciones de estado.

## Métodos principales

### `isPressed(action)`

Devuelve si una acción permanece pulsada.

### `isJustPressed(action)`

Detecta el inicio de una pulsación:

```text
false → true
```

### `update()`

Copia el estado actual a `previousKeys`.

## Mapeo

```text
A / ArrowLeft     → left
D / ArrowRight    → right
W / ArrowUp       → up
S / ArrowDown     → down
X / Space         → jump
Z / J             → attack
```

## Observación arquitectónica

`InputHandler` es una buena frontera de responsabilidad.

El principal problema actual no está en `input.js`, sino en que `game.js` también instala un listener global de teclado para iniciar el juego y despertar el audio.

Esto genera dos sistemas de teclado paralelos:

```text
InputHandler
     +
Game.initEventListeners()
```

Una futura refactorización debería centralizar esta responsabilidad.

---

# 8. `entities.js`

## Responsabilidad

Contiene las entidades jugables y de gameplay.

Actualmente:

```text
Entity
├── Player
├── Skeleton
├── Bat
├── Dracula
└── Fireball
```

---

## 8.1 Entity

Clase base.

Mantiene:

```text
x
y
width
height
vx
vy
facing
isGrounded
isDead
hp
maxHp
hitFlashTimer
```

También contiene:

```js
takeDamage();
update();
getBounds();
```

Es la abstracción común para las entidades.

Fuente: la clase base centraliza posición, velocidad, estado vital, daño y bounds. fileciteturn0file2L6-L43

---

## 8.2 Player

Extiende `Entity`.

Añade:

```text
isAttacking
attackTimer
attackCooldown
invulnerableTimer
```

### Responsabilidades

- Leer input.
- Movimiento.
- Orientación.
- Ataque.
- Salto.
- Gravedad.
- Colisión con level.
- Invulnerabilidad.
- Knockback.
- Bounding box del látigo.

La secuencia actual de actualización es conceptualmente:

```text
input
  ↓
attack
  ↓
movement
  ↓
jump
  ↓
gravity
  ↓
level collision
```

### Problema potencial

`Player.update()` mezcla:

1. Input.
2. Gameplay.
3. Física.
4. Combat state.
5. Collision integration.

Funciona, pero cuando crezcan las mecánicas será uno de los principales candidatos a dividir.

---

## 8.3 Skeleton

IA extremadamente sencilla:

```text
avanza
   ↓
detecta pared
   ↓
invierte dirección
```

También posee:

- velocidad.
- rango de patrulla indirectamente.
- gravedad.
- colisión de mapa.

La configuración declarada en `CONFIG.STAGES.enemies` incluye además `minX/maxX`, pero `Skeleton.update()` actualmente no utiliza esos valores.

Esto es una señal clara de que existe información de diseño declarada pero no integrada completamente en la lógica actual.

Fuente: el enemigo se mueve por velocidad y gira al detectar tiles sólidos; la definición de stage también declara límites de patrulla. fileciteturn0file2L136-L164 fileciteturn0file1L167-L170

---

## 8.4 Bat

IA sencilla de vuelo:

```text
x -= speed
y = startY + sin(waveAngle) * amplitude
```

En `entities.js` el amplitude está fijado actualmente en `16`, mientras que `CONFIG.STAGES` ya permite declarar distintos valores por instancia.

Esto vuelve a indicar una duplicación entre configuración y comportamiento.

Fuente: `Bat` mantiene `startY`, `waveAngle` y actualiza su posición mediante una onda sinusoidal. fileciteturn0file2L167-L187

---

## 8.5 Dracula

Es el boss.

Mantiene:

```text
teleportTimer
isTeleporting
shootTimer
shouldShoot
```

### Patrón actual

```text
timer
 ↓
teleport
 ↓
espera
 ↓
shootTimer
 ↓
shouldShoot
 ↓
game.js crea Fireball
```

Dracula no crea directamente la bola de fuego. La entidad genera una señal:

```js
shouldShoot = true;
```

y `game.js` interpreta esa señal.

Esto es funcional y relativamente simple, pero podría convertirse más adelante en un sistema de eventos de gameplay.

Fuente: Dracula administra el temporizador de teletransporte y prepara un disparo mediante `shouldShoot`. fileciteturn0file2L190-L229

---

## 8.6 Fireball

Es una entidad proyectil.

Recibe:

```text
x
y
targetX
targetY
```

Calcula:

```js
angle = atan2(...)
```

y deriva:

```text
vx
vy
```

Después se mueve linealmente.

Fuente: `Fireball` calcula una trayectoria inicial apuntando al objetivo y actualiza posición usando `vx/vy`. fileciteturn0file2L232-L245

---

# 9. `game.js`

## Responsabilidad actual

Es el corazón del juego.

Aquí se encuentran actualmente:

```text
SoundEffects
Level
Game
```

Es decir, `game.js` no es solo el game loop.

También contiene:

- audio.
- definición de niveles.
- mapas.
- física de colisión.
- plataformas.
- cámara.
- gestión de entidades.
- combate.
- transiciones.
- HUD.
- pantallas.
- backdrop.
- game loop.

Esto hace que `game.js` sea actualmente el archivo con mayor sobrecarga de responsabilidades.

---

# 10. SoundEffects

Actualmente vive dentro de `game.js`.

Implementa:

```js
SoundEffects;
```

con:

```text
jump()
whip()
hit()
enemyDie()
win()
```

El audio se genera mediante:

```text
AudioContext
Oscillator
GainNode
```

No existen archivos de audio externos.

### Refactorización recomendada

Mover a:

```text
js/audio.js
```

y mantener:

```js
const audio = new SoundEffects();
```

El motor no debería conocer los detalles de Web Audio.

---

# 11. Level

Actualmente también vive dentro de `game.js`.

Esto es una de las mayores oportunidades de refactorización.

## Responsabilidades actuales

`Level` hace todo esto:

- carga el stage.
- crea el mapa.
- detecta puerta.
- almacena plataformas móviles.
- actualiza plataformas.
- devuelve tiles.
- determina tiles sólidos.
- resuelve colisiones horizontales.
- resuelve colisiones verticales.
- resuelve plataformas semisólidas.
- resuelve plataformas móviles.
- dibuja el mapa.

Es decir:

```text
Level
├── Data loading
├── World state
├── Collision
├── Physics integration
├── Platform logic
└── Rendering
```

Son demasiadas responsabilidades para una sola clase.

### Refactorización recomendada

Separar:

```text
level.js
collision.js
platforms.js
```

o al menos:

```text
Level
CollisionSystem
```

manteniendo temporalmente las plataformas dentro de `Level`.

---

# 12. Game

La clase `Game` es el coordinador global.

Mantiene:

```text
canvas
ctx
input
sfx
gameState
currentStage
score
level
player
enemies
boss
fireballs
camera
frameCount
```

## Estados

```text
START
PLAYING
GAME_OVER
VICTORY
```

Actualmente no existe un enum o constante central para estos estados.

### Mejora propuesta

```js
const GAME_STATE = {
  START: "START",
  PLAYING: "PLAYING",
  GAME_OVER: "GAME_OVER",
  VICTORY: "VICTORY",
};
```

---

# 13. `Game.update()`

Es una de las funciones más importantes y más cargadas del proyecto.

Hace:

```text
1. frameCount
2. comprobar gameState
3. actualizar level
4. actualizar player
5. actualizar cámara
6. sonidos de salto
7. sonido de ataque
8. comprobar muerte
9. puerta / transición
10. enemigos
11. daño del látigo
12. daño por contacto
13. eliminar muertos
14. boss
15. teleport
16. fireball spawning
17. daño al boss
18. daño al player
19. victoria por boss
20. fireballs
21. colisiones
22. eliminar fireballs
23. input.update()
```

Esta función ya debería considerarse un candidato directo a refactorización.

---

# 14. Arquitectura de combate actual

## Ataque

El player activa:

```js
isAttacking = true;
```

durante:

```js
CONFIG.PLAYER.ATTACK_DURATION;
```

El daño se calcula mediante:

```js
player.getWhipBounds();
```

y posteriormente:

```js
checkAABB();
```

contra:

```text
enemy bounds
boss bounds
fireball bounds
```

---

# 15. Sistema de colisiones

El sistema actual utiliza AABB para entidades:

```js
checkAABB(rect1, rect2);
```

y colisión tile-based para el escenario.

## Colisión horizontal

Se verifica:

```text
izquierda
derecha
```

contra tiles sólidos.

## Colisión vertical

Se verifica:

```text
suelo
techo
```

Además:

```text
tile 2 = plataforma semisólida
```

La condición permite atravesarla desde abajo y aterrizar sobre ella durante la caída.

## Plataformas móviles

Las plataformas móviles se consideran dentro de la resolución vertical.

Cuando una entidad aterriza:

```js
entity.x += p.speed * p.dir;
```

Esto hace que la plataforma arrastre al jugador.

---

# 16. Cámara

La cámara es exclusivamente horizontal.

Se calcula:

```text
worldWidth
maxX
desiredX
```

y luego se aplica interpolación:

```js
camera.x += (camera.targetX - camera.x) * 0.12;
```

Esto genera un seguimiento suave.

El render aplica:

```js
ctx.translate(-Math.round(camera.x), 0);
```

La utilización de `Math.round()` es correcta para preservar una presentación pixel-art relativamente estable.

---

# 17. Rendering pipeline

El render actual es:

```text
draw()
│
├── background
│
├── START
├── GAME_OVER
├── VICTORY
│
└── PLAYING
      │
      ├── backdrop
      │
      ├── camera transform
      │
      ├── level
      ├── enemies
      ├── boss
      ├── fireballs
      ├── player
      │
      └── restore()
             │
             └── HUD
```

Esto está bastante bien separado conceptualmente.

---

# 18. HUD

El HUD muestra:

```text
HP
STAGE
SCORE
```

y, durante el boss:

```text
DRACULA
Boss HP
```

El HUD utiliza bloques rectangulares de estilo pixel-art.

Funciones relacionadas:

```text
drawHUD()
drawHealthBlocks()
drawPanel()
drawScreenFrame()
drawTextShadow()
```

La capa de UI visual se dibuja completamente dentro del Canvas.

---

# 19. Pantallas de estado

## START

Muestra:

```text
VAMPIRE
HUNT

PRESS X / SPACE

ARROWS/WASD MOVE  Z WHIP
```

## GAME OVER

Muestra:

```text
GAME OVER

PRESS X TO RETRY
```

## VICTORY

Muestra:

```text
CASTLE CONQUERED

FINAL SCORE XXXXX

PRESS X TO PLAY AGAIN
```

---

# 20. `styles.css`

## Responsabilidad

`styles.css` no controla gameplay.

Se encarga de convertir el canvas en una experiencia visual de “arcade cabinet”.

Incluye:

- background general.
- carcasa.
- borde.
- título.
- CRT overlay.
- responsive.
- controles.
- pixel rendering.
- sombras.
- colores globales.

Variables importantes:

```css
--screen-width
--screen-height
--display-width
--cabinet
--frame-dark
--frame-mid
--gold
--blood
--bone
```

---

# 21. Arquitectura actual: diagrama de dependencias

```text
                    ┌──────────────┐
                    │  index.html  │
                    └──────┬───────┘
                           │
             ┌─────────────┼─────────────┐
             ▼             ▼             ▼
        config.js      sprites.js     input.js
             │             │             │
             └──────┬──────┴──────┬──────┘
                    ▼             │
                entities.js ◄─────┘
                    │
                    ▼
                 game.js
                    │
        ┌───────────┼────────────┐
        ▼           ▼            ▼
      Level      Game       SoundEffects
        │           │
        │     ┌─────┼─────┬─────────┐
        │     ▼     ▼     ▼         ▼
        │  Player Enemies Boss   Fireballs
        │
        └──────────► Canvas ◄────────────
```

El problema principal es que las dependencias son demasiado centrales en `game.js`.

---

# 22. PROBLEMAS ARQUITECTÓNICOS DETECTADOS

## P0 — Duplicación de datos de stages

### Situación

`config.js` posee:

```js
CONFIG.STAGES;
```

con:

- mapas.
- enemigos.
- plataformas.
- spawn.
- boss.

Pero `game.js` vuelve a construir stages usando `rawMap` y posiciones hardcodeadas.

### Consecuencia

Hay dos fuentes de verdad.

```text
CONFIG.STAGES
      +
game.js loadStage()
```

Esto puede producir comportamientos distintos según qué parte del código se modifique.

### Refactor

`game.js` debería consumir exclusivamente:

```js
CONFIG.STAGES[stageId];
```

y `Level` debería recibir:

```js
new Level(CONFIG.STAGES[stageId]);
```

---

# 23. P0 — Inconsistencia entre configuración y runtime

`CONFIG.STAGES[2].boss` declara:

```js
hp: 150;
maxHp: 150;
```

mientras que `CONFIG.BOSS.MAX_HP` define:

```js
MAX_HP: 24;
```

Además, `Dracula` se construye utilizando:

```js
CONFIG.BOSS.MAX_HP;
```

por lo que la configuración del boss dentro del stage actualmente no representa el valor real utilizado por la entidad.

### Decisión recomendada

Elegir una sola fuente de verdad.

Preferiblemente:

```js
stage.boss;
```

para estadísticas específicas de ese encuentro.

---

# 24. P0 — `Level` ignora la configuración existente

La clase `Level` en `game.js` recrea mapas manualmente.

Esto significa que modificar:

```js
CONFIG.STAGES[0].map;
```

no necesariamente modifica el nivel jugado.

Debe corregirse antes de agregar nuevas funcionalidades.

---

# 25. P1 — Plataformas móviles incompletamente modeladas

`CONFIG.STAGES[1].movingPlatforms` contiene distintos tipos de información.

Una plataforma utiliza:

```text
startX
endX
```

La segunda usa:

```text
startY
endY
```

Sin embargo, la implementación actual de `Level.update()` usa solamente:

```text
minX
maxX
```

y movimiento horizontal.

Esto significa que el modelo de datos ya contempla movimiento vertical, pero la implementación actual no lo representa correctamente.

### Refactor recomendado

Normalizar:

```js
{
    axis: "x",
    min: 120,
    max: 200,
    speed: 0.8
}
```

o:

```js
{
    axis: "y",
    min: 60,
    max: 110,
    speed: 0.7
}
```

---

# 26. P1 — Datos de enemigos no totalmente utilizados

Ejemplos:

```js
minX;
maxX;
amplitude;
```

existen en la configuración de stages.

Sin embargo:

- `Skeleton` no consume `minX/maxX`.
- `Bat` fija `amplitude = 16`.
- El constructor de `Bat` no recibe la amplitud configurada.
- `game.js` crea enemigos manualmente en lugar de interpretar los datos.

### Resultado

El sistema de configuración parece más avanzado que el motor real.

---

# 27. P1 — `game.js` tiene demasiadas responsabilidades

Actualmente contiene:

```text
SoundEffects
Level
Game
```

y dentro de `Game`:

```text
state management
stage loading
combat
collisions
camera
render
HUD
audio triggers
game over
victory
```

### Target

Una arquitectura más sana sería:

```text
game.js
    └── orchestration only

level.js
    └── world / level data

collision.js
    └── collision resolution

audio.js
    └── sound system

renderer.js
    └── scene rendering

hud.js
    └── HUD

entities.js
    └── entities
```

No es necesario implementar toda esta separación de golpe.

---

# 28. P1 — Estado del juego debería centralizarse

Actualmente existen strings sueltos:

```text
START
PLAYING
GAME_OVER
VICTORY
```

Crear:

```js
const GAME_STATES = Object.freeze({
  START: "START",
  PLAYING: "PLAYING",
  GAME_OVER: "GAME_OVER",
  VICTORY: "VICTORY",
});
```

---

# 29. P1 — Input duplicado

Existe:

```text
InputHandler listeners
```

y también:

```text
Game.initEventListeners()
```

Ambos reaccionan a `keydown`.

Una arquitectura más limpia sería:

```text
InputHandler
    ↓
Game consulta estado
    ↓
Game decide START / RETRY
```

o introducir una acción específica:

```js
input.isJustPressed("start");
```

---

# 30. P1 — Update dependiente de frames

La física utiliza directamente valores por frame:

```js
GRAVITY;
SPEED;
ATTACK_DURATION;
TELEPORT_INTERVAL;
```

Esto funciona mientras `requestAnimationFrame` tenga una cadencia estable cercana a 60 FPS.

Sin embargo, una implementación robusta debería evolucionar hacia:

```text
deltaTime
```

o un fixed timestep:

```text
accumulator
fixedUpdate()
render()
```

Esto será importante antes de introducir:

- física más compleja.
- efectos de partículas.
- dash.
- enemigos rápidos.
- timings precisos.
- animaciones más complejas.

---

# 31. P1 — Falta de separación entre gameplay y render

`Game.draw()` decide qué tipo de entidad dibujar mediante:

```js
if (e instanceof Skeleton)
if (e instanceof Bat)
```

Esto crea acoplamiento entre el motor y las clases concretas.

Una alternativa:

```js
entity.draw(ctx);
```

o:

```js
renderer.drawEntity(ctx, entity);
```

De esta forma `Game` no necesita saber qué subclase tiene delante.

---

# 32. P2 — Colisiones dentro de Level

Actualmente `Level` conoce detalles internos de cualquier entidad:

```text
entity.x
entity.y
entity.vx
entity.vy
entity.width
entity.height
entity.isGrounded
```

Esto hace que `Level` sea simultáneamente:

```text
world
physics solver
entity movement integrator
```

Conviene aislar esta lógica eventualmente.

---

# 33. P2 — Fireball conoce muy poco de su lifecycle

La Fireball simplemente se mueve.

`Game` decide:

- cuándo crearla.
- cuándo destruirla.
- cuándo impacta.
- cuándo sale de pantalla.
- cuándo es destruida por el látigo.

Esto es válido en un prototipo, pero para un sistema mayor convendría introducir:

```text
ProjectileSystem
```

o lifecycle estándar:

```js
entity.isDead;
```

---

# 34. P2 — Magic numbers

Hay numerosos valores directos dentro de `game.js` y `sprites.js`.

Ejemplos conceptuales:

```text
0.12 camera smoothing
40 boss teleport positions
15 hit flash
24 / 18 / 12 offsets visuales
```

Los valores estrictamente de gameplay deberían migrarse gradualmente a `CONFIG`.

Los valores puramente visuales pueden permanecer en `sprites.js`.

---

# 35. Contradicción importante de dimensiones

`CONFIG` declara:

```js
heightInTiles: 10;
```

pero:

```js
CANVAS_HEIGHT = 144;
TILE_SIZE = 16;
```

lo que produce:

```text
144 / 16 = 9 tiles
```

Además, los mapas definidos en `game.js` utilizan 9 filas.

Por tanto, actualmente hay tres conceptos diferentes:

```text
CONFIG.heightInTiles = 10
Canvas = 9 tiles visibles
game.js rawMap = 9 filas
```

Debe elegirse una única regla.

Recomendación:

```text
Canvas lógico: 256 × 144
Mapa: 16 × 9 tiles visibles
```

y permitir que el mundo horizontal sea mayor que el viewport.

---

# 36. Puerta de salida

El sistema de puerta se basa en:

```js
level.doorPos;
```

y después en `game.js` se comprueba la proximidad entre player y puerta.

La idea funciona, pero la condición actual debería convertirse en un collider explícito:

```text
ExitTrigger
```

Esto permitiría posteriormente:

- portales.
- checkpoints.
- triggers.
- cutscenes.
- áreas especiales.

---

# 37. Qué archivo tocar para cada tipo de cambio

## Cambiar colores

Principalmente:

```text
config.js
```

y:

```text
styles.css
```

según si el color es Canvas o UI exterior.

---

## Cambiar sprites

```text
sprites.js
```

---

## Cambiar controles

```text
input.js
```

y eventualmente:

```text
index.html
```

si cambia el texto mostrado al usuario.

---

## Cambiar velocidad del jugador

```text
config.js
```

---

## Cambiar salto

```text
config.js
```

---

## Cambiar HP

```text
config.js
```

---

## Cambiar daño

El parámetro base:

```text
config.js
```

La aplicación del daño:

```text
game.js
```

y:

```text
entities.js
```

---

## Cambiar IA Skeleton

```text
entities.js
```

---

## Cambiar IA Bat

```text
entities.js
```

---

## Cambiar IA Dracula

```text
entities.js
```

pero el spawn de fireballs actualmente ocurre en:

```text
game.js
```

---

## Cambiar mapa

### Actualmente

`game.js`

### Arquitectónicamente correcto

`config.js`

---

## Cambiar plataformas

### Actualmente

Hay lógica duplicada entre:

```text
config.js
game.js
```

### Objetivo

```text
config.js → datos
level.js  → comportamiento
```

---

## Cambiar colisiones

Actualmente:

```text
game.js → Level.checkEntityCollisions()
```

Objetivo futuro:

```text
collision.js
```

---

## Cambiar cámara

```text
game.js
```

Futuro:

```text
camera.js
```

---

## Cambiar HUD

```text
game.js
```

Futuro:

```text
hud.js
```

---

## Cambiar sonidos

Actualmente:

```text
game.js
```

Objetivo:

```text
audio.js
```

---

## Cambiar pantalla de inicio / game over / victory

Actualmente:

```text
game.js
```

Objetivo futuro:

```text
screens.js
```

---

# 38. Orden recomendado de refactorización

No conviene refactorizar todo simultáneamente.

## Fase 1 — Eliminar duplicación de stages

Primero:

```text
CONFIG.STAGES
```

debe convertirse en la única fuente de verdad.

`game.js` no debe contener mapas manuales.

Objetivo:

```js
loadStage(stageId) {
    const stageConfig = CONFIG.STAGES[stageId];
    this.level = new Level(stageConfig);
}
```

---

## Fase 2 — Hacer que Level consuma configuración

Cambiar:

```js
new Level(stageId);
```

por:

```js
new Level(stageConfig);
```

y eliminar `rawMap`.

---

## Fase 3 — Normalizar entidades configurables

Cada enemy config debe poder convertirse directamente en una entidad:

```js
createEnemy(config);
```

Por ejemplo:

```js
switch (config.type) {
  case "skeleton":
    return new Skeleton(config);
  case "bat":
    return new Bat(config);
}
```

---

## Fase 4 — Separar audio

Crear:

```text
js/audio.js
```

y mover:

```text
SoundEffects
```

fuera de `game.js`.

---

## Fase 5 — Separar Level

Crear:

```text
js/level.js
```

y mover:

```text
Level
```

fuera de `game.js`.

---

## Fase 6 — Separar colisiones

Crear:

```text
js/collision.js
```

para aislar:

```text
AABB
Tile collision
Platform collision
```

---

## Fase 7 — Separar renderer de escena

Actualmente:

```text
SpriteRenderer = sprites
Game.draw = orchestration
```

Esta separación es razonable.

No es prioritario moverla todavía.

---

## Fase 8 — Separar HUD

Mover:

```text
drawHUD()
drawHealthBlocks()
drawPanel()
drawScreenFrame()
drawTextShadow()
```

a:

```text
js/hud.js
```

---

# 39. Arquitectura objetivo recomendada

Después de una refactorización gradual:

```text
Vampire Hunt/
│
├── index.html
│
├── css/
│   └── styles.css
│
└── js/
    ├── config.js
    ├── input.js
    ├── audio.js
    ├── sprites.js
    ├── collision.js
    ├── level.js
    ├── entities.js
    ├── hud.js
    ├── game.js
    └── main.js
```

## Responsabilidades

```text
config.js
└── datos y constantes

input.js
└── input

audio.js
└── sonido

sprites.js
└── render procedural

collision.js
└── colisiones

level.js
└── mundo / mapa / plataformas

entities.js
└── player / enemies / boss / projectiles

hud.js
└── HUD y pantallas

game.js
└── orquestación

main.js
└── bootstrap
```

No es obligatorio llegar inmediatamente a esta estructura. La refactorización debe mantenerse incremental.

---

# 40. Regla fundamental para futuras funcionalidades

Antes de agregar una nueva feature hay que identificar cuál de estas categorías representa:

```text
CONFIG
INPUT
ENTITY
WORLD
COLLISION
AUDIO
RENDER
UI
GAME STATE
```

y colocar la lógica en el sistema correspondiente.

### Ejemplo

Agregar un segundo arma:

```text
config.js
    → estadísticas

input.js
    → acción

entities.js
    → comportamiento del arma

collision.js
    → hit detection si es necesario

sprites.js
    → render

game.js
    → coordinación
```

No se recomienda meter toda la funcionalidad dentro de `game.js`.

---

# 41. Convenciones actuales

## Estética

El proyecto utiliza:

```text
pixel art procedural
256 × 144 lógico
16 px tile size
escalado CSS
CRT overlay
paleta gothic
```

## Código

Actualmente:

```text
JavaScript vanilla
clases ES6
scope global
sin módulos
```

No debe introducirse un bundler solo por refactorizar.

---

# 42. Checklist antes de cambiar código

Antes de modificar una feature:

```text
[ ] ¿Dónde vive actualmente?
[ ] ¿Hay datos duplicados?
[ ] ¿CONFIG ya contiene esa información?
[ ] ¿Game tiene demasiada responsabilidad?
[ ] ¿La entidad debería conocer esta lógica?
[ ] ¿La lógica pertenece al renderer?
[ ] ¿La lógica es de colisión?
[ ] ¿Afecta solamente a UI?
[ ] ¿Existe un magic number que debería ir a CONFIG?
[ ] ¿Se rompe alguna dependencia del orden de scripts?
```

---

# 43. Riesgos principales actuales

### Alto

- Dos fuentes de verdad para los stages.
- Datos de boss incompatibles.
- Datos de plataformas que no coinciden con la implementación.
- `game.js` demasiado grande y acoplado.

### Medio

- Física basada en frames.
- Input duplicado.
- Datos de enemigos configurados pero no utilizados completamente.
- Level responsable también de resolver física.

### Bajo

- Magic numbers.
- HUD dentro de `Game`.
- Audio dentro de `Game`.
- Draw de entidades basado en `instanceof`.

---

# 44. Resumen ejecutivo

La base actual de `Vampire Hunt` está bien organizada para un prototipo avanzado y ya tiene una separación inicial clara:

```text
config
sprites
input
entities
game
```

El problema principal no es que falte estructura, sino que algunas responsabilidades fueron creciendo dentro de `game.js` y, simultáneamente, `config.js` evolucionó hasta convertirse en un segundo sistema de definición de niveles.

La refactorización más importante no debería empezar moviendo clases por estética. Debe empezar eliminando las **fuentes de verdad duplicadas**.

### Prioridad absoluta

```text
1. CONFIG.STAGES como única fuente de verdad.
2. Level consume StageConfig.
3. Enemigos se instancian desde configuración.
4. Plataformas se instancian desde configuración.
5. Boss utiliza una única configuración.
6. Separar audio.
7. Separar Level.
8. Separar collision.
9. Reducir Game a orquestador.
```

Después de esas modificaciones será mucho más seguro añadir:

- nuevos niveles.
- nuevos enemigos.
- nuevas armas.
- sub-jefes.
- pickups.
- checkpoints.
- corazones / vidas.
- secretos.
- puertas.
- trampas.
- partículas.
- nuevas armas.
- animaciones.
- sistemas de combo.
- menús.
- guardado.
- dificultad.

---

# 45. Fuente de verdad actual por sistema

| Sistema          | Fuente actual           | Fuente objetivo   |
| ---------------- | ----------------------- | ----------------- |
| Resolución       | `config.js`             | `config.js`       |
| Física           | `config.js`             | `config.js`       |
| Player stats     | `config.js`             | `config.js`       |
| Stage data       | `config.js` + `game.js` | `config.js`       |
| Enemy spawn      | `game.js` + `config.js` | `config.js`       |
| Platform data    | `config.js` + `game.js` | `config.js`       |
| Enemy behavior   | `entities.js`           | `entities.js`     |
| Collision        | `game.js / Level`       | `collision.js`    |
| Audio            | `game.js`               | `audio.js`        |
| Sprite rendering | `sprites.js`            | `sprites.js`      |
| HUD              | `game.js`               | `hud.js`          |
| Game state       | `game.js`               | `game.js / state` |
| Input            | `input.js` + `game.js`  | `input.js`        |
| Bootstrap        | `game.js`               | `main.js`         |

---

# 46. Conclusión

`Vampire Hunt` ya tiene una base funcional sólida: Canvas pixel-perfect, física simple, entidades, combate, stages, boss, audio procedural y una presentación retro coherente.

El siguiente salto de calidad no consiste en añadir más código, sino en convertir la estructura actual en un motor pequeño con una única fuente de verdad y responsabilidades claramente delimitadas.

**La primera refactorización recomendada es eliminar la definición duplicada de stages de `game.js` y hacer que todo el runtime derive de `CONFIG.STAGES`.**

Ese cambio reduce riesgo y, a partir de ahí, permite refactorizar el resto sin tener que rehacer posteriormente el sistema de niveles.
