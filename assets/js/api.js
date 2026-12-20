/**
 * Nuvika University 2.0 · Conexión con el backend
 * ------------------------------------------------------------------
 * - Con NU_CONFIG.API_URL (URL /exec de Apps Script): todo pasa por el servidor.
 * - Sin API_URL: modo demostración en este navegador (localStorage),
 *   con el mismo motor y solo preguntas de demostración.
 */
var NUApi = (function () {
  'use strict';
  var cfg = window.NU_CONFIG || {};
  var DEMO = !/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/.test(cfg.API_URL || '');
  var KEY = 'nu2_demo_v5';
  var engine = null;

  // ------------------------------------------------------------ almacén local (demo)
  function cargar() {
    try { var d = JSON.parse(localStorage.getItem(KEY)); if (d && d.personas) return d; } catch (e) { }
    return null;
  }
  var db = null;
  function persistir() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { } }

  var store = {
    personaPorToken: function (t) { for (var k in db.personas) if (db.personas[k].token === t) return NUCore.clone(db.personas[k]); return null; },
    persona: function (id) { return db.personas[id] ? NUCore.clone(db.personas[id]) : null; },
    guardarPersona: function (p) { db.personas[p.id] = NUCore.clone(p); persistir(); },
    personas: function () { return Object.keys(db.personas).map(function (k) { return NUCore.clone(db.personas[k]); }); },
    guardarIntento: function (i) { db.intentos[i.id] = NUCore.clone(i); persistir(); },
    intento: function (id) { return db.intentos[id] ? NUCore.clone(db.intentos[id]) : null; },
    intentosDe: function (pid) { return Object.keys(db.intentos).map(function (k) { return db.intentos[k]; }).filter(function (i) { return i.personaId === pid; }).map(NUCore.clone); },
    guardarEntrega: function (e) { db.entregas[e.id] = NUCore.clone(e); persistir(); },
    entregasDe: function (pid) { return Object.keys(db.entregas).map(function (k) { return db.entregas[k]; }).filter(function (e) { return e.personaId === pid; }).map(NUCore.clone); },
    guardarCert: function (c) { db.certs[c.id] = NUCore.clone(c); persistir(); },
    cert: function (id) { return db.certs[id] ? NUCore.clone(db.certs[id]) : null; },
    seguimiento: function () { return (db.seg || []).map(NUCore.clone); },
    guardarSeguimiento: function (clave, c) { var r = (db.seg || []).filter(function (x) { return x.Clave === clave; })[0]; if (!r) throw new Error('No existe.'); for (var k in c) r[k] = c[k]; r.Actualizado = new Date().toISOString().slice(0, 16).replace('T', ' '); persistir(); },
    bitacora: function (ev) { ev.fecha = Date.now(); db.log.push(ev); if (db.log.length > 500) db.log.shift(); persistir(); }
  };

  /** Datos de ejemplo: un staff, dos candidatos para probar y varios candidatos ficticios en distintas etapas. */
  function sembrar() {
    db = { personas: {}, intentos: {}, entregas: {}, certs: {}, log: [], creado: Date.now() };
    var C = NUCore;
    function persona(id, token, rol, nombre, ruta, curso, fuente) {
      var p = { id: id, token: token, rol: rol, nombre: nombre, email: '', ruta: ruta || '', curso: curso || '', fuente: fuente || '', creado: Date.now() - Math.floor(Math.random() * 9) * 864e5, activo: true, estado: ruta ? C.estadoInicial(ruta) : null, certId: '' };
      db.personas[id] = p; return p;
    }
    persona('S-DEMO', 'demo-staff', 'staff', 'Entrenador demo');
    persona('T-DEMO', 'demo-tutor', 'candidato', 'Tutor de prueba', 'tutor', 'roblox', 'Demostración');
    persona('V-DEMO', 'demo-ventas', 'candidato', 'Asesora de prueba', 'ventas', '', 'Demostración');
    // Candidatos ficticios para ver el panel con datos
    var ej = [
      ['T-EJ01', 'Valeria Ríos (ejemplo)', 'tutor', 'unity', 3, [92, 85, 88], 'en_revision'],
      ['T-EJ02', 'Daniel Mora (ejemplo)', 'tutor', 'roblox', 2, [88, 80], null],
      ['T-EJ03', 'Camila Duarte (ejemplo)', 'tutor', 'python', 7, [96, 90, 95, 93, 92, 94, 91], null],
      ['V-EJ01', 'Andrea Quintero (ejemplo)', 'ventas', '', 4, [90, 85, 80, 83], 'en_revision'],
      ['V-EJ02', 'Felipe Garzón (ejemplo)', 'ventas', '', 1, [84], null]
    ];
    ej.forEach(function (e) {
      var p = persona(e[0], 'ej-' + e[0].toLowerCase(), 'candidato', e[1], e[2], e[3], 'Postulación');
      var etapas = C.ruta(e[2]).etapas;
      for (var i = 0; i < e[4]; i++) C.registrarResultado(p, etapas[i].id, e[5][i], true, Date.now() - (6 - i) * 864e5);
      if (e[6]) {
        var et = etapas[e[4]]; p.estado.etapas[et.id].estado = 'en_revision';
        var ent = { id: 'E-' + e[0], personaId: p.id, etapa: et.id, fecha: Date.now() - 3600e3, estado: 'pendiente',
          datos: et.id === 'practica' ? { proyecto: 'https://drive.google.com/file/d/ejemplo/view', video: 'https://drive.google.com/file/d/ejemplo-video/view' } : { m1: 'Hola, tiene toda la razón en preguntarlo. En el curso su hija trabaja en Roblox Studio, la herramienta para crear juegos, en clase en vivo con su tutor, y su proyecto queda privado. Le envío una guía corta para activar los controles parentales. ¿Se la paso?', m2: 'Hola, el precio del curso anual de Unity lo confirmo con coordinación y le escribo hoy mismo, igual que la política de devoluciones. ¿Le gustaría agendar la clase gratuita en familia de 60 minutos mientras tanto?', m3: 'Hola Marcela, ¿pudieron revisar la ficha de Python? Si tienen alguna duda sobre horarios o lo que se necesita, con gusto la resuelvo.' } };
        db.entregas[ent.id] = ent; p.estado.etapas[et.id].entrega = ent.id;
      }
      if (e[4] === etapas.length) {
        var idx = C.indice(p);
        var c = { id: 'NUV-T-2026-DEMO01', personaId: p.id, nombre: p.nombre, ruta: p.ruta, curso: p.curso, indice: idx, nivel: C.nivelCertificado(idx), fecha: new Date().toISOString().slice(0, 10), estado: 'vigente', etapas: etapas.map(function (et) { return { nombre: et.nombre, puntaje: p.estado.etapas[et.id].puntaje }; }) };
        db.certs[c.id] = c; p.certId = c.id;
      }
    });
    // Seguimiento, semáforo y agenda de ejemplo
    var D = 864e5, ahora = Date.now();
    var ev = persona('S-EV01', 'ej-evaluadora', 'staff', 'Laura Pineda (evaluadora, ejemplo)');
    var hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    ev.agenda = [];
    [[1, 10], [1, 11], [2, 15], [3, 9]].forEach(function (x, i) { ev.agenda.push({ id: 'SL-EJ' + i, inicio: hoy.getTime() + x[0] * D + x[1] * 3600e3, minutos: 30, enlace: 'https://meet.google.com/ejemplo-nuvika', ruta: 'todas', nota: '', reservadoPor: '' }); });
    db.personas['S-DEMO'].agenda = [{ id: 'SL-DEMO1', inicio: hoy.getTime() + 2 * D + 17 * 3600e3, minutos: 30, enlace: 'https://meet.google.com/ejemplo-demo', ruta: 'todas', nota: '', reservadoPor: '' }];
    var seg = { 'T-EJ01': [3, 'S-DEMO', 1], 'T-EJ02': [12, 'S-DEMO', 5], 'V-EJ01': [6, 'S-EV01', 1], 'V-EJ02': [11, 'S-DEMO', 4], 'T-DEMO': [0, 'S-DEMO', 0], 'V-DEMO': [0, 'S-DEMO', 0] };
    Object.keys(seg).forEach(function (id) {
      var p = db.personas[id], x = seg[id]; p.creado = ahora - x[0] * D; p.entrenador = x[1];
      p.seguimiento = { contactos: x[2] ? [{ fecha: ahora - x[2] * D, tipo: 'WhatsApp', nota: 'Le recordé la siguiente etapa y confirmó que avanza esta semana.', por: 'Entrenador demo' }] : [] };
    });
    // Hoja Seguimiento de ejemplo: postulantes que aún no entran y personas ya en la plataforma
    var dia = function (n) { return new Date(ahora - n * D).toISOString().slice(0, 10); };
    function fila(rol, nombre, email, tel, pais, ciudad, puntaje, prioridad, estado, fase, idp, slack, notas, n) {
      return { Clave: rol.toLowerCase() + ':' + email, 'Fecha postulación': dia(n), Rol: rol, Nombre: nombre, Email: email, 'Teléfono': tel, 'País': pais, Ciudad: ciudad, Puntaje: puntaje, Prioridad: prioridad,
        'Estado postulación': estado, Fase: fase, 'ID plataforma': idp || '', Slack: slack, Notas: notas || '', Actualizado: dia(0), Origen: '' };
    }
    db.seg = [
      fila('Tutor', 'Mariana López (ejemplo)', 'mariana@ejemplo.com', '+57 300 000 0001', 'Colombia', 'Bogotá', 92, 'Alta', 'Nuevo', '1 · Postulado', '', 'Pendiente', '', 0),
      fila('Tutor', 'Santiago Pérez (ejemplo)', 'santiago@ejemplo.com', '+52 55 0000 0002', 'México', 'CDMX', 81, 'Media', 'Nuevo', '1 · Postulado', '', 'Pendiente', '', 1),
      fila('Ventas', 'Lucía Fernández (ejemplo)', 'lucia@ejemplo.com', '+51 900 000 003', 'Perú', 'Lima', 88, 'Alta', 'Entrevista', '1b · En entrevista', '', 'Pendiente', 'Entrevista el jueves 10 a. m.', 2),
      fila('Promotor', 'Andrés Gil (ejemplo)', 'andres@ejemplo.com', '+57 300 000 0004', 'Colombia', 'Medellín', 70, 'Media', 'Nuevo', '1 · Postulado', '', 'No aplica', '', 3),
      fila('Tutor', 'Paula Restrepo (ejemplo)', 'paula@ejemplo.com', '+56 9 0000 0005', 'Chile', 'Santiago', 55, 'Baja', 'Rechazado', 'Descartado', '', 'No aplica', 'No tiene disponibilidad en vacaciones.', 5),
      fila('Tutor', 'Valeria Ríos (ejemplo)', 'valeria@ejemplo.com', '', 'Colombia', 'Cali', 90, 'Alta', 'Aprobado', '3 · Espera revisión o sesión', 'T-EJ01', 'Pendiente', '', 6),
      fila('Tutor', 'Daniel Mora (ejemplo)', 'daniel@ejemplo.com', '', 'Ecuador', 'Quito', 84, 'Media', 'Aprobado', '2 · En formación', 'T-EJ02', 'Pendiente', '', 12),
      fila('Tutor', 'Camila Duarte (ejemplo)', 'camila@ejemplo.com', '', 'Colombia', 'Bogotá', 97, 'Alta', 'Aprobado', '5 · Credenciales de Slack solicitadas', 'T-EJ03', 'Solicitado', '', 20),
      fila('Ventas', 'Andrea Quintero (ejemplo)', 'andrea@ejemplo.com', '', 'Colombia', 'Barranquilla', 86, 'Alta', 'Aprobado', '3 · Espera revisión o sesión', 'V-EJ01', 'Pendiente', '', 7),
      fila('Ventas', 'Felipe Garzón (ejemplo)', 'felipe@ejemplo.com', '', 'Venezuela', 'Caracas', 79, 'Media', 'Aprobado', '2 · En formación', 'V-EJ02', 'Pendiente', '', 11),
      fila('Tutor', 'Jorge Salas (ejemplo)', 'jorge@ejemplo.com', '+57 300 000 0011', 'Colombia', 'Pereira', 85, 'Alta', 'Nuevo', '1a · Por contactar', '', 'Pendiente', '', 4),
      fila('Ventas', 'Natalia Vega (ejemplo)', 'natalia@ejemplo.com', '+56 9 0000 0012', 'Chile', 'Valparaíso', 83, 'Alta', 'Nuevo', '1a · Por contactar', '', 'Pendiente', '', 1)
    ];
    // Proceso antes de la plataforma (columna «Proceso» de la hoja)
    var H = 3600000, manana10 = new Date(ahora + D); manana10.setHours(10, 0, 0, 0);
    function proc(clave, pr) { db.seg.filter(function (r) { return r.Clave === clave; })[0].Proceso = JSON.stringify(pr); }
    proc('ventas:lucia@ejemplo.com', { responsable: 'S-DEMO', decision: { contactar: true, por: 'Entrenador demo', fecha: ahora - 2 * D },
      contactos: [{ fecha: ahora - 2 * D + 3 * H, tipo: 'WhatsApp', nota: 'Respondió rápido. Tiene experiencia en ventas educativas; agendamos entrevista.', por: 'Entrenador demo' }],
      entrevista: { inicio: manana10.getTime(), entrevistador: 'S-EV01', entrevistadorNombre: 'Laura Pineda (evaluadora, ejemplo)', enlace: 'https://meet.google.com/abc-defg-hij', por: 'Entrenador demo', agendada: ahora - D, resultado: '' },
      tareas: [{ id: 'dl1', nombre: 'Primer contacto', limite: ahora - D, tipo: 'contacto', creada: ahora - 2 * D, por: 'Entrenador demo', hecha: ahora - 2 * D + 3 * H }, { id: 'dl2', nombre: 'Entrevista inicial', limite: manana10.getTime(), tipo: 'entrevista', creada: ahora - D, por: 'Entrenador demo', hecha: 0 }] });
    proc('tutor:jorge@ejemplo.com', { responsable: 'S-DEMO', decision: { contactar: true, por: 'Entrenador demo', fecha: ahora - 3 * D },
      tareas: [{ id: 'dj1', nombre: 'Primer contacto', limite: ahora - 5 * H, tipo: 'contacto', creada: ahora - 3 * D, por: 'Entrenador demo', hecha: 0 }, { id: 'dj2', nombre: 'Enviar hoja de vida y certificado de estudios', limite: ahora + 3 * D, tipo: '', creada: ahora - 3 * D, por: 'Entrenador demo', hecha: 0 }] });
    proc('ventas:natalia@ejemplo.com', { responsable: 'S-EV01', decision: { contactar: true, por: 'Laura Pineda (evaluadora, ejemplo)', fecha: ahora - 10 * H },
      tareas: [{ id: 'dn1', nombre: 'Primer contacto', limite: ahora + 38 * H, tipo: 'contacto', creada: ahora - 10 * H, por: 'Laura Pineda (evaluadora, ejemplo)', hecha: 0 }] });
    proc('tutor:paula@ejemplo.com', { decision: { contactar: false, por: 'Entrenador demo', fecha: ahora - 4 * D, motivo: 'No tiene disponibilidad en vacaciones.' }, descarte: { motivo: 'No tiene disponibilidad en vacaciones.', por: 'Entrenador demo', fecha: ahora - 4 * D, desde: '1 · Postulado' } });
    persistir();
  }

  function motor() {
    if (engine) return engine;
    db = cargar(); if (!db) sembrar();
    engine = NUEngine.crear({ core: NUCore, content: NUContent, banco: window.NUDemoBank, store: store, demo: true, kit: window.NUKit || null, urlBase: location.origin + location.pathname });
    return engine;
  }

  /** Atajos exclusivos del modo demostración. */
  var demoAcciones = {
    demoAvanzar: function (q) {
      var p = store.personaPorToken(q.token); if (!p) throw new Error('No existe.');
      var sit = NUCore.situacion(p, Date.now()).filter(function (s) { return s.situacion !== 'aprobada'; })[0];
      if (!sit) return { ok: true };
      if (sit.tipo === 'modulos') NUCore.modulosRequeridos(NUContent, p).forEach(function (id) { p.estado.modulos[id] = { puntaje: 90, aprobado: true, intentos: 1 }; });
      NUCore.registrarResultado(p, sit.id, 86, true, Date.now());
      if (NUCore.listoParaCertificar(p) && !p.certId) {
        var idx = NUCore.indice(p);
        var c = { id: NUCore.idCertificado(p.ruta), personaId: p.id, nombre: p.nombre, ruta: p.ruta, curso: p.curso, indice: idx, nivel: NUCore.nivelCertificado(idx), fecha: new Date().toISOString().slice(0, 10), estado: 'vigente', etapas: NUCore.ruta(p.ruta).etapas.map(function (et) { return { nombre: et.nombre, puntaje: p.estado.etapas[et.id].puntaje }; }) };
        store.guardarCert(c); p.certId = c.id;
      }
      store.guardarPersona(p); return { ok: true };
    },
    demoReiniciar: function () { localStorage.removeItem(KEY); engine = null; motor(); return { ok: true }; }
  };

  // ------------------------------------------------------------ llamada
  function llamar(accion, q) {
    q = q || {};
    if (DEMO) {
      return new Promise(function (res, rej) {
        setTimeout(function () {
          try { motor(); res(demoAcciones[accion] ? demoAcciones[accion](q) : engine.atender(accion, q)); }
          catch (e) { rej(e); }
        }, 120);
      });
    }
    var body = JSON.stringify(Object.assign({ accion: accion }, q, { __accion: accion })); // «accion» solo por compatibilidad con servidores anteriores
    return fetch(cfg.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body, redirect: 'follow' })
      .then(function (r) { if (!r.ok) throw new Error('El servidor respondió ' + r.status + '.'); return r.json(); })
      .then(function (j) { if (!j.ok) { var e = new Error(j.error || 'Error del servidor.'); e.code = j.code; throw e; } return j.data; })
      .catch(function (e) { if (e instanceof TypeError) throw new Error('No hay conexión con el servidor. Revisa tu internet e inténtalo de nuevo.'); throw e; });
  }

  return { llamar: llamar, DEMO: DEMO };
})();
