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

  return { MASCOTAS: MASCOTAS, ORDEN: ORDEN, guiaDe: guiaDe, pose: pose, avatar: avatar, porCurso: function (c) { return MASCOTAS[POR_CURSO[c]] || null; } };
})();
