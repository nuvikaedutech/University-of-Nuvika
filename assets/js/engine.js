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
        recursos: { kitVentas: p.ruta === 'ventas' && /^https:\/\//.test(conf.KIT_VENTAS_URL || '') ? conf.KIT_VENTAS_URL : '', guiaSlack: /^https:\/\//.test(conf.SLACK_GUIA_URL || '') ? conf.SLACK_GUIA_URL : '' }
      };
    }

    function modulosVista(p) {
      var req = C.modulosRequeridos(K, p);
      return req.map(function (id) { var m = K.modulo(id); var s = p.estado.modulos[id] || {}; return { id: id, titulo: m.titulo, icono: m.icono, minutos: m.minutos, resumen: m.resumen, critico: !!m.critico, puntaje: s.puntaje != null ? s.puntaje : null, aprobado: !!s.aprobado, intentos: s.intentos || 0 }; });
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

    A.modulo = function (q) {
      var p = candidato(q.token);
      var req = C.modulosRequeridos(K, p);
      if (req.indexOf(q.modulo) < 0) throw E('Este módulo no es de tu ruta.');
      var et = C.ruta(p.ruta).etapas[0];
      if (p.estado.etapas[et.id].estado === 'aprobada') return { ok: true, ya: true, vista: vista(p) };
      var m = K.modulo(q.modulo);
      var r = C.calificarModulo(m, q.respuestas || {});
      var s = p.estado.modulos[q.modulo] || (p.estado.modulos[q.modulo] = { intentos: 0 });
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
      var arm = C.armarIntento(banco, et.preguntas, semilla);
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
      var st = C.registrarResultado(p, et.id, r.puntaje, aprobada, t);
      st.debiles = debiles; st.banderas = banderas;
      emitirSiCorresponde(p);
      S.guardarPersona(p);
      S.bitacora({ tipo: 'examen_envio', persona: p.id, detalle: et.id + ' · ' + r.puntaje + (aprobada ? ' · aprobado' : ' · no aprobado') + (banderas.length ? ' · ' + banderas.join(',') : '') });
      return { puntaje: r.puntaje, correctas: r.correctas, total: r.total, aprobada: aprobada, minimo: et.minimo, criticasFalladas: r.fallasCriticas.length, banderas: banderas, porSeccion: porSec, debiles: debiles, vista: vista(p) };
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
          certId: p.certId || '', banderas: banderas, link: link(p) };
      });
      var pendientes = lista.filter(function (x) { return x.actual && (x.actual.situacion === 'en_revision' || (x.actual.situacion === 'disponible' && C.etapa(x.ruta, x.actual.id).tipo === 'vivo')); });
      return { staff: { nombre: yo.nombre }, candidatos: lista, pendientes: pendientes.map(function (x) { return x.id; }), rutas: C.RUTAS, rubricas: C.RUBRICAS, cursos: C.CURSOS };
    };

    A.staffPersona = function (q) {
      staff(q.token);
      var p = S.persona(q.id); if (!p) throw E('No existe.');
      var v = vista(p);
      v.persona.email = p.email || ''; v.persona.telefono = p.telefono || ''; v.persona.pais = p.pais || ''; v.persona.fuente = p.fuente || ''; v.persona.notas = p.notas || ''; v.persona.activo = p.activo !== false; v.persona.link = link(p);
      v.intentos = S.intentosDe(p.id).map(function (i) { return { id: i.id, etapa: i.etapa, inicio: i.inicio, fin: i.fin || null, puntaje: i.puntaje != null ? i.puntaje : null, aprobado: !!i.aprobado, banderas: i.banderas || [], duracion: i.duracion || null, salidas: i.salidas || 0, enviado: !!i.enviado }; });
      v.entregas = S.entregasDe(p.id);
      v.estadoEtapas = p.estado.etapas;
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
      } else if (acc === 'desactivar') p.activo = false;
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
