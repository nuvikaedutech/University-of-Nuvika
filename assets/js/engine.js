/**
 * Nuvika University 2.0 · Motor de la plataforma
 * ------------------------------------------------------------------
 * Atiende cada acción de la app (candidato y staff) sobre un "almacén"
 * intercambiable:
 *   - en el navegador (modo demostración) → localStorage
 *   - en Apps Script (producción)         → hojas de cálculo
 *
 * El motor nunca devuelve al navegador la clave de un examen.
 * Se copia tal cual a Apps Script como Engine.gs.
 */
var NUEngine = (function () {
  'use strict';

  function E(msg, code) { var e = new Error(msg); e.code = code || 'error'; return e; }

  /**
   * @param {object} deps
   *   core, content, banco  → NUCore, NUContent, bancos de preguntas
   *   store                 → almacén (ver interfaz abajo)
   *   conf                  → valores de configuración (opcional)
   *   demo                  → true: usa solo preguntas demo
   *   now                   → función que devuelve la hora en ms (para pruebas)
   *   urlBase               → base de los links personales
   *
   * Interfaz del almacén:
   *   personaPorToken(t), persona(id), guardarPersona(p), personas()
   *   guardarIntento(i), intento(id), intentosDe(personaId)
   *   guardarEntrega(e), entregasDe(personaId)
   *   guardarCert(c), cert(id)
   *   bitacora(evento)
   */
  function crear(deps) {
    var C = deps.core, K = deps.content, B = deps.banco, S = deps.store;
    var now = deps.now || function () { return Date.now(); };
    var conf = C.cfg(deps.conf || {});

    // ------------------------------------------------------------ helpers
    function candidato(token) {
      var p = token && S.personaPorToken(String(token));
      if (!p || p.activo === false) throw E('Tu enlace no es válido o fue desactivado. Escríbele a tu entrenador.', 'auth');
      if (p.rol !== 'candidato') throw E('Este enlace es de staff.', 'auth');
      return p;
    }
    function staff(token) {
      var p = token && S.personaPorToken(String(token));
      if (!p || p.activo === false || p.rol !== 'staff') throw E('Enlace de staff no válido.', 'auth');
      return p;
    }
    function link(p) { return (deps.urlBase || '') + (p.rol === 'staff' ? '?e=' : '?t=') + p.token; }

    function bancoDe(persona, et) {
      var nombre = et.banco === 'curso' ? 'curso_' + persona.curso : et.banco;
      var b = B[nombre];
      if (!b) throw E('No hay banco de preguntas para ' + nombre + '.');
      return b.filter(function (q) { return deps.demo ? q.demo : !q.demo; });
    }

    function resumenCert(c) {
      if (!c) return null;
      return { id: c.id, nombre: c.nombre, ruta: c.ruta, rutaNombre: (C.ruta(c.ruta) || {}).nombre, curso: c.curso, cursoNombre: c.curso && C.CURSOS[c.curso] ? C.CURSOS[c.curso].nombre : '', indice: c.indice, nivel: c.nivel, fecha: c.fecha, estado: c.estado, etapas: c.etapas };
    }

    function vista(p) {
      var t = now();
      var r = C.ruta(p.ruta);
      return {
        persona: { id: p.id, nombre: p.nombre, ruta: p.ruta, rutaNombre: r.nombre, curso: p.curso || '', cursoNombre: p.curso && C.CURSOS[p.curso] ? C.CURSOS[p.curso].nombre : '', creado: p.creado },
        etapas: C.situacion(p, t, conf).map(function (s) {
          var et = C.etapa(p.ruta, s.id);
          s.desc = et.desc; s.preguntas = et.preguntas || null; s.minutos = et.minutos || null; s.sims = et.sims || null; s.rubrica = et.rubrica ? C.rubricaDe(p, et) : null;
          var st = p.estado.etapas[s.id] || {};
          s.mejor = st.mejor || null; s.puntajeUltimo = st.puntajeUltimo != null ? st.puntajeUltimo : null; s.comentario = st.comentario || ''; s.debiles = st.debiles || null;
          return s;
        }),
        modulos: modulosVista(p),
        sims: p.estado.sims || {},
        indice: C.indice(p), progreso: C.progreso(p),
        cert: resumenCert(p.certId ? S.cert(p.certId) : null),
        config: { INTENTOS_MAX: conf.INTENTOS_MAX, ESPERA_HORAS: conf.ESPERA_HORAS, MAX_SALIDAS: conf.MAX_SALIDAS },
        plazo: semaforoPublico(p, t),
        entrenador: nombreStaff(p.entrenador),
        examenFinal: examenFinal(p, t),
        recursos: { kitVentas: p.ruta === 'ventas' && /^https:\/\//.test(conf.KIT_VENTAS_URL || '') ? conf.KIT_VENTAS_URL : '', kitInterno: p.ruta === 'ventas' && !!(deps.kit && deps.kit.pagina), guiaSlack: /^https:\/\//.test(conf.SLACK_GUIA_URL || '') ? conf.SLACK_GUIA_URL : '' }
      };
    }

    // ------------------------------------------------------------ seguimiento, semáforo y agenda
    function staffs() { return S.personas().filter(function (x) { return x.rol === 'staff' && x.activo !== false; }); }
    function nombreStaff(id) { if (!id) return ''; var s = S.persona(id); return s ? s.nombre : ''; }
    function semaforoPublico(p, t) { var s = C.semaforo(p, t, conf); return { color: s.color, texto: s.texto, limite: s.limite, usado: s.usado, vencido: s.vencido }; }
    function etapaVivo(p) { return C.ruta(p.ruta).etapas.filter(function (e) { return e.tipo === 'vivo'; })[0]; }
    function slotLibre(sl, p, t) { return !sl.reservadoPor && sl.inicio > t + 3600000 && (!sl.ruta || sl.ruta === 'todas' || sl.ruta === p.ruta); }
    /** Examen final: si ya puede reservar, los horarios libres; si reservó, su cita. */
    function examenFinal(p, t) {
      var et = etapaVivo(p); if (!et) return null;
      var sit = C.situacion(p, t, conf).filter(function (x) { return x.id === et.id; })[0];
      var r = { etapa: et.id, nombre: et.nombre, situacion: sit ? sit.situacion : '', reserva: p.reserva || null, horarios: [] };
      if (r.reserva && r.reserva.inicio + (r.reserva.minutos || 30) * 60000 < t - 86400000) r.reserva = null;
      if (sit && sit.situacion === 'disponible' && !r.reserva) {
        staffs().forEach(function (st) { (st.agenda || []).forEach(function (sl) { if (slotLibre(sl, p, t)) r.horarios.push({ id: sl.id, staff: st.id, evaluador: st.nombre, inicio: sl.inicio, minutos: sl.minutos }); }); });
        r.horarios.sort(function (a, b) { return a.inicio - b.inicio; });
      }
      return r;
    }
    function buscarSlot(staffId, slotId) {
      var st = S.persona(staffId); if (!st || st.rol !== 'staff') throw E('Ese horario ya no existe.');
      var sl = (st.agenda || []).filter(function (x) { return x.id === slotId; })[0]; if (!sl) throw E('Ese horario ya no existe.');
      return { st: st, sl: sl };
    }
    function liberarReserva(p) {
      if (!p.reserva) return;
      try { var b = buscarSlot(p.reserva.staff, p.reserva.slot); if (b.sl.reservadoPor === p.id) { b.sl.reservadoPor = ''; b.sl.reservadoNombre = ''; b.sl.reservadoEn = null; b.sl.avisado = false; S.guardarPersona(b.st); } } catch (e) { }
      p.reserva = null;
    }

    function modulosVista(p) {
      var req = C.modulosRequeridos(K, p);
      return req.map(function (id) { var m = K.modulo(id); var s = p.estado.modulos[id] || {}; var vids = m.videos || [], vistos = s.videos || {}; return { id: id, titulo: m.titulo, icono: m.icono, minutos: m.minutos, resumen: m.resumen, critico: !!m.critico, puntaje: s.puntaje != null ? s.puntaje : null, aprobado: !!s.aprobado, intentos: s.intentos || 0, videos: vids.length, videosVistos: vids.filter(function (v) { return vistos[v.id]; }).map(function (v) { return v.id; }) }; });
    }

    function emitirSiCorresponde(p) {
      if (p.certId || !C.listoParaCertificar(p)) return null;
      var idx = C.indice(p);
      var c = {
        id: C.idCertificado(p.ruta, now()), personaId: p.id, nombre: p.nombre, ruta: p.ruta, curso: p.curso || '',
        indice: idx, nivel: C.nivelCertificado(idx, conf), fecha: new Date(now()).toISOString().slice(0, 10), estado: 'vigente',
        etapas: C.ruta(p.ruta).etapas.map(function (et) { return { nombre: et.nombre, puntaje: p.estado.etapas[et.id].puntaje }; })
      };
      S.guardarCert(c); p.certId = c.id;
      S.bitacora({ tipo: 'certificado', persona: p.id, detalle: c.id + ' · ' + c.nivel + ' · ' + idx });
      return c;
    }

    // ------------------------------------------------------------ acciones del candidato
    var A = {};

    A.me = function (q) { var p = candidato(q.token); return vista(p); };

    A.reservarExamen = function (q) {
      var p = candidato(q.token), t = now();
      var ef = examenFinal(p, t);
      if (!ef || ef.situacion !== 'disponible') throw E('Primero aprueba las etapas anteriores.');
      if (ef.reserva) throw E('Ya tienes un horario reservado. Cancélalo para elegir otro.');
      var b = buscarSlot(q.staff, q.slot);
      if (!slotLibre(b.sl, p, t)) throw E('Ese horario ya fue tomado. Elige otro.');
      b.sl.reservadoPor = p.id; b.sl.reservadoNombre = p.nombre; b.sl.reservadoEn = t; b.sl.avisado = false;
      p.reserva = { staff: b.st.id, slot: b.sl.id, inicio: b.sl.inicio, minutos: b.sl.minutos, enlace: b.sl.enlace || '', evaluador: b.st.nombre, nota: b.sl.nota || '' };
      S.guardarPersona(b.st); S.guardarPersona(p);
      S.bitacora({ tipo: 'reserva', persona: p.id, detalle: new Date(b.sl.inicio).toISOString() + ' · ' + b.st.nombre });
      return { vista: vista(p) };
    };

    A.cancelarReserva = function (q) {
      var p = candidato(q.token);
      if (!p.reserva) throw E('No tienes un horario reservado.');
      if (p.reserva.inicio < now()) throw E('Esa sesión ya pasó. Escríbele a tu entrenador.');
      liberarReserva(p); S.guardarPersona(p);
      S.bitacora({ tipo: 'reserva_cancelada', persona: p.id, detalle: 'por el candidato' });
      return { vista: vista(p) };
    };

    A.modulo = function (q) {
      var p = candidato(q.token);
      var req = C.modulosRequeridos(K, p);
      if (req.indexOf(q.modulo) < 0) throw E('Este módulo no es de tu ruta.');
      var et = C.ruta(p.ruta).etapas[0];
      if (p.estado.etapas[et.id].estado === 'aprobada') return { ok: true, ya: true, vista: vista(p) };
      var m = K.modulo(q.modulo);
      var s = p.estado.modulos[q.modulo] || (p.estado.modulos[q.modulo] = { intentos: 0 });
      var faltan = s.aprobado ? [] : (m.videos || []).filter(function (v) { return !(s.videos && s.videos[v.id]); });
      if (faltan.length) throw E('Primero mira ' + (faltan.length === 1 ? 'el video' : 'los ' + faltan.length + ' videos') + ' del módulo y responde sus preguntas.');
      var r = C.calificarModulo(m, q.respuestas || {});
      s.intentos++; s.puntaje = Math.max(s.puntaje || 0, r.puntaje); s.aprobado = s.aprobado || r.puntaje >= et.minimo;
      // ¿Se completó la formación?
      var todos = req.every(function (id) { return p.estado.modulos[id] && p.estado.modulos[id].aprobado; });
      if (todos) {
        var prom = Math.round(req.reduce(function (a, id) { return a + p.estado.modulos[id].puntaje; }, 0) / req.length);
        C.registrarResultado(p, et.id, prom, true, now(), false);
      }
      S.guardarPersona(p);
      S.bitacora({ tipo: 'modulo', persona: p.id, detalle: q.modulo + ' · ' + r.puntaje });
      return { ok: true, puntaje: r.puntaje, aprobado: r.puntaje >= et.minimo, minimo: et.minimo, completo: todos, vista: vista(p) };
    };

    /** Video obligatorio terminado: el servidor revisa las respuestas de cada pausa y lo registra. */
    A.videoVisto = function (q) {
      var p = candidato(q.token);
      if (C.modulosRequeridos(K, p).indexOf(q.modulo) < 0) throw E('Este módulo no es de tu ruta.');
      var m = K.modulo(q.modulo);
      var v = (m.videos || []).filter(function (x) { return x.id === q.video; })[0];
      if (!v) throw E('Ese video no es de este módulo.');
      var resp = q.respuestas || [];
      var ok = v.pausas.every(function (pz, i) { return Number(resp[i]) === pz.c; });
      if (!ok) throw E('Responde correctamente todas las preguntas del video.');
      var s = p.estado.modulos[q.modulo] || (p.estado.modulos[q.modulo] = { intentos: 0 });
      s.videos = s.videos || {};
      if (!s.videos[v.id]) {
        s.videos[v.id] = now();
        S.guardarPersona(p);
        S.bitacora({ tipo: 'video', persona: p.id, detalle: q.modulo + ' · ' + v.id });
      }
      return { ok: true, vista: vista(p) };
    };

    A.iniciarExamen = function (q) {
      var p = candidato(q.token);
      var et = C.etapa(p.ruta, q.etapa);
      if (!et || et.tipo !== 'examen') throw E('Etapa no válida.');
      // ¿Hay un intento abierto y vigente? Se retoma (no se regalan intentos recargando la página).
      var abiertos = S.intentosDe(p.id).filter(function (i) { return i.etapa === et.id && !i.enviado; });
      for (var k = 0; k < abiertos.length; k++) {
        if (now() <= abiertos[k].limite + conf.GRACIA_SEG * 1000) return publicoIntento(abiertos[k], et, true);
        cerrarVencido(p, abiertos[k], et);
      }
      var ok = C.puedeIniciar(p, et.id, now(), conf);
      if (!ok.ok) throw E(ok.motivo, 'bloqueado');
      var banco = bancoDe(p, et);
      var semilla = p.id + ':' + et.id + ':' + now() + ':' + Math.random();
      var vistas = [];
      S.intentosDe(p.id).forEach(function (i) { if (i.etapa === et.id) (i.preguntas || []).forEach(function (x) { vistas.push(x.id); }); });
      var arm = C.armarIntento(banco, et.preguntas, semilla, vistas);
      var it = { id: 'I' + C.token(10), personaId: p.id, etapa: et.id, preguntas: arm.preguntas, clave: arm.clave, inicio: now(), limite: now() + et.minutos * 60000, enviado: false };
      S.guardarIntento(it);
      S.bitacora({ tipo: 'examen_inicio', persona: p.id, detalle: et.id + ' · ' + it.id });
      return publicoIntento(it, et, false);
    };

    function publicoIntento(it, et, retomado) {
      return { intento: it.id, etapa: et.id, nombre: et.nombre, preguntas: it.preguntas, inicio: it.inicio, limite: it.limite, ahora: now(), minimo: et.minimo, retomado: retomado, maxSalidas: conf.MAX_SALIDAS };
    }

    function cerrarVencido(p, it, et) {
      var r = C.calificarExamen(it.clave, it.respuestas || {}, et.minimo);
      it.enviado = true; it.fin = now(); it.puntaje = r.puntaje; it.aprobado = false; it.banderas = (it.banderas || []).concat(['abandonado']);
      S.guardarIntento(it);
      C.registrarResultado(p, et.id, r.puntaje, false, now());
      S.guardarPersona(p);
    }

    A.guardarRespuestas = function (q) {
      var p = candidato(q.token); var it = S.intento(q.intento);
      if (!it || it.personaId !== p.id || it.enviado) return { ok: false };
      it.respuestas = q.respuestas || {}; it.salidas = Math.max(it.salidas || 0, Number(q.salidas) || 0);
      S.guardarIntento(it); return { ok: true };
    };

    A.enviarExamen = function (q) {
      var p = candidato(q.token);
      var it = S.intento(q.intento);
      if (!it || it.personaId !== p.id) throw E('Intento no encontrado.');
      if (it.enviado) throw E('Este intento ya fue enviado.');
      var et = C.etapa(p.ruta, it.etapa);
      var r = C.calificarExamen(it.clave, q.respuestas || {}, et.minimo);
      var banderas = [];
      var t = now();
      if (t > it.limite + conf.GRACIA_SEG * 1000) banderas.push('fuera_de_tiempo');
      var salidas = Math.max(Number(q.salidas) || 0, it.salidas || 0);
      if (salidas > conf.MAX_SALIDAS) banderas.push('salidas:' + salidas);
      var dur = Math.round((t - it.inicio) / 1000);
      if (dur < et.preguntas * 6) banderas.push('demasiado_rapido');
      var aprobada = r.aprobada && banderas.indexOf('fuera_de_tiempo') < 0;
      it.enviado = true; it.fin = t; it.respuestas = q.respuestas || {}; it.salidas = salidas; it.puntaje = r.puntaje; it.aprobado = aprobada; it.banderas = banderas; it.duracion = dur;
      S.guardarIntento(it);
      // Secciones débiles: se informan sin revelar las respuestas correctas.
      var porSec = {};
      r.detalle.forEach(function (d, i) { var s = it.clave[i].s || 'General'; porSec[s] = porSec[s] || { ok: 0, n: 0 }; porSec[s].n++; if (d.bien) porSec[s].ok++; });
      var debiles = Object.keys(porSec).filter(function (s) { return porSec[s].ok / porSec[s].n < 0.75; });
      // Retroalimentación formativa: cada pregunta fallada con su tema, el porqué (si existe)
      // y el módulo a repasar. Nunca se revela cuál era la opción correcta.
      var mapa = (K.repaso && K.repaso[et.banco]) || {};
      var modCurso = null; K.modulos.forEach(function (m) { if (m.curso && m.curso === p.curso && m.ruta === p.ruta) modCurso = m.id; });
      var repaso = [], mods = {};
      r.detalle.forEach(function (d, i) {
        if (d.bien) return;
        var k = it.clave[i], pub = (it.preguntas || [])[i] || {}, s = k.s || 'General';
        var mid = mapa[s] || mapa['*'] || (et.banco === 'curso' ? modCurso : null);
        var mm = mid && K.modulo(mid);
        repaso.push({ q: pub.q || '', code: pub.code || null, s: s, e: k.e || '', critica: !!k.critica, blanco: d.elegida === null, modulo: mm ? mm.id : null });
        if (mm) mods[mm.id] = (mods[mm.id] || 0) + 1;
      });
      var modulosRepaso = Object.keys(mods).sort(function (a, b) { return mods[b] - mods[a]; }).map(function (id) { var mm = K.modulo(id); return { id: id, titulo: mm.titulo, icono: mm.icono, fallas: mods[id] }; });
      var st = C.registrarResultado(p, et.id, r.puntaje, aprobada, t);
      st.debiles = debiles; st.banderas = banderas; st.repaso = modulosRepaso.map(function (m) { return m.id; });
      emitirSiCorresponde(p);
      S.guardarPersona(p);
      S.bitacora({ tipo: 'examen_envio', persona: p.id, detalle: et.id + ' · ' + r.puntaje + (aprobada ? ' · aprobado' : ' · no aprobado') + (banderas.length ? ' · ' + banderas.join(',') : '') });
      return { puntaje: r.puntaje, correctas: r.correctas, total: r.total, aprobada: aprobada, minimo: et.minimo, criticasFalladas: r.fallasCriticas.length, banderas: banderas, porSeccion: porSec, debiles: debiles, repaso: repaso, modulosRepaso: modulosRepaso, vista: vista(p) };
    };

    A.enviarSimulador = function (q) {
      var p = candidato(q.token);
      var et = null; C.ruta(p.ruta).etapas.forEach(function (e) { if (e.tipo === 'simulador') et = e; });
      if (et.sims.indexOf(q.sim) < 0) throw E('Simulador no válido.');
      var ok = C.puedeIniciar(p, et.id, now(), conf);
      if (!ok.ok) throw E(ok.motivo, 'bloqueado');
      var s = p.estado.sims[q.sim] || (p.estado.sims[q.sim] = { intentos: 0, mejor: null });
      if (s.intentos >= conf.INTENTOS_MAX) throw E('Ya usaste los ' + conf.INTENTOS_MAX + ' intentos de este caso.', 'bloqueado');
      var r = C.calificarSimulador(K.sims[q.sim], q.camino || []);
      if (!r.valido) throw E('La conversación no está completa.');
      s.intentos++; s.ultimo = r.puntaje; s.mejor = Math.max(s.mejor || 0, r.puntaje); s.critico = s.critico || r.critico;
      var todos = et.sims.every(function (id) { return p.estado.sims[id] && p.estado.sims[id].mejor != null; });
      var res = { puntaje: r.puntaje, pasos: r.pasos, competencias: r.competencias, critico: r.critico, final: r.final, completo: false };
      if (todos) {
        var prom = Math.round(et.sims.reduce(function (a, id) { return a + p.estado.sims[id].mejor; }, 0) / et.sims.length);
        var agotado = et.sims.every(function (id) { return p.estado.sims[id].intentos >= conf.INTENTOS_MAX; });
        var st = p.estado.etapas[et.id];
        // Cada caso debe quedar en 60 o más: una línea roja (tope 40) obliga a repetir ese caso.
        var cadaUno = et.sims.every(function (id) { return p.estado.sims[id].mejor >= 60; });
        if (prom >= et.minimo && cadaUno) { C.registrarResultado(p, et.id, prom, true, now(), false); st.intentos = et.sims.reduce(function (a, id) { return a + p.estado.sims[id].intentos; }, 0); }
        else { st.mejor = prom; st.puntajeUltimo = prom; if (agotado) { st.estado = 'reprobada'; st.intentos = conf.INTENTOS_MAX; } }
        res.completo = true; res.promedio = prom; res.aprobada = prom >= et.minimo && cadaUno; res.casoBajo = !cadaUno;
      }
      emitirSiCorresponde(p);
      S.guardarPersona(p);
      S.bitacora({ tipo: 'simulador', persona: p.id, detalle: q.sim + ' · ' + r.puntaje + (r.critico ? ' · línea roja' : '') });
      res.vista = vista(p);
      return res;
    };

    A.entregar = function (q) {
      var p = candidato(q.token);
      var et = C.etapa(p.ruta, q.etapa);
      if (!et || et.tipo !== 'entrega') throw E('Etapa no válida.');
      var ok = C.puedeIniciar(p, et.id, now(), conf);
      if (!ok.ok) throw E(ok.motivo, 'bloqueado');
      var datos = q.datos || {};
      var def = K.entregas[C.rubricaDe(p, et)];
      def.campos.forEach(function (c) {
        var v = String(datos[c.id] || '').trim();
        if (!v) throw E('Completa: ' + c.etiqueta);
        if (c.tipo === 'url' && !/^https:\/\/\S+$/.test(v)) throw E('El enlace debe empezar por https://');
        if (c.tipo === 'textarea' && v.length < 40) throw E('Tu respuesta es muy corta: ' + c.etiqueta.split('·')[0]);
        datos[c.id] = v.slice(0, 3000);
      });
      var e = { id: 'E' + C.token(8), personaId: p.id, etapa: et.id, datos: datos, fecha: now(), estado: 'pendiente' };
      S.guardarEntrega(e);
      var se = p.estado.etapas[et.id] || (p.estado.etapas[et.id] = { estado: 'pendiente', intentos: 0 });
      se.estado = 'en_revision'; se.entrega = e.id;
      S.guardarPersona(p);
      S.bitacora({ tipo: 'entrega', persona: p.id, detalle: et.id });
      return { ok: true, vista: vista(p) };
    };

    A.verificar = function (q) {
      var c = q.cert && S.cert(String(q.cert).trim().toUpperCase());
      if (!c) return { valido: false };
      return { valido: c.estado === 'vigente', cert: resumenCert(c) };
    };

    /**
     * Kit de ventas privado (precios y comisiones). Vive solo en el servidor (Kit.gs);
     * lo ven la ruta de ventas y el staff. pagina: inicio | minecraft | roblox (PDF en base64).
     */
    A.kitVentas = function (q) {
      var p = q.token && S.personaPorToken(String(q.token));
      if (!p || p.activo === false) throw E('Tu enlace no es válido o fue desactivado. Escríbele a tu entrenador.', 'auth');
      if (p.rol !== 'staff' && !(p.rol === 'candidato' && p.ruta === 'ventas')) throw E('El kit de ventas es solo para la ruta de ventas.', 'auth');
      var kit = deps.kit;
      var enlace = /^https:\/\//.test(conf.KIT_VENTAS_URL || '') ? conf.KIT_VENTAS_URL : '';
      if (!kit || typeof kit.pagina !== 'function') return { disponible: false, enlace: enlace };
      var pag = String(q.pagina || 'inicio');
      var r = kit.pagina(pag);
      if (!r) throw E('Esa parte del kit no existe.');
      if (!q.pagina || pag === 'inicio') S.bitacora({ tipo: 'kit', persona: p.id, detalle: 'abrió el kit de ventas' });
      return { disponible: true, pagina: pag, tipo: r.tipo, contenido: r.contenido, version: kit.version || '' };
    };

    // ------------------------------------------------------------ acciones del staff
    A.staffResumen = function (q) {
      var yo = staff(q.token);
      var t = now();
      var lista = S.personas().filter(function (p) { return p.rol === 'candidato'; }).map(function (p) {
        var sit = C.situacion(p, t, conf);
        var actual = sit.filter(function (s) { return s.situacion !== 'aprobada'; })[0] || null;
        var banderas = [];
        C.ruta(p.ruta).etapas.forEach(function (et) { var s = p.estado.etapas[et.id]; if (s && s.banderas && s.banderas.length) banderas = banderas.concat(s.banderas); });
        Object.keys(p.estado.sims || {}).forEach(function (k) { if (p.estado.sims[k].critico) banderas.push('línea roja en ' + k); });
        return { id: p.id, nombre: p.nombre, email: p.email || '', ruta: p.ruta, curso: p.curso || '', fuente: p.fuente || '', creado: p.creado, activo: p.activo !== false,
          progreso: C.progreso(p), indice: C.indice(p), actual: actual ? { id: actual.id, nombre: actual.nombre, situacion: actual.situacion } : null,
          certId: p.certId || '', banderas: banderas, link: link(p),
          entrenador: p.entrenador || '', semaforo: C.semaforo(p, t, conf), reserva: p.reserva || null };
      });
      var nombres = {}; var equipo = staffs().map(function (x) { nombres[x.id] = x.nombre; return { id: x.id, nombre: x.nombre }; });
      lista.forEach(function (x) { x.entrenadorNombre = nombres[x.entrenador] || ''; });
      var pendientes = lista.filter(function (x) { return x.actual && (x.actual.situacion === 'en_revision' || (x.actual.situacion === 'disponible' && C.etapa(x.ruta, x.actual.id).tipo === 'vivo')); });
      return { staff: { id: yo.id, nombre: yo.nombre, slack: yo.slack || '' }, equipo: equipo, agenda: agendaDe(yo, t), config: { PLAZO_DIAS_TUTOR: conf.PLAZO_DIAS_TUTOR, PLAZO_DIAS_VENTAS: conf.PLAZO_DIAS_VENTAS, CONTACTO_CADA_DIAS: conf.CONTACTO_CADA_DIAS }, candidatos: lista, pendientes: pendientes.map(function (x) { return x.id; }), rutas: C.RUTAS, rubricas: C.RUBRICAS, cursos: C.CURSOS };
    };

    A.staffPersona = function (q) {
      staff(q.token);
      var p = S.persona(q.id); if (!p) throw E('No existe.');
      var v = vista(p);
      v.persona.email = p.email || ''; v.persona.telefono = p.telefono || ''; v.persona.pais = p.pais || ''; v.persona.fuente = p.fuente || ''; v.persona.notas = p.notas || ''; v.persona.activo = p.activo !== false; v.persona.link = link(p);
      v.intentos = S.intentosDe(p.id).map(function (i) { return { id: i.id, etapa: i.etapa, inicio: i.inicio, fin: i.fin || null, puntaje: i.puntaje != null ? i.puntaje : null, aprobado: !!i.aprobado, banderas: i.banderas || [], duracion: i.duracion || null, salidas: i.salidas || 0, enviado: !!i.enviado }; });
      v.entregas = S.entregasDe(p.id);
      v.estadoEtapas = p.estado.etapas;
      v.seguimiento = { entrenador: p.entrenador || '', contactos: (p.seguimiento && p.seguimiento.contactos) || [], semaforo: C.semaforo(p, now(), conf) };
      v.equipo = staffs().map(function (x) { return { id: x.id, nombre: x.nombre }; });
      return v;
    };

    A.staffCalificar = function (q) {
      var yo = staff(q.token);
      var p = S.persona(q.id); if (!p) throw E('No existe.');
      var et = C.etapa(p.ruta, q.etapa);
      if (!et || (et.tipo !== 'entrega' && et.tipo !== 'vivo')) throw E('Esta etapa no se califica con rúbrica.');
      var sit = C.puedeIniciar(p, et.id, now(), conf);
      var st = p.estado.etapas[et.id] || (p.estado.etapas[et.id] = { estado: 'pendiente', intentos: 0 });
      if (et.tipo === 'entrega' && st.estado !== 'en_revision') throw E('El candidato aún no ha enviado esta entrega.');
      if (!sit.ok && st.estado !== 'en_revision') throw E(sit.motivo);
      var r = C.calificarRubrica(C.rubricaDe(p, et), q.valores || {});
      if (r.faltan.length) throw E('Falta calificar: ' + r.faltan.join(', '));
      var aprobada = r.puntaje >= C.minimoDe(p, et);
      C.registrarResultado(p, et.id, r.puntaje, aprobada, now());
      st.comentario = String(q.comentario || '').slice(0, 2000); st.evaluador = yo.nombre; st.rubrica = q.valores;
      if (st.entrega) { var en = S.entregasDe(p.id).filter(function (e) { return e.id === st.entrega; })[0]; if (en) { en.estado = aprobada ? 'aprobada' : 'no aprobada'; en.puntaje = r.puntaje; en.evaluador = yo.nombre; S.guardarEntrega(en); } }
      var c = emitirSiCorresponde(p);
      S.guardarPersona(p);
      S.bitacora({ tipo: 'rubrica', persona: p.id, detalle: et.id + ' · ' + r.puntaje + ' · ' + yo.nombre });
      return { puntaje: r.puntaje, aprobada: aprobada, cert: resumenCert(c) };
    };

    A.staffInvitar = function (q) {
      var yo = staff(q.token);
      if (!q.nombre || !C.ruta(q.ruta)) throw E('Nombre y ruta son obligatorios.');
      if (q.ruta === 'tutor' && !C.CURSOS[q.curso]) throw E('Elige el curso del tutor.');
      var p = nuevaPersona({ nombre: q.nombre, email: q.email, telefono: q.telefono, pais: q.pais, ruta: q.ruta, curso: q.ruta === 'tutor' ? q.curso : '', fuente: q.fuente || ('Invitado por ' + yo.nombre) });
      return { id: p.id, link: link(p) };
    };

    A.staffAjustar = function (q) {
      var yo = staff(q.token);
      var p = S.persona(q.id); if (!p) throw E('No existe.');
      var acc = q.accion;
      if (acc === 'reiniciar_intentos') {
        var st = p.estado.etapas[q.etapa]; if (!st) throw E('Etapa no válida.');
        st.intentos = 0; if (st.estado === 'reprobada') { st.estado = 'pendiente'; st.ultimo = null; }
        var et = C.etapa(p.ruta, q.etapa); if (et.tipo === 'simulador') et.sims.forEach(function (id) { if (p.estado.sims[id]) p.estado.sims[id].intentos = 0; });
      } else if (acc === 'desactivar') { p.activo = false; liberarReserva(p); }
      else if (acc === 'activar') p.activo = true;
      else if (acc === 'revocar' || acc === 'restituir') {
        var c = p.certId && S.cert(p.certId); if (!c) throw E('No tiene certificado.');
        c.estado = acc === 'revocar' ? 'revocado' : 'vigente'; S.guardarCert(c);
      } else if (acc === 'notas') p.notas = String(q.notas || '').slice(0, 3000);
      else throw E('Acción no válida.');
      S.guardarPersona(p);
      S.bitacora({ tipo: 'ajuste', persona: p.id, detalle: acc + (q.etapa ? ' · ' + q.etapa : '') + ' · ' + yo.nombre });
      return { ok: true };
    };

    function agendaDe(st, t) {
      return (st.agenda || []).filter(function (sl) { return sl.inicio + (sl.minutos || 30) * 60000 > t - 7 * 86400000; })
        .sort(function (a, b) { return a.inicio - b.inicio; })
        .map(function (sl) { return { id: sl.id, inicio: sl.inicio, minutos: sl.minutos, enlace: sl.enlace || '', ruta: sl.ruta || 'todas', nota: sl.nota || '', reservadoPor: sl.reservadoPor || '', reservadoNombre: sl.reservadoNombre || '', pasado: sl.inicio < t }; });
    }

    /** El entrenador registra el avance: asignación, contactos, plazo y próximo contacto. */
    A.staffSeguimiento = function (q) {
      var yo = staff(q.token), t = now();
      var p = S.persona(q.id); if (!p || p.rol !== 'candidato') throw E('No existe.');
      var sg = p.seguimiento || (p.seguimiento = { contactos: [] }); sg.contactos = sg.contactos || [];
      var acc = q.accion, det = '';
      if (acc === 'asignar') {
        if (q.entrenador) { var en = S.persona(q.entrenador); if (!en || en.rol !== 'staff') throw E('Entrenador no válido.'); }
        p.entrenador = q.entrenador || ''; sg.avisos = {}; det = nombreStaff(p.entrenador) || 'sin entrenador';
      } else if (acc === 'contacto') {
        var tipos = ['Llamada', 'WhatsApp', 'Correo', 'Sesión', 'Otro'];
        if (tipos.indexOf(q.tipo) < 0) throw E('Elige el tipo de contacto.');
        var nota = String(q.nota || '').trim().slice(0, 1500); if (!nota) throw E('Escribe qué se habló o acordó.');
        sg.contactos.push({ fecha: t, tipo: q.tipo, nota: nota, por: yo.nombre });
        sg.proximoContacto = Number(q.proximo) > t ? Number(q.proximo) : null;
        det = q.tipo;
      } else if (acc === 'plazo') {
        var lim = Number(q.limite); if (!(lim > 0)) throw E('Elige una fecha límite.');
        sg.limite = lim; sg.avisos = {}; det = new Date(lim).toISOString().slice(0, 10);
      } else if (acc === 'proximo') {
        var px = Number(q.proximo); if (!(px > 0)) throw E('Elige la fecha del próximo contacto.');
        sg.proximoContacto = px; det = new Date(px).toISOString().slice(0, 10);
      } else throw E('Acción no válida.');
      S.guardarPersona(p);
      S.bitacora({ tipo: 'seguimiento', persona: p.id, detalle: acc + ' · ' + det + ' · ' + yo.nombre });
      return { ok: true, semaforo: C.semaforo(p, t, conf) };
    };

    /** El evaluador final publica sus horarios; los candidatos los reservan desde su panel. */
    A.staffAgenda = function (q) {
      var yo = staff(q.token), t = now();
      yo.agenda = yo.agenda || [];
      if (q.accion === 'agregar') {
        var ini = Number(q.inicio), min = Number(q.minutos) || 30, rep = Math.min(12, Math.max(1, Number(q.repetir) || 1));
        if (!(ini > t)) throw E('Elige una fecha y hora futuras.');
        if (min < 10 || min > 180) throw E('La duración debe estar entre 10 y 180 minutos.');
        var enlace = String(q.enlace || '').trim(); if (enlace && !/^https:\/\//.test(enlace)) throw E('El enlace de la reunión debe empezar por https://');
        for (var i = 0; i < rep; i++) {
          var a = ini + i * min * 60000;
          var choca = yo.agenda.some(function (sl) { return a < sl.inicio + sl.minutos * 60000 && sl.inicio < a + min * 60000; });
          if (choca) throw E('Ese horario se cruza con otro que ya publicaste.');
          yo.agenda.push({ id: C.token(8), inicio: a, minutos: min, enlace: enlace, ruta: ['tutor', 'ventas'].indexOf(q.ruta) >= 0 ? q.ruta : 'todas', nota: String(q.nota || '').slice(0, 300), reservadoPor: '' });
        }
        S.bitacora({ tipo: 'agenda', persona: yo.id, detalle: 'agrega ' + rep + ' horario(s)' });
      } else if (q.accion === 'quitar') {
        var sl = yo.agenda.filter(function (x) { return x.id === q.slot; })[0]; if (!sl) throw E('Ese horario ya no existe.');
        if (sl.reservadoPor) { var c = S.persona(sl.reservadoPor); if (c && c.reserva && c.reserva.slot === sl.id) { c.reserva = null; S.guardarPersona(c); } }
        yo.agenda = yo.agenda.filter(function (x) { return x.id !== q.slot; });
        S.bitacora({ tipo: 'agenda', persona: yo.id, detalle: 'quita horario' + (sl.reservadoPor ? ' reservado por ' + sl.reservadoPor : '') });
      } else if (q.accion === 'slack') {
        var sid = String(q.slack || '').trim(); if (sid && !/^[UW][A-Z0-9]{6,}$/.test(sid)) throw E('El ID de Slack empieza por U y tiene letras mayúsculas y números (Perfil → ⋮ → Copiar ID de miembro).');
        yo.slack = sid;
      } else if (q.accion !== 'ver') throw E('Acción no válida.');
      S.guardarPersona(yo);
      return { agenda: agendaDe(yo, t), slack: yo.slack || '' };
    };

    // ------------------------------------------------------------ hoja Seguimiento (postulantes)
    var FASES_MANUALES = ['1 · Postulado', '1a · Por contactar', '1b · En entrevista', 'Descartado'];
    var SLACK_ESTADOS = ['', 'Pendiente', 'Solicitado', 'Listo', 'No aplica'];
    var TIPOS_CONTACTO = ['Llamada', 'WhatsApp', 'Correo', 'Sesión', 'Otro'];
    var COLOR_TXT = { verde: '🟢 Verde', amarillo: '🟡 Amarillo', rojo: '🔴 Rojo', azul: '🔵 Certificado', gris: '⚪ Sin pendientes' };
    function hojaSeg() { if (!S.seguimiento) throw E('La hoja Seguimiento no está conectada en este servidor. Actualiza el código de Apps Script.'); return S.seguimiento(); }
    function filaSeg(clave) { var r = hojaSeg().filter(function (x) { return x.Clave === clave; })[0]; if (!r) throw E('Ese postulante ya no está en la hoja Seguimiento.'); return r; }
    function procDe(r) { try { var o = JSON.parse(r.Proceso || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
    function txt(ms, conHora) {
      if (!ms) return ''; var d = new Date(ms), z = function (n) { return ('0' + n).slice(-2); };
      return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + (conHora ? ' ' + z(d.getHours()) + ':' + z(d.getMinutes()) : '');
    }
    function procVista(pr, r, t) {
      return {
        responsable: pr.responsable || '', decision: pr.decision || null, contactos: (pr.contactos || []).slice(-30), entrevista: pr.entrevista || null,
        tareas: (pr.tareas || []).slice(-40), proximoContacto: pr.proximoContacto || null, descarte: pr.descarte || null,
        semaforo: C.semaforoPostulante(pr, r.Fase || '1 · Postulado', r['Fecha postulación'], t, conf)
      };
    }
    function postulanteVista(r, porId, nombres, t) {
      var p = r['ID plataforma'] ? porId[r['ID plataforma']] : null, pr = procDe(r);
      return {
        clave: r.Clave, nombre: r.Nombre || '', rol: r.Rol || '', email: r.Email || '', telefono: String(r['Teléfono'] || ''), pais: r['País'] || '', ciudad: r.Ciudad || '',
        puntaje: r.Puntaje === '' ? null : r.Puntaje, prioridad: r.Prioridad || '', estadoPostulacion: r['Estado postulación'] || '', fecha: r['Fecha postulación'] || '',
        fase: r.Fase || '1 · Postulado', slack: r.Slack || '', notas: r.Notas || '', origen: /^https:\/\//.test(r.Origen || '') ? r.Origen : '', actualizado: r.Actualizado || '',
        idPlataforma: r['ID plataforma'] || '',
        proceso: p ? null : Object.assign(procVista(pr, r, t), { responsableNombre: nombres[pr.responsable] || '', entrevistadorNombre: pr.entrevista ? nombres[pr.entrevista.entrevistador] || pr.entrevista.entrevistadorNombre || '' : '' }),
        plataforma: p ? { id: p.id, progreso: C.progreso(p), semaforo: C.semaforo(p, t, conf), entrenador: nombres[p.entrenador] || '', certId: p.certId || '', activo: p.activo !== false } : null
      };
    }
    /** Columnas legibles de la hoja a partir del proceso (las lee también quien abre el Excel). */
    function columnasProceso(pr, fase, r, t) {
      pr.contactos = (pr.contactos || []).slice(-50); pr.tareas = (pr.tareas || []).slice(-60);
      var sem = C.semaforoPostulante(pr, fase, r['Fecha postulación'], t, conf);
      var en = pr.entrevista;
      return {
        Proceso: JSON.stringify(pr), Fase: fase,
        Entrenador: pr.responsable ? nombreStaff(pr.responsable) || '' : 'Sin asignar',
        'Semáforo': sem ? COLOR_TXT[sem.color] + (sem.actividad ? ' · ' + sem.actividad + ' · ' + sem.texto : '') : (fase === 'Descartado' ? '—' : ''),
        'Fecha límite': sem && sem.limite ? txt(sem.limite, true) : '',
        'Próximo contacto': pr.proximoContacto ? txt(pr.proximoContacto) : '',
        Entrevista: en ? txt(en.inicio, true) + ' · ' + (en.entrevistadorNombre || '') + (en.resultado ? ' · ' + (en.resultado === 'aprobado' ? 'Aprobó' : 'No aprobó') : '') : '',
        'Decisión': pr.descarte ? 'Descartado · ' + pr.descarte.motivo : en && en.resultado === 'aprobado' ? 'Aprobado en entrevista' : pr.decision ? (pr.decision.contactar ? 'Contactar' : 'No contactar') : ''
      };
    }

    A.staffPostulantes = function (q) {
      staff(q.token); var t = now();
      var porId = {}, nombres = {};
      S.personas().forEach(function (x) { porId[x.id] = x; if (x.rol === 'staff') nombres[x.id] = x.nombre; });
      var filas = hojaSeg().filter(function (r) { return r.Clave && r.Nombre; }).map(function (r) { return postulanteVista(r, porId, nombres, t); });
      return { postulantes: filas, fasesManuales: FASES_MANUALES, slackEstados: SLACK_ESTADOS.slice(1), cursos: C.CURSOS, tiposContacto: TIPOS_CONTACTO, config: { DECIDIR_DIAS: conf.DECIDIR_DIAS, CONTACTAR_DIAS: conf.CONTACTAR_DIAS } };
    };

    A.staffPostulante = function (q) {
      var yo = staff(q.token);
      var r = filaSeg(q.clave);
      var c = {}, d = q.cambios || {};
      if (d.notas != null) c.Notas = String(d.notas).slice(0, 3000);
      if (d.slack != null) { if (SLACK_ESTADOS.indexOf(d.slack) < 0) throw E('Estado de Slack no válido.'); c.Slack = d.slack; if (d.slack === 'Listo' && r['ID plataforma']) c.Fase = '6 · Activo'; }
      if (d.fase != null) {
        if (r['ID plataforma']) throw E('La fase de quien ya está en la plataforma se calcula sola con su avance.');
        if (FASES_MANUALES.indexOf(d.fase) < 0) throw E('Fase no válida.'); c.Fase = d.fase;
      }
      if (!Object.keys(c).length) throw E('No hay cambios.');
      S.guardarSeguimiento(q.clave, c);
      S.bitacora({ tipo: 'seguimiento_hoja', persona: r['ID plataforma'] || r.Nombre, detalle: Object.keys(c).join(', ') + ' · ' + yo.nombre });
      return { ok: true };
    };

    function staffValido(id, msg) { if (!id) return ''; var s = S.persona(id); if (!s || s.rol !== 'staff') throw E(msg || 'Persona del equipo no válida.'); return s.id; }
    function cerrarTareas(pr, tipo, t) { (pr.tareas || []).forEach(function (x) { if (!x.hecha && (!tipo || x.tipo === tipo)) x.hecha = t; }); }

    /** Crea su ruta en la plataforma desde la fila del postulante y deja el ID en la hoja. */
    function invitarDesdeFila(yo, r, q, extra) {
      if (r['ID plataforma'] && S.persona(r['ID plataforma'])) throw E('Ya tiene ruta en la plataforma (' + r['ID plataforma'] + ').');
      var ruta = q.ruta === 'ventas' ? 'ventas' : 'tutor';
      if (ruta === 'tutor' && !C.CURSOS[q.curso]) throw E('Elige el curso que dictará.');
      var lim = Number(q.limite) || 0; if (lim && lim < now()) throw E('La fecha límite de la ruta ya pasó.');
      var p = nuevaPersona({ nombre: r.Nombre, email: r.Email, telefono: String(r['Teléfono'] || ''), pais: r['País'] || '', ruta: ruta, curso: ruta === 'tutor' ? q.curso : '', fuente: 'Seguimiento · ' + (r.Rol || 'postulación') + ' · invitado por ' + yo.nombre });
      p.claveSeguimiento = r.Clave;
      if (q.entrenador) { var en = S.persona(q.entrenador); if (en && en.rol === 'staff') p.entrenador = en.id; }
      var pr = procDe(r);
      p.seguimiento = { contactos: (pr.contactos || []).slice(), limite: lim || null };
      S.guardarPersona(p);
      var cols = Object.assign({ 'ID plataforma': p.id, Fase: '2 · En formación', 'Etapa actual': C.ruta(ruta).etapas[0].nombre + ' · disponible', Progreso: '0/' + C.ruta(ruta).etapas.length }, extra || {});
      var sem = C.semaforo(p, now(), conf);
      cols['Semáforo'] = COLOR_TXT[sem.color] + ' · ' + sem.texto; cols['Fecha límite'] = txt(sem.limite);
      cols.Entrenador = p.entrenador ? nombreStaff(p.entrenador) : 'Sin asignar';
      S.guardarSeguimiento(r.Clave, cols);
      return { id: p.id, link: link(p) };
    }
    A.staffPostulanteInvitar = function (q) {
      var yo = staff(q.token);
      return invitarDesdeFila(yo, filaSeg(q.clave), q);
    };

    /**
     * Flujo antes de la plataforma: decidir si se contacta, registrar contactos, agendar la
     * entrevista inicial, aprobar o no, y actividades con fecha límite (semáforo).
     */
    A.staffPostulanteAccion = function (q) {
      var yo = staff(q.token), t = now();
      var r = filaSeg(q.clave);
      if (r['ID plataforma'] && S.persona(r['ID plataforma'])) throw E('Ya está en la plataforma: su seguimiento sigue en su ficha.');
      var pr = procDe(r), fase = r.Fase || '1 · Postulado', acc = q.accion, det = acc, extra = {}, res = {};
      pr.tareas = pr.tareas || []; pr.contactos = pr.contactos || [];
      function tarea(nombre, limite, tipo) { var x = { id: C.token(6), nombre: nombre, limite: limite, tipo: tipo || '', creada: t, por: yo.nombre, hecha: 0 }; pr.tareas.push(x); return x; }
      function motivo() { var m = String(q.motivo || '').trim().slice(0, 500); if (!m) throw E('Escribe el motivo: queda en la hoja para el equipo.'); return m; }
      if (acc === 'contactar') {
        if (fase !== '1 · Postulado') throw E('Esta decisión se toma cuando la persona está en «Postulado».');
        var lim = Number(q.limite) || (t + conf.CONTACTAR_DIAS * C.DIA); if (lim < t) throw E('La fecha para contactarlo ya pasó.');
        pr.responsable = staffValido(q.responsable || yo.id, 'Responsable no válido.');
        pr.decision = { contactar: true, por: yo.nombre, fecha: t };
        cerrarTareas(pr, 'contacto', t); tarea('Primer contacto', lim, 'contacto');
        fase = '1a · Por contactar'; det = 'contactar · responsable ' + nombreStaff(pr.responsable);
      } else if (acc === 'descartar') {
        if (fase === 'Descartado') throw E('Ya está descartado.');
        var m = motivo();
        if (fase === '1 · Postulado' && !pr.decision) pr.decision = { contactar: false, por: yo.nombre, fecha: t, motivo: m };
        pr.descarte = { motivo: m, por: yo.nombre, fecha: t, desde: fase };
        cerrarTareas(pr, '', t); pr.proximoContacto = null;
        fase = 'Descartado'; det = 'descartado · ' + m;
      } else if (acc === 'reabrir') {
        if (fase !== 'Descartado') throw E('Solo se reabre a alguien descartado.');
        var vuelve = pr.descarte && pr.descarte.desde && FASES_MANUALES.indexOf(pr.descarte.desde) >= 0 && pr.descarte.desde !== 'Descartado' ? pr.descarte.desde : '1 · Postulado';
        if (vuelve === '1 · Postulado') pr.decision = null;
        if (vuelve === '1b · En entrevista' && pr.entrevista) pr.entrevista.resultado = '';
        if (vuelve !== '1 · Postulado') tarea(vuelve === '1b · En entrevista' ? 'Reagendar la entrevista' : 'Primer contacto', t + conf.CONTACTAR_DIAS * C.DIA, 'contacto');
        pr.historial = (pr.historial || []).concat([{ descarte: pr.descarte, reabierto: t, por: yo.nombre }]).slice(-10);
        pr.descarte = null; fase = vuelve; det = 'reabre en ' + vuelve;
      } else if (acc === 'contacto') {
        if (TIPOS_CONTACTO.indexOf(q.tipo) < 0) throw E('Elige el tipo de contacto.');
        var nota = String(q.nota || '').trim().slice(0, 1500); if (!nota) throw E('Escribe qué se habló o acordó.');
        pr.contactos.push({ fecha: t, tipo: q.tipo, nota: nota, por: yo.nombre });
        pr.proximoContacto = Number(q.proximo) > t ? Number(q.proximo) : null;
        cerrarTareas(pr, 'contacto', t);
        if (fase === '1 · Postulado') { pr.decision = pr.decision || { contactar: true, por: yo.nombre, fecha: t }; pr.responsable = pr.responsable || yo.id; fase = '1a · Por contactar'; }
        det = 'contacto ' + q.tipo;
      } else if (acc === 'entrevista') {
        if (fase === 'Descartado') throw E('Reábrelo antes de agendar la entrevista.');
        var ini = Number(q.inicio); if (!(ini > t - 3600000)) throw E('Elige la fecha y hora de la entrevista (no puede ser en el pasado).');
        var ev = staffValido(q.entrevistador || yo.id, 'Entrevistador no válido.');
        var enlace = String(q.enlace || '').trim(); if (enlace && !/^https:\/\//.test(enlace)) throw E('El enlace de la reunión debe empezar por https://');
        pr.entrevista = { inicio: ini, entrevistador: ev, entrevistadorNombre: nombreStaff(ev), enlace: enlace, nota: String(q.nota || '').slice(0, 300), por: yo.nombre, agendada: t, resultado: '' };
        pr.decision = pr.decision || { contactar: true, por: yo.nombre, fecha: t }; pr.responsable = pr.responsable || yo.id;
        cerrarTareas(pr, 'contacto', t); cerrarTareas(pr, 'entrevista', t);
        tarea('Entrevista inicial', ini, 'entrevista');
        pr.avisos = pr.avisos || {}; delete pr.avisos.entrevista;
        fase = '1b · En entrevista'; det = 'entrevista ' + txt(ini, true) + ' con ' + nombreStaff(ev);
      } else if (acc === 'resultado') {
        if (fase !== '1b · En entrevista' || !pr.entrevista) throw E('Primero agenda la entrevista inicial.');
        cerrarTareas(pr, 'entrevista', t);
        pr.entrevista.fechaResultado = t; pr.entrevista.notaResultado = String(q.nota || '').slice(0, 1500); pr.entrevista.resultadoPor = yo.nombre;
        if (q.aprobado === true || q.aprobado === 'si') {
          pr.entrevista.resultado = 'aprobado'; pr.proximoContacto = null;
          var cols = columnasProceso(pr, '2 · En formación', r, t);
          delete cols.Fase; delete cols['Semáforo']; delete cols['Fecha límite']; delete cols.Entrenador;
          res = invitarDesdeFila(yo, r, q, cols);
          S.bitacora({ tipo: 'postulante', persona: res.id, detalle: 'aprobado en entrevista · ' + yo.nombre });
          return Object.assign({ ok: true }, res);
        }
        pr.entrevista.resultado = 'no_aprobado';
        var mot = motivo();
        pr.descarte = { motivo: 'No aprobó la entrevista · ' + mot, por: yo.nombre, fecha: t, desde: '1b · En entrevista' };
        cerrarTareas(pr, '', t); pr.proximoContacto = null;
        fase = 'Descartado'; det = 'no aprobó la entrevista';
      } else if (acc === 'tarea') {
        if (fase === 'Descartado') throw E('Reábrelo antes de asignarle actividades.');
        var nom = String(q.nombre || '').trim().slice(0, 120); if (!nom) throw E('Escribe la actividad.');
        var lt = Number(q.limite); if (!(lt > t)) throw E('La fecha límite debe ser futura.');
        tarea(nom, lt, ''); det = 'actividad ' + nom;
      } else if (acc === 'tareaHecha' || acc === 'tareaQuitar') {
        var x = pr.tareas.filter(function (y) { return y.id === q.id; })[0]; if (!x) throw E('Esa actividad ya no existe.');
        if (acc === 'tareaHecha') { x.hecha = x.hecha ? 0 : t; det = (x.hecha ? 'hecha ' : 'pendiente ') + x.nombre; }
        else { pr.tareas = pr.tareas.filter(function (y) { return y !== x; }); det = 'quita ' + x.nombre; }
      } else if (acc === 'responsable') {
        pr.responsable = staffValido(q.responsable, 'Responsable no válido.'); pr.avisos = {}; det = 'responsable ' + (nombreStaff(pr.responsable) || 'ninguno');
      } else throw E('Acción no válida.');
      S.guardarSeguimiento(r.Clave, columnasProceso(pr, fase, r, t));
      S.bitacora({ tipo: 'postulante', persona: r.Nombre, detalle: det + ' · ' + yo.nombre });
      r.Proceso = JSON.stringify(pr); r.Fase = fase;
      var nombres = {}; S.personas().forEach(function (y) { if (y.rol === 'staff') nombres[y.id] = y.nombre; });
      return { ok: true, postulante: postulanteVista(r, {}, nombres, t) };
    };

    function nuevaPersona(d) {
      var p = { id: (d.ruta === 'ventas' ? 'V' : 'T') + '-' + C.token(6).toUpperCase(), token: C.token(28), rol: 'candidato', nombre: String(d.nombre).trim().slice(0, 120),
        email: d.email || '', telefono: d.telefono || '', pais: d.pais || '', ruta: d.ruta, curso: d.curso || '', fuente: d.fuente || '', creado: now(), activo: true,
        estado: C.estadoInicial(d.ruta), certId: '' };
      S.guardarPersona(p);
      S.bitacora({ tipo: 'alta', persona: p.id, detalle: p.ruta + ' · ' + (p.fuente || '') });
      return p;
    }

    function atender(accion, q) {
      if (!Object.prototype.hasOwnProperty.call(A, accion)) throw E('Acción desconocida: ' + accion);
      return A[accion](q || {});
    }

    return { atender: atender, nuevaPersona: nuevaPersona, link: link, conf: conf };
  }

  return { crear: crear };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = NUEngine;
