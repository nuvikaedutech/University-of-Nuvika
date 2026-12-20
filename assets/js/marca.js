/* Nuvika University · Identidad de marca: mascotas y videos de apoyo.
 * Las mascotas oficiales de Nuvika acompañan a cada curso:
 *   Cuny (camaleón, Unity) · Mielita (abeja, Roblox) · Xochithl (ajolote, Minecraft) · Lila (gata, Python).
 * Los videos son públicos de YouTube y se cargan solo al pulsar (sin cookies hasta entonces).
 * Las preguntas de los videos son de autoevaluación: no cuentan para la nota del módulo. */
var NUMarca = (function () {
  'use strict';
  var R = 'assets/img/mascotas/';
  var MASCOTAS = {
    cuny: { id: 'cuny', nombre: 'Cuny', especie: 'camaleón', curso: 'unity', cursoNombre: 'Unity', color: '#6d28d9', color2: '#22d3ee',
      poses: [R + 'cuny.png', R + 'cuny-senala.png', R + 'cuny-guino.png'],
      frase: 'Cambio de color con cada nivel que superas.', dato: 'Cuny vive en el cubo de Unity y le encanta la física: si algo cae, él ya sabe que tiene Rigidbody.' },
    mielita: { id: 'mielita', nombre: 'Mielita', especie: 'abeja', curso: 'roblox', cursoNombre: 'Roblox', color: '#f59e0b', color2: '#fde047',
      poses: [R + 'mielita.png', R + 'mielita-estrella.png'],
      frase: '¡Bzzz! Cada pieza en su lugar, y anclada.', dato: 'Mielita protagoniza la Misión de Polinización de Roblox: flores, colmenas y piezas con Anchored.' },
    xochithl: { id: 'xochithl', nombre: 'Xochithl', especie: 'ajolote', curso: 'minecraft', cursoNombre: 'Minecraft', color: '#c026d3', color2: '#f0abfc',
      poses: [R + 'xochithl.png', R + 'xochithl-lee.png'],
      frase: 'Si pasa esto, entonces pasa aquello: así piensa la redstone.', dato: 'Xochithl construye con redstone y le enseña al Agente a construir con código.' },
    lila: { id: 'lila', nombre: 'Lila', especie: 'gata', curso: 'python', cursoNombre: 'Python', color: '#2563eb', color2: '#facc15',
      poses: [R + 'lila.png'],
      frase: 'Una línea de código y ya empezó la aventura.', dato: 'Lila es la protagonista del Viaje misterioso: cada misión es un programa en Python.' }
  };
  var ORDEN = ['cuny', 'mielita', 'xochithl', 'lila'];
  var POR_CURSO = { unity: 'cuny', roblox: 'mielita', minecraft: 'xochithl', python: 'lila' };

  /** Guía de la persona: la mascota de su curso. En ventas, el equipo se turna por etapa. */
  function guiaDe(persona, etapaIdx) {
    if (persona && POR_CURSO[persona.curso]) return MASCOTAS[POR_CURSO[persona.curso]];
    return MASCOTAS[ORDEN[Math.max(0, etapaIdx || 0) % ORDEN.length]];
  }
  function pose(m, n) { return m.poses[Math.abs(n || 0) % m.poses.length]; }
  function avatar(m, opts) {
    opts = opts || {};
    return '<span class="mav' + (opts.cls ? ' ' + opts.cls : '') + '" style="--mc:' + m.color + ';--mc2:' + m.color2 + '" title="' + m.nombre + ' · ' + m.especie + ' de ' + m.cursoNombre + '"><img src="' + pose(m, opts.pose) + '" alt="' + m.nombre + '" loading="lazy"></span>';
  }

  // ------------------------------------------------------------ videos de apoyo por módulo
  var VIDEOS = {
    t1: { id: '3dciD9FO9mc', titulo: 'Let\'s teach kids to code', canal: 'Mitch Resnick · charla TEDx en inglés', minutos: 17,
      observa: 'Resnick, creador de Scratch en el MIT, explica la diferencia entre <b>usar</b> la tecnología y <b>crear</b> con ella, y por qué programar sirve para aprender a pensar, no solo para ser programador.',
      preguntas: [
        { q: 'Según Resnick, ¿qué les falta a muchos chicos que usan tecnología todo el día?', o: ['Más horas de pantalla', 'Pasar de solo usarla a crear con ella', 'Aprender a escribir más rápido en el teclado', 'Memorizar comandos'], c: 1, e: 'Saben «leer» la tecnología, pero pocos saben «escribirla». Ese salto es justo el ADN Nuvika: de jugadores a creadores.' },
        { q: '¿Cuál es la idea de «programar para aprender»?', o: ['Que todos deben ser programadores profesionales', 'Que al programar se aprende a pensar, diseñar y resolver problemas', 'Que el código reemplaza al tutor', 'Que solo importa el resultado final'], c: 1, e: 'Programar es una forma de aprender otras cosas: lógica, creatividad, colaboración.' }
      ] },
    v1: { ref: 't1' },
    t6r: { id: 'OXjtmhC3b_k', titulo: 'ROBLOX Studio · Building for beginners', canal: 'YouTube · tutorial en inglés', minutos: 12,
      observa: 'Fíjate en las herramientas <b>Move</b>, <b>Scale</b> y <b>Rotate</b>, en cómo se agrupan las piezas y en la propiedad <b>Anchored</b>: sin ella, la pieza cae al dar Play. En la Misión de Polinización usamos esto desde la clase 1.',
      preguntas: [
        { q: 'Un niño construye una roca flotante y al dar Play se cae. ¿Qué propiedad le falta?', o: ['Transparency', 'Anchored', 'CanCollide', 'Material'], c: 1, e: 'Anchored fija la pieza: la gravedad ya no la mueve. Es la pregunta de repaso de la clase 2 de Mielita.' },
        { q: '¿Qué hace un tutor Nuvika mientras el niño construye en Studio?', o: ['Construye por él para avanzar rápido', 'Le pregunta qué herramienta usaría y lo deja probar con Play', 'Le pide que copie el video', 'Le quita el mouse si se equivoca'], c: 1, e: 'El niño tiene el mouse; el tutor guía con preguntas.' }
      ] },
    t6u: { id: 'WTGcs10Sj34', titulo: 'Physics Objects (Rigidbodies)', canal: 'Unity · tutorial oficial en inglés', minutos: 4,
      observa: 'Mira qué cambia cuando un objeto tiene el componente <b>Rigidbody</b>: la gravedad y las fuerzas lo mueven. También verás <b>Is Kinematic</b>, que deja el movimiento en manos del código o la animación. El parkour de Cuny depende de esto.',
      preguntas: [
        { q: '¿Qué componente hace que un objeto caiga con la gravedad y responda a fuerzas?', o: ['Collider', 'Rigidbody', 'Transform', 'Mesh Renderer'], c: 1, e: 'Sin Rigidbody, el objeto no participa de la física.' },
        { q: 'Una plataforma móvil del parkour debe moverse por código y no caerse. ¿Qué activas?', o: ['Use Gravity', 'Is Kinematic', 'Freeze Position en todos los ejes', 'Quitar el Collider'], c: 1, e: 'Is Kinematic: la física no la mueve, pero los demás objetos sí chocan con ella.' }
      ] },
    t6m: { id: 'CLKl-X8V7ds', titulo: 'Introducing Code Builder for Minecraft Education', canal: 'Minecraft Education · en inglés', minutos: 3,
      observa: 'Observa cómo se abre <b>Code Builder</b> dentro del mundo (tecla <b>C</b>), cómo se programa con bloques y cómo el <b>Agente</b> ejecuta el código. Es lo que Xochithl usa en el Programa Minecraft.',
      preguntas: [
        { q: '¿Con qué tecla se abre Code Builder en Minecraft Education?', o: ['E', 'C', 'T', 'F5'], c: 1, e: 'La tecla C abre Code Builder (MakeCode) dentro del mundo.' },
        { q: '¿Qué es el Agente?', o: ['Otro jugador conectado', 'Un robot que ejecuta en el mundo el código que escribe el estudiante', 'Un mob enemigo', 'El profesor dentro del juego'], c: 1, e: 'El Agente construye, mina y se mueve según el programa.' }
      ] },
    t6p: { id: 'Kp4Mvapo5kc', inicio: 1517, titulo: 'Curso de Python desde cero · Hola mundo y variables', canal: 'MoureDev by Brais Moure · en español', minutos: 70,
      observa: 'Empieza en «Hola Mundo» (25:17) y sigue con «Variables» (48:57). Fíjate en <b>print()</b>, en cómo se asigna una variable con <b>=</b> y en que <b>input()</b> siempre devuelve texto. Lila usa justo esto en la misión 1.',
      preguntas: [
        { q: 'Un niño escribe edad = input("¿Cuántos años tienes?") y luego edad + 1 da error. ¿Por qué?', o: ['input() devuelve texto y hay que convertirlo con int()', 'Las variables no pueden llamarse edad', 'Falta poner print()', 'Python no sabe sumar'], c: 0, e: 'input() devuelve un str. int(edad) + 1 funciona.' },
        { q: '¿Qué hace print("Hola, Lila")?', o: ['Guarda el texto en una variable', 'Muestra el texto en la consola', 'Pide un dato al usuario', 'Imprime en papel'], c: 1, e: 'print() muestra en pantalla lo que le pasas.' }
      ] },
    v4: { id: '_VKZYS8FW6c', titulo: 'Manejo de objeciones en ventas: técnicas y ejemplos', canal: 'YouTube · en español', minutos: 15,
      observa: 'Mientras lo ves, compara cada técnica con nuestro método <b>VACI</b>: <b>V</b>alidar, <b>A</b>clarar, <b>C</b>onectar e <b>I</b>nvitar. Quédate con lo que respeta a la familia y descarta cualquier truco de presión: en Nuvika no lo usamos.',
      preguntas: [
        { q: 'Una mamá dice: «Roblox me da miedo, mi hijo ya pasa mucho tiempo jugando». ¿Cuál es tu primer paso?', o: ['Decirle que está equivocada', 'Validar su preocupación antes de explicar', 'Ofrecer un descuento de inmediato', 'Cambiar de tema'], c: 1, e: 'Primero validamos («Es muy lógico que te preocupe…»), luego aclaramos.' },
        { q: '¿Qué técnica de un video de ventas NO usamos en Nuvika?', o: ['Escuchar y hacer preguntas', 'Conectar la solución con lo que dijo la familia', 'Inventar urgencia falsa («solo quedan 2 cupos» si no es cierto)', 'Invitar a una clase de prueba'], c: 2, e: 'La veracidad es línea roja: nunca inventamos urgencia ni datos.' }
      ] }
  };
  function videoDe(modId) { var v = VIDEOS[modId]; if (v && v.ref) v = VIDEOS[v.ref]; return v || null; }

  return { MASCOTAS: MASCOTAS, ORDEN: ORDEN, guiaDe: guiaDe, pose: pose, avatar: avatar, videoDe: videoDe, porCurso: function (c) { return MASCOTAS[POR_CURSO[c]] || null; } };
})();
