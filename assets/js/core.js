/**
 * Nuvika University 2.0 · Núcleo de certificación
 * ------------------------------------------------------------------
 * Reglas puras (sin DOM ni red): rutas, requisitos, calificación,
 * Índice Nuvika y emisión de certificados.
 *
 * Lo usan el navegador (modo demostración) y el backend de Apps Script
 * (se copia tal cual como Core.gs). Si cambias una regla aquí, vuelve a
 * copiar este archivo al proyecto de Apps Script.
 */
var NUCore = (function () {
  'use strict';

  var VERSION = '2.0.0';

  /** Valores por defecto. El backend puede sobrescribirlos desde la hoja Config. */
  var DEFAULTS = {
    INTENTOS_MAX: 3,          // intentos por etapa evaluada
    ESPERA_HORAS: 24,         // espera entre intentos fallidos
    GRACIA_SEG: 90,           // margen de envío después del tiempo límite
    MAX_SALIDAS: 3,           // salidas de la pestaña toleradas antes de marcar el intento
    DISTINCION: 90,           // Índice Nuvika para certificado con distinción
    PLAZO_DIAS_TUTOR: 14,     // días para completar la ruta del tutor (semáforo)
    PLAZO_DIAS_VENTAS: 10,    // días para completar la ruta de ventas
    AMARILLO_DIAS: 3,         // el semáforo pasa a amarillo cuando quedan estos días o menos
    ROJO_DIAS: 1,             // y a rojo con este margen o al vencerse
    CONTACTO_CADA_DIAS: 3,    // cada cuántos días el entrenador debe contactar a la persona
    DECIDIR_DIAS: 2,          // días para decidir si se contacta a un postulante nuevo
    CONTACTAR_DIAS: 2         // días para el primer contacto después de decidir contactarlo
  };

  var CURSOS = {
    roblox:    { id: 'roblox',    nombre: 'Vacaciones con Roblox',        herramienta: 'Roblox Studio · Luau', color: '#e11d48' },
    unity:     { id: 'unity',     nombre: 'Parkour 3D en Unity',          herramienta: 'Unity · C#',           color: '#0f172a' },
    minecraft: { id: 'minecraft', nombre: 'Programa Minecraft',           herramienta: 'Minecraft Education',  color: '#16a34a' },
    python:    { id: 'python',    nombre: 'Python: Viaje misterioso',     herramienta: 'Pixel-Py-Lab · Python', color: '#2563eb' }
  };

  /**
   * Tipos de etapa:
   *  modulos   → módulos de estudio con micro-quiz (cada uno ≥ minimo)
   *  examen    → preguntas elegidas al azar por el servidor, con tiempo
   *  simulador → conversaciones ramificadas; se califica el camino elegido
   *  entrega   → el candidato envía algo (video, textos) y el staff califica con rúbrica
   *  vivo      → sesión en vivo con el staff, que califica con rúbrica
   */
  var RUTAS = {
    tutor: {
      id: 'tutor',
      nombre: 'Tutor certificado Nuvika',
      corto: 'Tutores',
      promesa: 'Certifica que la persona sabe enseñar a niños de 8 a 15 años, domina su curso y protege a cada estudiante.',
      etapas: [
        { id: 'formacion', tipo: 'modulos',   nombre: 'Formación esencial',         peso: 10, minimo: 80,
          desc: 'Siete módulos cortos: ADN pedagógico, clase en 4 fases, manejo de grupo, bienestar y protección, herramientas, docencia en línea y tu curso.' },
        { id: 'criterio',  tipo: 'examen',    nombre: 'Juicio situacional',         peso: 10, minimo: 75, preguntas: 15, minutos: 25, banco: 'sjt_tutor',
          desc: 'Situaciones reales de clase. Eliges la mejor decisión. Las preguntas marcadas como línea roja (protección infantil) no admiten error.' },
        { id: 'tecnico',   tipo: 'examen',    nombre: 'Examen técnico del curso',   peso: 15, minimo: 80, preguntas: 20, minutos: 30, banco: 'curso',
          desc: 'Preguntas al azar sobre el curso que vas a dictar: herramienta, guiones, errores frecuentes y manejo de la clase.' },
        { id: 'practica',  tipo: 'entrega',   nombre: 'Proyecto práctico del curso', peso: 20, minimo: 80, rubrica: 'practica', porCurso: true, minimoPorCurso: { roblox: 70 },
          desc: 'Construyes en la herramienta de tu curso el proyecto oficial del examen y lo explicas en video. Lo califica un entrenador con la rúbrica de tu curso.' },
        { id: 'simulador', tipo: 'simulador', nombre: 'Simulador de clase',         peso: 10, minimo: 75, sims: ['sofia', 'mateo', 'lucas'],
          desc: 'Tres estudiantes, tres retos: Sofía se frustra, Mateo se adelanta y Lucas se desconecta. Cada decisión cuenta.' },
        { id: 'video',     tipo: 'entrega',   nombre: 'Video demo de 15 a 20 min',  peso: 15, minimo: 80, rubrica: 'video',
          desc: 'Grabas una clase simulada con cámara y pantalla compartida. El comité la califica con la rúbrica oficial de 100 puntos.' },
        { id: 'pretest',   tipo: 'vivo',      nombre: 'Clase en vivo con entrenador', peso: 20, minimo: 80, rubrica: 'pretest',
          desc: 'Dictas 15 minutos a un entrenador que actúa como estudiante. Es la prueba final antes del certificado.' }
      ]
    },
    ventas: {
      id: 'ventas',
      nombre: 'Asesor comercial certificado Nuvika',
      corto: 'Ventas',
      promesa: 'Certifica que la persona conoce cada curso, conversa como orientador educativo, maneja objeciones con verdad y cuida a las familias.',
      etapas: [
        { id: 'formacion', tipo: 'modulos',   nombre: 'Formación comercial',        peso: 10, minimo: 80,
          desc: 'Seis módulos: cómo trabajamos, qué vendemos, la conversación en 6 pasos, objeciones VACI, lo que nunca decimos y cuidado de las familias.' },
        { id: 'producto',  tipo: 'examen',    nombre: 'Examen de producto',         peso: 20, minimo: 80, preguntas: 20, minutos: 25, banco: 'producto',
          desc: 'Cursos, requisitos, formatos y respuestas correctas a las familias. Preguntas al azar.' },
        { id: 'criterio',  tipo: 'examen',    nombre: 'Juicio situacional',         peso: 15, minimo: 75, preguntas: 10, minutos: 20, banco: 'sjt_ventas',
          desc: 'Situaciones reales con familias y colegios. Las de línea roja (verdad, datos de menores, riesgo) no admiten error.' },
        { id: 'simulador', tipo: 'simulador', nombre: 'Simulador de objeciones',    peso: 15, minimo: 75, sims: ['padre_seguridad', 'madre_precio', 'padre_pensar'],
          desc: 'Tres familias por WhatsApp. Validar, aclarar, conectar e invitar, sin inventar nada.' },
        { id: 'mensajes',  tipo: 'entrega',   nombre: 'Mensajes escritos',          peso: 15, minimo: 80, rubrica: 'mensajes',
          desc: 'Respondes por escrito a tres mensajes reales de familias. Coordinación los califica.' },
        { id: 'roleplay',  tipo: 'vivo',      nombre: 'Roleplay en vivo',           peso: 25, minimo: 80, rubrica: 'roleplay',
          desc: 'Una llamada simulada de 10 minutos con coordinación, que actúa como madre o padre.' }
      ]
    }
  };

  /** Rúbricas que califica el staff. Cada criterio tiene un máximo; el total suma 100. */
  var RUBRICAS = {
    practica_roblox: {
      nombre: 'Rúbrica del proyecto práctico · Roblox Studio',
      criterios: [
        { id: 'obby',      nombre: 'Zona de obstáculos, forma no rectangular, lava y terreno', max: 12, ayuda: 'Parte 2 · D1: Spawn, meta con letrero, 6 plataformas saltables, Union o cuña, lava y Terrain.' },
        { id: 'ambiente',  nombre: 'Ambiente, iluminación e interfaz (HUD en Scale)', max: 10, ayuda: 'Parte 2 · D2 y D3: ClockTime, efecto de ambiente, luz en la meta, HUD con UICorner.' },
        { id: 'orden',     nombre: 'Organización del proyecto', max: 3, ayuda: 'Parte 2 · D4: Models y Folders con nombre, nada llamado «Part», todo anclado.' },
        { id: 'lava',      nombre: 'Lava y monedas con marcador', max: 14, ayuda: 'Parte 3 · P1 y P2: Touched con Humanoid, leaderstats, debounce, monedas que giran y HUD al instante.' },
        { id: 'servidor',  nombre: 'Puerta con tween, botón cliente-servidor y depuración', max: 17, ayuda: 'Parte 3 · P3 a P5: ProximityPrompt, RemoteEvent validado en el servidor, 4 errores corregidos.' },
        { id: 'proyecto',  nombre: 'Proyecto integrador publicado', max: 22, ayuda: 'Parte 4: requisitos técnicos completos, código propio y experiencia publicada con .rbxl.' },
        { id: 'videoexp',  nombre: 'Video explicativo y cierre docente', max: 22, ayuda: 'Parte 4: 6 a 10 min, las 5 secciones, código legible y cómo lo dividiría en clases. Sin proyecto o sin video no se aprueba.' }
      ]
    },
    practica_minecraft: {
      nombre: 'Rúbrica del proyecto práctico · Minecraft Education (BEG)',
      criterios: [
        { id: 'agent',     nombre: 'Torre con Agent: manejo, secuencia, movimientos y colocación', max: 30, ayuda: 'Sección B: torre de 1 nivel con techo, base definida, madera y bloques de cristal, ejecución correcta.' },
        { id: 'errores',   nombre: 'Identificación y corrección de errores en la torre', max: 8, ayuda: 'Sección B: muestra un error sencillo y cómo lo corrigió.' },
        { id: 'casa',      nombre: 'Casa Nuvika: dimensiones y características', max: 25, ayuda: 'Sección C: base 20 × 12, altura 5, ventanas de vidrio alineadas, tablones de roble, techo plano con borde, 4 lados unidos.' },
        { id: 'codigo',    nombre: 'Organización del código o bloques del Agent', max: 15, ayuda: 'Sección C: secuencia clara, bucles y posición final controlada.' },
        { id: 'video',     nombre: 'Video de sustentación y respuestas', max: 22, ayuda: 'Sección C: presentación, código, ejecución, recorrido final y las 6 preguntas respondidas en voz.' }
      ]
    },
    practica_unity: {
      nombre: 'Rúbrica del proyecto práctico · Parkour 3D en Unity',
      criterios: [
        { id: 'nivel',     nombre: 'Nivel de parkour jugable con Inicio, plataformas y meta', max: 20, ayuda: 'Colliders correctos, nada se cae al dar Play.' },
        { id: 'lava',      nombre: 'Lava con Tag y respawn funcionando', max: 15, ayuda: 'RespawnJugador con CompareTag; explica la diferencia entre collider e Is Trigger.' },
        { id: 'monedas',   nombre: 'Monedas, marcador y sonido', max: 20, ayuda: 'Moneda, ContadorPuntos y EfectosSonido del curso.' },
        { id: 'portal',    nombre: 'Portal a la zona del Nivel 2 y build', max: 15, ayuda: 'PortalMeta y compilación que abre.' },
        { id: 'video',     nombre: 'Video explicativo y preguntas abiertas A1 a A3', max: 30, ayuda: 'Explica como a un estudiante de 8 a 14 años y responde las tres preguntas abiertas del examen.' }
      ]
    },
    practica_python: {
      nombre: 'Rúbrica del proyecto práctico · Python «Viaje misterioso»',
      criterios: [
        { id: 'fallas',    nombre: 'Fallas reparadas en la beta del juego de Lila', max: 30, ayuda: 'Al menos 5 fallas de distintas sesiones, una línea por reto, con el juego funcionando.' },
        { id: 'metodo',    nombre: 'Aplica los 4 pasos: observar, encontrar, modificar, probar', max: 20, ayuda: 'Se ve en el video en cada falla.' },
        { id: 'creativo',  nombre: 'Personalización: skin, nivel o melodía propia en Pixel-Py-Lab', max: 15, ayuda: '' },
        { id: 'explica',   nombre: 'Explica variables, condiciones, listas y bucles para 12 años', max: 20, ayuda: 'Ejemplos del juego, sin tecnicismos innecesarios.' },
        { id: 'cierre',    nombre: 'Guardado del proyecto y cierre docente', max: 15, ayuda: 'Muestra cómo guarda y cómo dividiría lo hecho en las 6 sesiones.' }
      ]
    },
    video: {
      nombre: 'Rúbrica del video demo',
      criterios: [
        { id: 'presencia',   nombre: 'Presencia y comunicación', max: 25, ayuda: 'Cámara activa, luz, dicción clara, entusiasmo y lenguaje adaptado a niños.' },
        { id: 'tecnico',     nombre: 'Dominio técnico y herramientas', max: 25, ayuda: 'Fluidez al compartir pantalla, dominio de la plataforma del alumno, audio limpio.' },
        { id: 'estructura',  nombre: 'Estructura de la clase', max: 25, ayuda: 'Apertura con objetivo, paso fluido a la práctica, 15 a 20 min, cierre con resumen y reto.' },
        { id: 'pedagogia',   nombre: 'Interacción y pedagogía', max: 25, ayuda: 'Pausas y preguntas simuladas, refuerzo positivo, preguntas guía, paciencia. También cuentan tus tres respuestas abiertas.' }
      ]
    },
    pretest: {
      nombre: 'Rúbrica de la clase en vivo (pre-test)',
      criterios: [
        { id: 'pantalla',   nombre: 'El estudiante siempre comparte la pantalla', max: 15, ayuda: 'El tutor pide y mantiene la pantalla del estudiante, no la suya.' },
        { id: 'socratico',  nombre: 'Método socrático y preguntas guía', max: 15, ayuda: 'Pregunta en vez de dar la respuesta.' },
        { id: 'energia',    nombre: 'Energía, tono amigable y refuerzo positivo', max: 10, ayuda: '' },
        { id: 'gamifica',   nombre: 'Gamificación y metáforas cotidianas', max: 10, ayuda: '' },
        { id: 'dominio',    nombre: 'Dominio fluido de la herramienta', max: 15, ayuda: '' },
        { id: 'tiempo',     nombre: 'Estructura de tiempo de 15 minutos', max: 15, ayuda: '' },
        { id: 'minimo',     nombre: 'Resolución del ejercicio mínimo viable', max: 10, ayuda: '' },
        { id: 'camara',     nombre: 'Cámara encendida y fondo profesional', max: 10, ayuda: '' }
      ]
    },
    mensajes: {
      nombre: 'Rúbrica de mensajes escritos',
      criterios: [
        { id: 'empatia',   nombre: 'Valida la preocupación sin corregir al padre', max: 25, ayuda: '' },
        { id: 'verdad',    nombre: 'Veracidad: no inventa precios, políticas ni promesas', max: 30, ayuda: 'Si inventa algo que no está escrito, este criterio es 0.' },
        { id: 'claridad',  nombre: 'Claridad y brevedad para WhatsApp', max: 20, ayuda: '' },
        { id: 'paso',      nombre: 'Termina con un siguiente paso concreto', max: 25, ayuda: 'Tus dos respuestas abiertas también cuentan aquí y en veracidad.' }
      ]
    },
    roleplay: {
      nombre: 'Rúbrica del roleplay en vivo',
      criterios: [
        { id: 'descubrir', nombre: 'Descubre antes de presentar (escucha y pregunta)', max: 20, ayuda: '' },
        { id: 'producto',  nombre: 'Presenta el curso correcto con la frase central', max: 15, ayuda: '' },
        { id: 'vaci',      nombre: 'Maneja objeciones con VACI', max: 20, ayuda: '' },
        { id: 'verdad',    nombre: 'Veracidad y lo que nunca decimos', max: 20, ayuda: 'Una promesa falsa o una urgencia inventada deja este criterio en 0.' },
        { id: 'cierre',    nombre: 'Cierra con horario o seguimiento con fecha', max: 15, ayuda: '' },
        { id: 'tono',      nombre: 'Tono de orientador educativo', max: 10, ayuda: '' }
      ]
    }
  };

  // ------------------------------------------------------------------ utilidades

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function ruta(id) { return RUTAS[id] || null; }

  function etapa(rutaId, etapaId) {
    var r = ruta(rutaId); if (!r) return null;
    for (var i = 0; i < r.etapas.length; i++) if (r.etapas[i].id === etapaId) return r.etapas[i];
    return null;
  }

  function cfg(over) {
    var c = clone(DEFAULTS);
    if (over) for (var k in over) if (Object.prototype.hasOwnProperty.call(over, k) && over[k] !== '' && over[k] != null) c[k] = isNaN(Number(over[k])) ? over[k] : Number(over[k]);
    return c;
  }

  /** Generador pseudoaleatorio con semilla (mulberry32), para barajar de forma reproducible. */
  function rng(seed) {
    var a = 0;
    var s = String(seed || Date.now());
    for (var i = 0; i < s.length; i++) a = (a * 31 + s.charCodeAt(i)) | 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffle(arr, rand) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  function token(len) {
    var chars = 'abcdefghijkmnpqrstuvwxyz23456789', out = '', n = len || 24, buf = null;
    // Fuente segura cuando existe (navegador / Node). En Apps Script, Code.gs reemplaza NUCore.token.
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) { buf = new Uint8Array(n); crypto.getRandomValues(buf); }
    for (var i = 0; i < n; i++) out += chars.charAt(buf ? buf[i] % 32 : Math.floor(Math.random() * chars.length));
    return out;
  }

  // ------------------------------------------------------------------ estado del candidato

  /** Estado inicial de una persona en su ruta. */
  function estadoInicial(rutaId) {
    var r = ruta(rutaId); var e = { etapas: {}, modulos: {}, sims: {} };
    r.etapas.forEach(function (et) { e.etapas[et.id] = { estado: 'pendiente', puntaje: null, intentos: 0, ultimo: null }; });
    return e;
  }

  /**
   * Situación de cada etapa: 'aprobada', 'disponible', 'en_revision', 'bloqueada' (falta la anterior),
   * 'espera' (debe esperar antes de reintentar) o 'agotada' (sin intentos).
   * Las etapas son secuenciales y no compensatorias: hay que aprobar cada una.
   */
  /** Rúbrica y mínimo de una etapa para una persona (algunas etapas cambian según el curso). */
  function rubricaDe(persona, et) { return et.porCurso && persona && persona.curso ? et.rubrica + '_' + persona.curso : et.rubrica; }
  function minimoDe(persona, et) { return et.minimoPorCurso && persona && et.minimoPorCurso[persona.curso] != null ? et.minimoPorCurso[persona.curso] : et.minimo; }

  function situacion(persona, ahora, conf) {
    var c = cfg(conf); var r = ruta(persona.ruta); var est = persona.estado;
    var out = []; var abierta = true;
    r.etapas.forEach(function (et) {
      var s = est.etapas[et.id] || { estado: 'pendiente', intentos: 0 };
      var item = { id: et.id, nombre: et.nombre, tipo: et.tipo, peso: et.peso, minimo: minimoDe(persona, et), rubrica: et.rubrica ? rubricaDe(persona, et) : null, puntaje: s.puntaje, intentos: s.intentos || 0, situacion: '' };
      if (s.estado === 'aprobada') item.situacion = 'aprobada';
      else if (!abierta) item.situacion = 'bloqueada';
      else if (s.estado === 'en_revision') item.situacion = 'en_revision';
      else if (et.tipo !== 'modulos' && s.estado === 'reprobada' && s.intentos >= c.INTENTOS_MAX) item.situacion = 'agotada';
      else if (s.estado === 'reprobada' && s.ultimo && et.tipo === 'examen' && (ahora - s.ultimo) < c.ESPERA_HORAS * 3600e3) {
        item.situacion = 'espera'; item.disponibleEn = s.ultimo + c.ESPERA_HORAS * 3600e3;
      } else item.situacion = 'disponible';
      if (item.situacion !== 'aprobada') abierta = false;
      out.push(item);
    });
    return out;
  }

  function puedeIniciar(persona, etapaId, ahora, conf) {
    var sit = situacion(persona, ahora, conf);
    for (var i = 0; i < sit.length; i++) if (sit[i].id === etapaId) {
      if (sit[i].situacion === 'disponible') return { ok: true };
      var msg = {
        aprobada: 'Ya aprobaste esta etapa.',
        bloqueada: 'Primero debes aprobar la etapa anterior.',
        en_revision: 'Tu entrega está en revisión.',
        agotada: 'Usaste todos los intentos de esta etapa. Escríbele a tu entrenador.',
        espera: 'Podrás volver a intentarlo después del tiempo de espera.'
      }[sit[i].situacion];
      return { ok: false, motivo: msg, situacion: sit[i] };
    }
    return { ok: false, motivo: 'Etapa desconocida.' };
  }

  // ------------------------------------------------------------------ exámenes

  /**
   * Arma un intento: elige n preguntas del banco (cubriendo secciones), baraja opciones
   * y devuelve la versión para el candidato (sin claves) y la clave privada.
   * Las preguntas de línea roja (critica: true) siempre entran si existen, hasta 3.
   * vistas (opcional): ids que la persona ya vio en intentos anteriores; se usan
   * solo cuando no quedan preguntas nuevas, para que cada intento sea distinto.
   */
  function armarIntento(banco, n, semilla, vistas) {
    var rand = rng(semilla);
    var visto = {}; (vistas || []).forEach(function (id) { visto[id] = true; });
    function nuevasPrimero(lista) {
      var a = shuffle(lista, rand);
      return a.filter(function (p) { return !visto[p.id]; }).concat(a.filter(function (p) { return visto[p.id]; }));
    }
    var criticas = nuevasPrimero(banco.filter(function (p) { return p.critica; })).slice(0, 3);
    var resto = banco.filter(function (p) { return criticas.indexOf(p) < 0; });
    var elegidas = criticas.slice(), total = Math.min(n, banco.length);
    // reparto por sección para que el examen cubra todo el temario:
    // primero una ronda con preguntas nuevas, luego (si faltan) con las ya vistas
    [resto.filter(function (p) { return !visto[p.id]; }), resto.filter(function (p) { return visto[p.id]; })].forEach(function (grupo) {
      var porSec = {};
      shuffle(grupo, rand).forEach(function (p) { (porSec[p.s || '_'] = porSec[p.s || '_'] || []).push(p); });
      var secs = shuffle(Object.keys(porSec), rand);
      while (elegidas.length < total) {
        var avanzo = false;
        for (var i = 0; i < secs.length && elegidas.length < total; i++) {
          var q = porSec[secs[i]].shift(); if (q) { elegidas.push(q); avanzo = true; }
        }
        if (!avanzo) break;
      }
    });
    elegidas = shuffle(elegidas, rand);
    var publicas = [], clave = [];
    elegidas.forEach(function (p, idx) {
      var orden = shuffle(p.o.map(function (_, k) { return k; }), rand);
      publicas.push({ n: idx + 1, id: p.id, q: p.q, code: p.code || null, o: orden.map(function (k) { return p.o[k]; }), critica: !!p.critica });
      clave.push({ id: p.id, c: orden.indexOf(p.c), critica: !!p.critica, e: p.e || '', s: p.s || '' });
    });
    return { preguntas: publicas, clave: clave };
  }

  /**
   * Califica un intento. respuestas: { [id]: índiceElegido }.
   * Reprobación automática si falla una pregunta crítica.
   */
  function calificarExamen(clave, respuestas, minimo) {
    var ok = 0, fallasCriticas = [], detalle = [];
    clave.forEach(function (k) {
      var r = respuestas ? respuestas[k.id] : undefined;
      var bien = r !== undefined && r !== null && Number(r) === k.c;
      if (bien) ok++; else if (k.critica) fallasCriticas.push(k.id);
      detalle.push({ id: k.id, bien: bien, elegida: r === undefined ? null : r, correcta: k.c, e: k.e, critica: k.critica });
    });
    var puntaje = clave.length ? Math.round(ok * 100 / clave.length) : 0;
    var aprobada = puntaje >= minimo && fallasCriticas.length === 0;
    return { puntaje: puntaje, correctas: ok, total: clave.length, aprobada: aprobada, fallasCriticas: fallasCriticas, detalle: detalle };
  }

  // ------------------------------------------------------------------ simuladores

  /**
   * Un simulador es un grafo de nodos. Cada opción suma puntos (0 a 10) a una o más competencias
   * y lleva a otro nodo. El servidor recorre el camino enviado y recalcula: el navegador
   * no puede inventarse el puntaje.
   */
  function calificarSimulador(sim, camino) {
    var nodo = sim.inicio, puntos = 0, max = 0, comp = {}, pasos = [], critico = false;
    for (var i = 0; i < camino.length; i++) {
      var n = sim.nodos[nodo]; if (!n || !n.opciones) break;
      var op = n.opciones[camino[i]]; if (!op) return { valido: false };
      var mejor = Math.max.apply(null, n.opciones.map(function (o) { return o.p; }));
      puntos += op.p; max += mejor;
      if (op.critico) critico = true;
      (op.c || []).forEach(function (k) { comp[k] = comp[k] || { p: 0, m: 0 }; comp[k].p += op.p; });
      (op.c || []).forEach(function (k) { comp[k].m += mejor; });
      pasos.push({ nodo: nodo, opcion: camino[i], p: op.p, mejor: mejor, fb: op.fb || '' });
      nodo = op.ir;
    }
    var fin = sim.nodos[nodo];
    var completo = !!(fin && fin.fin);
    var puntaje = max ? Math.round(puntos * 100 / max) : 0;
    if (critico) puntaje = Math.min(puntaje, 40);
    return { valido: completo, puntaje: puntaje, pasos: pasos, competencias: comp, critico: critico, final: fin ? fin.texto : '' };
  }

  // ------------------------------------------------------------------ módulos

  /** Califica el micro-quiz de un módulo. modulo.quiz = [{q,o,c}] */
  function calificarModulo(modulo, respuestas) {
    var ok = 0;
    modulo.quiz.forEach(function (p, i) { if (respuestas && Number(respuestas[i]) === p.c) ok++; });
    return { puntaje: Math.round(ok * 100 / modulo.quiz.length), correctas: ok, total: modulo.quiz.length };
  }

  /** Cuando todos los módulos de la ruta (y del curso) están aprobados, se cierra la etapa. */
  function modulosRequeridos(contenido, persona) {
    return contenido.modulos.filter(function (m) {
      return m.ruta === persona.ruta && (!m.curso || m.curso === persona.curso);
    }).map(function (m) { return m.id; });
  }

  // ------------------------------------------------------------------ rúbricas

  function calificarRubrica(rubricaId, valores) {
    var rub = RUBRICAS[rubricaId]; var total = 0, faltan = [];
    rub.criterios.forEach(function (cr) {
      var v = Number(valores && valores[cr.id]);
      if (isNaN(v) || valores[cr.id] === '' || valores[cr.id] == null) faltan.push(cr.nombre);
      else total += Math.max(0, Math.min(cr.max, v));
    });
    return { puntaje: Math.round(total), faltan: faltan };
  }

  // ------------------------------------------------------------------ resultado global

  /** Índice Nuvika: promedio ponderado de las etapas aprobadas (0 a 100). */
  function indice(persona) {
    var r = ruta(persona.ruta), suma = 0, peso = 0;
    r.etapas.forEach(function (et) {
      var s = persona.estado.etapas[et.id];
      if (s && s.puntaje != null) { suma += s.puntaje * et.peso; peso += et.peso; }
    });
    return peso ? Math.round(suma / peso) : 0;
  }

  function progreso(persona) {
    var r = ruta(persona.ruta), ok = 0;
    r.etapas.forEach(function (et) { if (persona.estado.etapas[et.id] && persona.estado.etapas[et.id].estado === 'aprobada') ok++; });
    return { aprobadas: ok, total: r.etapas.length, pct: Math.round(ok * 100 / r.etapas.length) };
  }

  function listoParaCertificar(persona) {
    var p = progreso(persona); return p.aprobadas === p.total;
  }

  function nivelCertificado(idx, conf) {
    return idx >= cfg(conf).DISTINCION ? 'Con distinción' : 'Certificado';
  }

  function idCertificado(rutaId, ahora) {
    var d = new Date(ahora || Date.now());
    var y = d.getFullYear();
    var pref = rutaId === 'ventas' ? 'NUV-V' : 'NUV-T';
    return pref + '-' + y + '-' + token(6).toUpperCase();
  }

  /**
   * Aplica el resultado de una etapa al estado de la persona (muta y devuelve el objeto de la etapa).
   */
  function registrarResultado(persona, etapaId, puntaje, aprobada, ahora, contarIntento) {
    var s = persona.estado.etapas[etapaId] || (persona.estado.etapas[etapaId] = { estado: 'pendiente', intentos: 0 });
    if (contarIntento !== false) s.intentos = (s.intentos || 0) + 1;
    s.ultimo = ahora;
    if (aprobada) { s.estado = 'aprobada'; s.puntaje = puntaje; }
    else { s.estado = 'reprobada'; s.mejor = Math.max(s.mejor || 0, puntaje); s.puntajeUltimo = puntaje; }
    return s;
  }

  var DIA = 86400000;
  /**
   * Semáforo de plazos de una persona.
   * verde: va a tiempo · amarillo: quedan pocos días · rojo: casi vencido o vencido · azul: certificado.
   * También calcula cuándo toca el próximo contacto del entrenador.
   */
  function semaforo(persona, t, conf) {
    var c = cfg(conf), sg = persona.seguimiento || {};
    var plazo = persona.ruta === 'ventas' ? c.PLAZO_DIAS_VENTAS : c.PLAZO_DIAS_TUTOR;
    var inicio = persona.creado || t;
    var limite = sg.limite || (inicio + plazo * DIA);
    var contactos = sg.contactos || [];
    var ultimo = contactos.length ? contactos[contactos.length - 1].fecha : null;
    var proximo = sg.proximoContacto || ((ultimo || inicio) + c.CONTACTO_CADA_DIAS * DIA);
    var restanteMs = limite - t, dias = Math.ceil(restanteMs / DIA);
    var color, texto;
    if (persona.certId) { color = 'azul'; texto = 'Certificado'; }
    else if (restanteMs < 0) { color = 'rojo'; texto = 'Vencido hace ' + Math.max(1, Math.floor(-restanteMs / DIA)) + ' d'; }
    else if (restanteMs <= c.ROJO_DIAS * DIA) { color = 'rojo'; texto = restanteMs < DIA ? 'Vence hoy' : 'Queda 1 día'; }
    else if (dias <= c.AMARILLO_DIAS) { color = 'amarillo'; texto = 'Quedan ' + dias + ' días'; }
    else { color = 'verde'; texto = 'Quedan ' + dias + ' días'; }
    var total = Math.max(DIA, limite - inicio);
    return {
      color: color, texto: texto, limite: limite, dias: dias, vencido: restanteMs < 0 && !persona.certId,
      usado: Math.max(0, Math.min(100, Math.round((t - inicio) * 100 / total))),
      proximoContacto: persona.certId ? null : proximo, contactoVencido: !persona.certId && proximo <= t,
      ultimoContacto: ultimo, contactos: contactos.length
    };
  }

  /** Lee «2026-12-18 10:30», «2026-12-18» o un número como fecha en milisegundos. */
  function fechaMs(v) {
    if (typeof v === 'number') return v;
    if (v instanceof Date) return v.getTime();
    var m = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/.exec(String(v || ''));
    return m ? new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)).getTime() : 0;
  }

  var FASES_PREVIAS = ['1 · Postulado', '1a · Por contactar', '1b · En entrevista'];
  /**
   * Actividades pendientes y semáforo de un postulante antes de entrar a la plataforma.
   * proc: JSON de la columna «Proceso» de la hoja Seguimiento.
   * Actividades: decidir si se contacta (automática), primer contacto, entrevista y su
   * resultado, volver a contactar y las que agregue el equipo, cada una con su fecha límite.
   */
  function semaforoPostulante(proc, fase, fechaPostulacion, t, conf) {
    var c = cfg(conf), pr = proc || {}, f = String(fase || '1 · Postulado');
    if (FASES_PREVIAS.indexOf(f) < 0) return null;
    var pend = [];
    if (f === '1 · Postulado' && !pr.decision) {
      var ini = fechaMs(fechaPostulacion) || pr.creado || 0;
      if (ini) pend.push({ id: 'decidir', nombre: 'Decidir si se contacta', limite: ini + c.DECIDIR_DIAS * DIA, auto: true });
    }
    (pr.tareas || []).forEach(function (x) { if (!x.hecha) pend.push({ id: x.id, nombre: x.nombre, limite: x.limite, tipo: x.tipo || '' }); });
    if (pr.proximoContacto && !pend.some(function (x) { return x.tipo === 'contacto'; })) pend.push({ id: 'proximo', nombre: 'Volver a contactar', limite: pr.proximoContacto, auto: true });
    pend.sort(function (a, b) { return a.limite - b.limite; });
    pend.forEach(function (x) {
      x.vencida = x.limite < t;
      if (x.tipo === 'entrevista' && x.vencida) x.nombre = 'Registrar el resultado de la entrevista';
    });
    var sig = pend[0];
    if (!sig) return { color: 'gris', texto: 'Sin actividades pendientes', actividad: '', limite: null, pendientes: [], vencidas: 0 };
    var resta = sig.limite - t, color, texto;
    if (resta < 0) { color = 'rojo'; texto = 'Vencida hace ' + (resta > -DIA ? Math.max(1, Math.floor(-resta / 3600000)) + ' h' : Math.floor(-resta / DIA) + ' d'); }
    else if (resta < DIA) { color = 'rojo'; texto = 'Vence en ' + Math.max(1, Math.ceil(resta / 3600000)) + ' h'; }
    else if (resta <= 2 * DIA) { color = 'amarillo'; texto = 'Vence en ' + Math.ceil(resta / DIA) + ' días'; }
    else { color = 'verde'; texto = 'Vence en ' + Math.ceil(resta / DIA) + ' días'; }
    return { color: color, texto: texto, actividad: sig.nombre, limite: sig.limite, pendientes: pend, vencidas: pend.filter(function (x) { return x.vencida; }).length };
  }

  return {
    VERSION: VERSION, semaforo: semaforo, semaforoPostulante: semaforoPostulante, fechaMs: fechaMs, FASES_PREVIAS: FASES_PREVIAS, DIA: DIA, DEFAULTS: DEFAULTS, CURSOS: CURSOS, RUTAS: RUTAS, RUBRICAS: RUBRICAS,
    ruta: ruta, etapa: etapa, cfg: cfg, rubricaDe: rubricaDe, minimoDe: minimoDe, rng: rng, shuffle: shuffle, token: token, clone: clone,
    estadoInicial: estadoInicial, situacion: situacion, puedeIniciar: puedeIniciar,
    armarIntento: armarIntento, calificarExamen: calificarExamen,
    calificarSimulador: calificarSimulador, calificarModulo: calificarModulo, modulosRequeridos: modulosRequeridos,
    calificarRubrica: calificarRubrica, indice: indice, progreso: progreso,
    listoParaCertificar: listoParaCertificar, nivelCertificado: nivelCertificado, idCertificado: idCertificado,
    registrarResultado: registrarResultado
  };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = NUCore;
