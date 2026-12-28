/**
 * Nuvika University 2.0 · Interfaz
 * Portada · panel del candidato · formación · examen · simulador · entregas ·
 * certificado · verificación pública · panel del staff.
 */
(function () {
  'use strict';

  var C = NUCore, K = NUContent, API = NUApi;
  var CFG = window.NU_CONFIG || {};
  var qs = new URLSearchParams(location.search);
  var app = document.getElementById('app');
  // Aviso de pausa (config PAUSA): vive fuera de #app para verse en todas las pantallas.
  (function () {
    var pz = window.NU_CONFIG && window.NU_CONFIG.PAUSA;
    if (!pz || !pz.hasta || Date.now() >= Date.parse(pz.hasta)) return;
    var d = document.createElement('div'); d.className = 'pausa-banner no-print'; d.setAttribute('role', 'status');
    d.innerHTML = '<span class="pz-ic" aria-hidden="true">🎄</span><span><b>' + String(pz.titulo || 'Pausa').replace(/[<>&]/g, '') + '.</b> ' + String(pz.mensaje || '').replace(/[<>&]/g, '') + '</span>';
    app.parentNode.insertBefore(d, app);
  })();
  var S = { token: '', vista: null, staff: null, examen: null, timer: null };

  // ------------------------------------------------------------ utilidades
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /** Texto de preguntas: se escapa todo y solo se permiten etiquetas <code>. */
  function rich(s) { return esc(s).replace(/&lt;code&gt;/g, '<code>').replace(/&lt;\/code&gt;/g, '</code>'); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function fecha(ms, conHora) { if (!ms) return ''; var d = new Date(ms); var o = { day: '2-digit', month: 'short', year: 'numeric' }; if (conHora) { o.hour = '2-digit'; o.minute = '2-digit'; } return d.toLocaleDateString('es-CO', o); }
  function luz(sem) { return sem ? '<span class="luz ' + sem.color + '" title="' + esc(sem.texto) + '"></span>' : ''; }
  function diaInput(ms) { if (!ms) return ''; var d = new Date(ms); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function finDeDia(v) { if (!v) return 0; var x = v.split('-'); return new Date(Number(x[0]), Number(x[1]) - 1, Number(x[2]), 23, 59, 0).getTime(); }
  function nueve(v) { var x = v.split('-'); return new Date(Number(x[0]), Number(x[1]) - 1, Number(x[2]), 9, 0, 0).getTime(); }
  function inicioDe(v) { return v ? new Date(v).getTime() : 0; }
  function hora(ms) { return new Date(ms).toLocaleString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }); }
  function toast(msg, err) { var t = document.createElement('div'); t.className = 'toast' + (err ? ' err' : ''); t.textContent = msg; document.body.appendChild(t); setTimeout(function () { t.remove(); }, err ? 5200 : 3200); }
  function loading(msg) { app.innerHTML = '<div class="loading"><div><div class="spinner"></div>' + esc(msg || 'Cargando…') + '</div></div>'; }
  function fail(e) { console.error(e); toast(e && e.message ? e.message : 'Algo salió mal.', true); }
  function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
  function base() { return location.origin + location.pathname; }
  function copiar(txt) { (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { toast('Enlace copiado'); }, function () { prompt('Copia el enlace:', txt); }); }
  var LETRAS = 'ABCDEFGH';
  var SIT = {
    aprobada: ['ok', 'Aprobada'], disponible: ['', 'Disponible'], en_revision: ['warn', 'En revisión'],
    bloqueada: ['grey', 'Bloqueada'], espera: ['warn', 'En espera'], agotada: ['bad', 'Sin intentos']
  };

  function topbar(extra) {
    return (API.DEMO ? '<div class="demo-banner"><b>Modo demostración.</b> Los datos se guardan solo en este navegador y los exámenes usan preguntas de muestra. <button class="btn sm ghost" data-act="demo-reset">Reiniciar demo</button></div>' : '') +
      '<header class="topbar"><div class="wrap"><a class="brand" href="' + esc(base()) + '"><img class="logo-claro" src="assets/img/logo.png" alt="Nuvika"><img class="logo-oscuro" src="assets/img/logo-oscuro.png" alt="Nuvika"><span class="uni">University</span></a><div class="sp"></div>' + (extra || '') + botonTema() + '</div></header>';
  }
  function temaActual() { return document.documentElement.getAttribute('data-tema') === 'oscuro' ? 'oscuro' : 'claro'; }
  function botonTema() {
    var osc = temaActual() === 'oscuro';
    return '<button class="tema-tg" data-act="tema" aria-label="' + (osc ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro') + '" title="' + (osc ? 'Modo claro' : 'Modo oscuro') + '">' + (osc ? '☀️' : '🌙') + '</button>';
  }
  function footer() {
    return '<footer class="foot no-print"><div class="wrap row-sb"><span>Nuvika University · De jugadores a creadores</span><span class="foot-r"><span class="foot-redes">' + redesFooter() + '</span><span>Soporte: <a href="' + esc(CFG.SOPORTE || 'https://t.me/nuvika_support') + '" target="_blank" rel="noopener">Telegram</a></span></span></div></footer>';
  }

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-act]'); if (!b) return;
    var act = b.getAttribute('data-act');
    if (act === 'demo-reset') { if (confirm('¿Borrar el progreso de la demostración?')) API.llamar('demoReiniciar').then(function () { location.href = base(); }); }
    if (act === 'go') go(b.getAttribute('data-h'));
    if (act === 'copy') copiar(b.getAttribute('data-v'));
    if (act === 'print') imprimirCert();
    if (act === 'tema') {
      var nuevo = temaActual() === 'oscuro' ? 'claro' : 'oscuro';
      document.documentElement.setAttribute('data-tema', nuevo);
      try { localStorage.setItem('nu2_tema', nuevo); } catch (e) { }
      $$('.tema-tg').forEach(function (x) { x.outerHTML = botonTema(); });
    }
  });

  // ============================================================ PORTADA
  function portada() {
    document.title = 'Nuvika University · Certificación de tutores y asesores';
    var demo = API.DEMO ? '<div class="cta"><a class="btn primary" href="?t=demo-tutor">Probar como tutor</a><a class="btn ghost" href="?t=demo-ventas">Probar como asesor de ventas</a><a class="btn ghost" href="?e=demo-staff">Panel del entrenador</a></div>'
      : '<div class="cta"><a class="btn primary" href="https://nuvikaedutech.github.io/contratation/" target="_blank" rel="noopener">Postularme como tutor</a><a class="btn ghost" href="https://nuvikaedutech.github.io/contratation/ventas/" target="_blank" rel="noopener">Postularme a ventas</a></div><p class="small" style="color:#c7c9f3;margin-top:14px">¿Ya te invitaron? Entra con el enlace personal que te enviamos.</p>';
    var tut = C.ruta('tutor'), ven = C.ruta('ventas');
    function lista(r) { return '<ol>' + r.etapas.map(function (e) { return '<li><b>' + esc(e.nombre) + '</b> <span class="muted small">· mínimo ' + e.minimo + '</span></li>'; }).join('') + '</ol>'; }
    app.innerHTML = topbar('<a class="btn sm ghost" href="#verificar" data-act="go" data-h="#verificar">Verificar certificado</a>') +
      '<section class="hero"><div class="wrap grid-hero"><div><span class="kicker">Nuvika University 2.0</span><h1>Solo enseña con Nuvika quien <em>demuestra</em> que vale la pena.</h1><p class="lead">Formación, exámenes al azar con tiempo, simuladores de clase y de venta, video demo y prueba en vivo. Cada etapa se aprueba por separado y la protección infantil no admite error. Al final, un certificado verificable.</p>' + demo +
      '<div class="stats"><div><b data-count="' + (tut.etapas.length + ven.etapas.length) + '">' + (tut.etapas.length + ven.etapas.length) + '</b><span>etapas evaluadas</span></div><div><b data-count="200" data-suf="+">200+</b><span>preguntas en banco privado</span></div><div><b data-count="' + Object.keys(K.sims).length + '">' + Object.keys(K.sims).length + '</b><span>simuladores ramificados</span></div><div><b>80/100</b><span>mínimo por etapa</span></div></div></div>' +
      '<div class="hero-side"><div class="masc-hero" aria-hidden="true">' + NUMarca.ORDEN.map(function (k, i) { return '<img style="--i:' + i + '" src="' + NUMarca.pose(NUMarca.MASCOTAS[k], 1) + '" alt="">'; }).join('') + '</div><div class="hero-card tilt"><div class="small" style="color:#a5f3fc;font-weight:800;letter-spacing:.12em;text-transform:uppercase;margin-bottom:6px">Ruta del tutor</div>' +
      tut.etapas.map(function (e, i) { return '<div class="row"><div class="n">' + (i + 1) + '</div><div><b>' + esc(e.nombre) + '</b><span>' + esc(e.desc.split('.')[0]) + '.</span></div></div>'; }).join('') + '</div></div></div>' + aurora() + '</section>' +
      marquee() +
      '<section class="block"><div class="wrap"><div class="eyebrow">Dos rutas, un estándar</div><h2 class="big">Certificamos personas, no asistencias.</h2><div class="grid g2 mt">' +
      '<div class="card track"><span class="chip tag">' + tut.etapas.length + ' etapas</span><div class="feature"><div class="ic">🎓</div></div><h3>' + esc(tut.nombre) + '</h3><p class="muted">' + esc(tut.promesa) + '</p><div class="pill-list">' + Object.keys(C.CURSOS).map(function (k) { return '<span class="chip grey">' + esc(C.CURSOS[k].nombre) + '</span>'; }).join('') + '</div>' + lista(tut) + '</div>' +
      '<div class="card track"><span class="chip tag">' + ven.etapas.length + ' etapas</span><div class="feature"><div class="ic">🤝</div></div><h3>' + esc(ven.nombre) + '</h3><p class="muted">' + esc(ven.promesa) + '</p><div class="pill-list"><span class="chip grey">Método VACI</span><span class="chip grey">Conversación en 6 pasos</span><span class="chip grey">Lo que nunca decimos</span></div>' + lista(ven) + '</div></div></div></section>' +
      '<section class="block" style="padding-top:0"><div class="wrap"><div class="eyebrow">Por qué este certificado sí significa algo</div><h2 class="big">Diseñado para que no se pueda pasar «de suerte».</h2><div class="grid g3 mt">' +
      feat('🔐', 'Respuestas en el servidor', 'El navegador nunca recibe la clave. Cada intento arma preguntas y opciones al azar desde un banco privado.') +
      feat('⏱️', 'Tiempo y supervisión', 'Examen con cronómetro, intento que se retoma si recargas, registro de salidas de la pestaña y de envíos sospechosamente rápidos.') +
      feat('🛡️', 'Línea roja', 'Protección infantil, datos de menores y veracidad con las familias: un solo error en esas preguntas reprueba la etapa.') +
      feat('🧪', 'Simuladores ramificados', 'Sofía se frustra, Mateo se adelanta, Lucas se desconecta; un papá teme a Roblox. Se califica cada decisión, no la memoria.') +
      feat('🎥', 'Evidencia humana', 'Video demo y prueba en vivo calificados con las rúbricas oficiales de Nuvika por entrenadores y coordinación.') +
      feat('✅', 'Certificado verificable', 'Código único, Índice Nuvika y nivel. Cualquier familia o colegio puede verificarlo; si se revoca, deja de ser válido.') +
      '</div><div class="vs mt2"><div class="a"><h3>Antes</h3><ul><li>Hojas sueltas y checklist manual</li><li>Un examen fijo que circula entre candidatos</li><li>Sin práctica de situaciones difíciles</li><li>Sin forma de verificar a un tutor</li></ul></div><div class="b"><h3>Nuvika University 2.0</h3><ul><li>Ruta guiada con etapas que se desbloquean</li><li>Bancos al azar, tiempo y banderas de integridad</li><li>Simuladores de clase y de venta</li><li>Certificado con código, nivel y verificación pública</li></ul></div></div></div></section>' +
      seccionMascotas() + seccionRecursos() + footer();
  }
  function aurora() { return '<div class="aurora" aria-hidden="true"><i></i><i></i><i></i></div><div class="sparks" aria-hidden="true">' + new Array(14).join('<span></span>') + '</div>'; }
  function marquee() {
    var t = ['Roblox Studio', 'Minecraft Education', 'Unity', 'Python', 'Protección infantil', 'Método VACI', 'Simuladores', 'Video demo', 'Prueba en vivo', 'Certificado verificable'];
    var fila = t.map(function (x) { return '<span>' + x + '</span>'; }).join('<i>✦</i>');
    return '<div class="marquee" aria-hidden="true"><div>' + fila + '<i>✦</i>' + fila + '<i>✦</i></div></div>';
  }
  function seccionMascotas() {
    var M = NUMarca.MASCOTAS;
    return '<section class="block mascots-block"><div class="wrap"><div class="eyebrow">El equipo Nuvika</div><h2 class="big">Cuatro mascotas, cuatro mundos. Te acompañan en toda la ruta.</h2><p class="muted" style="max-width:62ch">Cada curso tiene su mascota. La tuya te dice qué sigue, celebra cada etapa aprobada y te da pistas. El certificado, eso sí, te lo ganas tú.</p><div class="crew mt">' +
      NUMarca.ORDEN.map(function (k, i) { var m = M[k]; return '<div class="crew-card tilt" style="--mc:' + m.color + ';--mc2:' + m.color2 + ';--d:' + (i * 90) + 'ms"><div class="crew-img"><img class="float' + (i % 2 ? ' d2' : '') + '" src="' + NUMarca.pose(m, 1) + '" alt="' + esc(m.nombre) + '" loading="lazy"></div><div class="crew-tag">' + esc(m.cursoNombre) + '</div><h3>' + esc(m.nombre) + '</h3><div class="small muted">' + esc(m.especie) + '</div><p class="small mb0">«' + esc(m.frase) + '»</p></div>'; }).join('') +
      '</div></div></section>';
  }
  function seccionRecursos() {
    return '<section class="block" style="padding-top:0"><div class="wrap"><div class="eyebrow">Kit de bienvenida</div><h2 class="big">Todo lo que necesitas para arrancar, en un solo lugar.</h2><div class="grid g3 mt">' +
      recurso('💬', 'Guía para abrir Slack', 'Paso a paso para activar tu cuenta en el Slack de Nuvika cuando recibas tu invitación.', guiaSlack(), 'Abrir la guía') +
      recurso('🐍', 'Python: el viaje misterioso', 'Las seis misiones del curso de Python con Lila, tal como se presentan a las familias.', 'recursos/kit/python-viaje-misterioso.html', 'Ver presentación') +
      '</div><p class="small muted mt">El kit de ventas completo, con precios y comisiones, se abre desde el panel de cada asesor. No es público.</p></div></section>';
  }
  function guiaSlack(v) { return (v && v.recursos && v.recursos.guiaSlack) || 'recursos/guia-slack.html'; }
  function recurso(ic, t, d, href, cta, destacado) { return '<a class="card res' + (destacado ? ' hot' : '') + '" href="' + esc(href) + '" target="_blank" rel="noopener"><div class="ic">' + ic + '</div><h3>' + esc(t) + '</h3><p class="muted small">' + esc(d) + '</p><span class="go">' + esc(cta) + ' →</span></a>'; }
  function feat(ic, t, d) { return '<div class="card feature"><div class="ic">' + ic + '</div><h3>' + t + '</h3><p class="muted mb0">' + d + '</p></div>'; }

  // ============================================================ VERIFICACIÓN PÚBLICA
  function verificar(id) {
    document.title = 'Verificar certificado · Nuvika University';
    app.innerHTML = topbar() + '<div class="wrap"><div class="verify card"><div class="eyebrow">Verificación pública</div><h2>Verificar un certificado Nuvika</h2><p class="muted">Escribe el código que aparece en el certificado (por ejemplo, NUV-T-2026-ABC123).</p><form id="vf" class="copy"><input class="in" id="vid" placeholder="NUV-T-2026-…" value="' + esc(id || '') + '"><button class="btn primary">Verificar</button></form><div id="vres" class="mt"></div></div></div>' + footer();
    $('#vf').addEventListener('submit', function (e) { e.preventDefault(); var v = $('#vid').value.trim(); if (v) { history.replaceState(null, '', '?v=' + encodeURIComponent(v)); buscar(v); } });
    if (id) buscar(id);
    function buscar(v) {
      $('#vres').innerHTML = '<div class="spinner"></div>';
      API.llamar('verificar', { cert: v }).then(function (r) {
        if (!r.cert) { $('#vres').innerHTML = '<div class="notice bad"><b>No encontramos ese código.</b> Revisa que esté bien escrito.</div>'; return; }
        var c = r.cert;
        $('#vres').innerHTML = '<div class="notice ' + (r.valido ? 'ok' : 'bad') + '"><div class="big">' + (r.valido ? '✅' : '⛔') + '</div><h3>' + (r.valido ? 'Certificado válido' : 'Certificado revocado') + '</h3><p class="mb0"><b>' + esc(c.nombre) + '</b> · ' + esc(c.rutaNombre) + (c.cursoNombre ? ' · ' + esc(c.cursoNombre) : '') + '<br>Nivel: <b>' + esc(c.nivel) + '</b> · Índice Nuvika: <b>' + c.indice + '/100</b> · Emitido el ' + esc(c.fecha) + '</p></div>' + (r.valido ? '<p class="mt"><a class="btn ghost" href="?c=' + encodeURIComponent(c.id) + '">Ver certificado</a></p>' : '');
      }).catch(fail);
    }
  }

  // ============================================================ CANDIDATO
  function candidato() {
    S.token = qs.get('t');
    loading('Cargando tu ruta…');
    API.llamar('me', { token: S.token }).then(function (v) { S.vista = v; window.addEventListener('hashchange', route); route(); }).catch(function (e) {
      app.innerHTML = topbar() + '<div class="wrap"><div class="verify card"><div class="big">🔒</div><h2>No pudimos abrir tu ruta</h2><p class="muted">' + esc(e.message) + '</p><a class="btn ghost" href="' + esc(base()) + '">Ir al inicio</a></div></div>';
    });
  }

  function refrescar() { return API.llamar('me', { token: S.token }).then(function (v) { S.vista = v; return v; }); }

  function route() {
    detenerTimer();
    if (!S.vista) return;
    var h = location.hash.replace(/^#/, '').split('/');
    window.scrollTo(0, 0);
    if (h[0] === 'formacion') return vFormacion();
    if (h[0] === 'modulo') return vModulo(h[1]);
    if (h[0] === 'examen') return vExamenIntro(h[1]);
    if (h[0] === 'sims') return vSims();
    if (h[0] === 'sim') return vSim(h[1]);
    if (h[0] === 'entrega') return vEntrega(h[1]);
    if (h[0] === 'vivo') return vVivo(h[1]);
    if (h[0] === 'cert') return vCertPropio();
    if (h[0] === 'kit' && S.vista.persona.ruta === 'ventas') return vKit(h[1] || 'inicio');
    vPanel();
  }

  function head(v) {
    var p = v.persona, pr = v.progreso;
    var gm = mascota(v, 0);
    return '<div class="dash-head">' + aurora() + '<img class="dash-masc" src="' + NUMarca.pose(gm, 2) + '" alt="" aria-hidden="true"><div class="wrap row"><div class="ring" style="--v:' + pr.pct + '"><div><div><b data-count="' + pr.pct + '" data-suf="%">' + pr.pct + '%</b><span>de la ruta</span></div></div></div><div><div class="chip" style="background:rgba(255,255,255,.12);color:#a5f3fc">' + esc(p.rutaNombre) + (p.cursoNombre ? ' · ' + esc(p.cursoNombre) : '') + '</div><h1>Hola, ' + esc(p.nombre.split(' ')[0]) + '</h1><div class="sub">' + (v.cert ? 'Completaste tu certificación. ¡Te damos la bienvenida al equipo!' : 'Cada etapa se aprueba por separado. Avanza a tu ritmo, pero con todo.') + '</div></div><div class="kpis"><div class="kpi"><b>' + pr.aprobadas + '/' + pr.total + '</b><span>etapas aprobadas</span></div><div class="kpi"><b>' + (v.indice || '—') + '</b><span>Índice Nuvika</span></div></div></div></div>';
  }

  function vPanel() {
    var v = S.vista; document.title = 'Mi ruta · Nuvika University';
    var actualIdx = -1; v.etapas.some(function (e, i) { if (e.situacion !== 'aprobada') { actualIdx = i; return true; } return false; });
    var etapas = v.etapas.map(function (e, i) {
      var sit = SIT[e.situacion] || ['', e.situacion];
      var meta = [];
      if (e.puntaje != null && e.situacion === 'aprobada') meta.push('<span class="chip ok">' + e.puntaje + '/100</span>');
      if (e.situacion !== 'aprobada' && e.puntajeUltimo != null) meta.push('<span class="chip bad">Último intento: ' + e.puntajeUltimo + '</span>');
      if (e.tipo === 'examen') meta.push('<span class="chip grey">' + e.preguntas + ' preguntas · ' + e.minutos + ' min</span>');
      meta.push('<span class="chip grey">Mínimo ' + e.minimo + '</span>');
      if ((e.tipo === 'examen' || e.tipo === 'entrega' || e.tipo === 'vivo') && e.intentos) meta.push('<span class="chip grey">Intentos: ' + e.intentos + '/' + v.config.INTENTOS_MAX + '</span>');
      if (e.situacion === 'espera') meta.push('<span class="chip warn">Disponible: ' + fecha(e.disponibleEn, true) + '</span>');
      if (e.debiles && e.debiles.length && e.situacion !== 'aprobada') meta.push('<span class="chip warn">Repasa: ' + esc(e.debiles.join(', ')) + '</span>');
      var ic = { modulos: '📚', examen: '📝', simulador: '🧪', entrega: '🎥', vivo: '🎤' }[e.tipo] || (i + 1);
      return '<div class="stage ' + e.situacion + (i === actualIdx ? ' actual' : '') + '"><div class="num"><span class="ic-e">' + (e.situacion === 'aprobada' ? '✓' : ic) + '</span><small>' + (i + 1) + '</small>' + (i === actualIdx ? NUMarca.avatar(mascota(v, i), { cls: 'mini', pose: i }) : '') + '</div><div><h3>' + esc(e.nombre) + ' <span class="chip ' + sit[0] + '">' + sit[1] + '</span></h3><p>' + esc(e.desc) + '</p>' + (e.comentario && e.situacion !== 'aprobada' ? '<p class="mt small"><b>Comentario del evaluador:</b> ' + esc(e.comentario) + '</p>' : '') + '<div class="meta">' + meta.join('') + '</div></div><div class="act">' + accion(e) + '</div></div>';
    }).join('');
    var certBanner = v.cert ? '<div class="card" style="background:var(--grad);color:#fff;border:0;margin-bottom:16px"><div class="row-sb"><div><div class="small" style="opacity:.85;font-weight:800;letter-spacing:.12em;text-transform:uppercase">Certificado ' + esc(v.cert.nivel) + '</div><h2 style="margin:4px 0">¡Lo lograste! Índice Nuvika ' + v.cert.indice + '/100</h2><div class="small" style="opacity:.9">Código ' + esc(v.cert.id) + '</div></div><button class="btn" style="background:#fff;color:var(--ink)" data-act="go" data-h="#cert">Ver mi certificado</button></div></div>' : '';
    app.innerHTML = topbar('<span class="chip grey">' + esc(v.persona.id) + '</span>') + head(v) +
      '<div class="wrap dash-body"><div class="layout"><div>' + guia(v, actualIdx) + certBanner + '<div class="timeline">' + etapas + '</div></div><aside class="side">' + plazoPanel(v) + redesPanel(v) + insigniasPanel(v) + equipoPanel(v, actualIdx) + recursosPanel(v) + '<div class="card"><h3>Cómo se certifica</h3><ul class="check small"><li>Las etapas se desbloquean en orden y cada una se aprueba por separado.</li><li>Los exámenes eligen preguntas al azar y tienen tiempo. Si recargas, retomas el mismo intento.</li><li>Tienes ' + v.config.INTENTOS_MAX + ' intentos por etapa y ' + v.config.ESPERA_HORAS + ' h de espera tras un examen no aprobado.</li><li>Las preguntas de <b>línea roja</b> (protección infantil y veracidad) no admiten error.</li><li>Salir de la pestaña durante un examen queda registrado.</li></ul></div>' +
      '<div class="card"><h3>¿Necesitas ayuda?</h3><p class="muted small">Escríbele a tu entrenador o al soporte de la academia.</p><a class="btn ghost sm" href="' + esc(CFG.SOPORTE || 'https://t.me/nuvika_support') + '" target="_blank" rel="noopener">Soporte en Telegram</a></div>' +
      (API.DEMO && !v.cert ? '<div class="card"><h3>Atajo de demostración</h3><p class="muted small">Aprueba la etapa actual con 86 para ver las siguientes pantallas. No existe en la versión real.</p><button class="btn sm dark" id="demoAv">Aprobar etapa actual</button></div>' : '') +
      '</aside></div></div>' + footer();
    var d = $('#demoAv'); if (d) d.onclick = function () { API.llamar('demoAvanzar', { token: S.token }).then(refrescar).then(vPanel).catch(fail); };
    animarGuia(v, actualIdx);
    $$('[data-mas]').forEach(function (b) { b.onclick = function () { var m = NUMarca.MASCOTAS[b.getAttribute('data-mas')]; $$('[data-mas]').forEach(function (x) { x.classList.toggle('on', x === b); }); $('#eqDato').innerHTML = '<b>' + esc(m.nombre) + ':</b> ' + esc(m.dato); b.classList.remove('salta'); void b.offsetWidth; b.classList.add('salta'); }; });
    celebrar(v);
  }

  // Mascota guía: la del curso (Cuny, Mielita, Xochithl o Lila); en ventas se turnan por etapa.
  function mascota(v, idx) { return NUMarca.guiaDe(v.persona, idx); }
  function guia(v, idx) {
    var m = mascota(v, idx), e = idx >= 0 ? v.etapas[idx] : null, txt;
    if (v.cert) txt = '¡Certificado! Tu siguiente paso es activar tu cuenta de Slack: el equipo ya recibió el aviso y te llegará la invitación. Abre la guía de Slack para tenerlo listo.';
    else if (!e) txt = 'Todo en orden. Estamos emitiendo tu certificado.';
    else if (e.situacion === 'en_revision') txt = 'Tu entrega de «' + e.nombre + '» ya está con un entrenador. Te avisamos cuando tenga calificación.';
    else if (e.situacion === 'espera') txt = 'Respira y repasa lo que marcamos como débil. Podrás reintentar «' + e.nombre + '» el ' + fecha(e.disponibleEn, true) + '.';
    else if (e.tipo === 'modulos') txt = 'Empieza por la formación: módulos cortos con un mini quiz cada uno. Necesitas 80 o más en cada quiz para desbloquear lo siguiente.';
    else if (e.tipo === 'examen') txt = 'Sigue «' + e.nombre + '»: ' + e.preguntas + ' preguntas al azar en ' + e.minutos + ' minutos. Busca un lugar tranquilo y no salgas de la pestaña.';
    else if (e.tipo === 'entrega') txt = 'Sigue «' + e.nombre + '». Lee bien la consigna y revisa que tus enlaces se abran sin pedir permiso.';
    else if (e.tipo === 'simulador') txt = 'Toca practicar con casos reales. No hay respuesta mágica: piensa primero en el niño o en la familia.';
    else if (e.tipo === 'vivo') txt = v.examenFinal && v.examenFinal.reserva ? 'Tu examen final es el ' + hora(v.examenFinal.reserva.inicio) + '. Conéctate 5 minutos antes.' : 'Llegaste al examen final. Reserva un horario con tu evaluador y prepáralo como una clase de verdad.';
    else txt = 'Sigue «' + e.nombre + '». ¡Vas muy bien!';
    return '<div class="guia" style="--mc:' + m.color + ';--mc2:' + m.color2 + '"><button class="guia-m" id="guiaM" title="Tócame para una pista"><img class="float" src="' + NUMarca.pose(m, Math.max(0, idx)) + '" alt="' + esc(m.nombre) + '"></button><div class="bubble"><b>' + esc(m.nombre) + ' <small>· ' + esc(m.especie) + ' de ' + esc(m.cursoNombre) + '</small></b><span id="guiaT" data-t="' + esc(txt) + '">' + esc(txt) + '</span></div></div>';
  }
  /** Escribe el mensaje de la mascota letra a letra; al tocarla da un dato de su mundo. */
  function animarGuia(v, idx) {
    var t = $('#guiaT'), b = $('#guiaM'); if (!t) return;
    var quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function escribir(txt) {
      if (quieto) { t.textContent = txt; return; }
      clearInterval(t._tm); t.textContent = ''; t.classList.add('typing'); var k = 0;
      t._tm = setInterval(function () { k += 2; t.textContent = txt.slice(0, k); if (k >= txt.length) { clearInterval(t._tm); t.classList.remove('typing'); } }, 16);
    }
    escribir(t.getAttribute('data-t'));
    var m = mascota(v, idx), n = 0;
    if (b) b.onclick = function () {
      n++; var img = $('img', b); img.src = NUMarca.pose(m, idx + n); b.classList.remove('salta'); void b.offsetWidth; b.classList.add('salta');
      escribir(n % 2 ? m.dato : t.getAttribute('data-t'));
    };
  }
  function equipoPanel(v, idx) {
    var g = mascota(v, idx);
    return '<div class="card equipo"><h3>Tu equipo Nuvika</h3><div class="equipo-row">' + NUMarca.ORDEN.map(function (k, i) { var m = NUMarca.MASCOTAS[k]; return '<button class="eq' + (m.id === g.id ? ' on' : '') + '" data-mas="' + k + '" style="--d:' + (i * 120) + 'ms">' + NUMarca.avatar(m, { pose: 1 }) + '<b>' + esc(m.nombre) + '</b><small>' + esc(m.cursoNombre) + '</small></button>'; }).join('') + '</div><p class="small muted mb0 mt" id="eqDato">' + esc(g.nombre) + ' es tu guía. Toca a cualquiera para conocerlo.</p></div>';
  }
  function insigniasPanel(v) {
    var ic = { modulos: '📚', examen: '📝', simulador: '🧪', entrega: '🎥', vivo: '🎤' };
    return '<div class="card insignias"><div class="row-sb"><h3 class="mb0">Insignias</h3><span class="chip">' + v.progreso.aprobadas + '/' + v.progreso.total + '</span></div><div class="ins-row mt">' + v.etapas.map(function (e) { var ok = e.situacion === 'aprobada'; return '<div class="ins' + (ok ? ' ok' : '') + '" title="' + esc(e.nombre) + (ok ? ' · aprobada con ' + e.puntaje : ' · por ganar') + '"><span>' + (ic[e.tipo] || '★') + '</span></div>'; }).join('') + (v.cert ? '<div class="ins ok cert" title="Certificado"><span>🏆</span></div>' : '<div class="ins" title="Certificado"><span>🏆</span></div>') + '</div></div>';
  }
  function plazoPanel(v) {
    var pl = v.plazo; if (!pl) return '';
    var ef = v.examenFinal, cita = ef && ef.reserva && ef.situacion !== 'aprobada';
    return '<div class="card plazo ' + pl.color + '"><div class="row-sb"><h3 class="mb0">Tu plazo</h3>' + luz(pl) + '</div>' +
      (pl.color === 'azul' ? '<p class="small muted mb0 mt">Completaste tu ruta a tiempo.</p>' :
        '<div class="semaforo-bar mt"><i style="width:' + pl.usado + '%"></i></div><p class="small mb0 mt"><b>' + esc(pl.texto) + '</b> · fecha límite ' + fecha(pl.limite) + '</p>') +
      (v.entrenador ? '<p class="small muted mb0 mt">Tu entrenador: <b>' + esc(v.entrenador) + '</b></p>' : '') +
      (cita ? '<div class="notice ok mt small"><b>Examen final:</b> ' + esc(hora(cita.inicio)) + '<br><a href="#vivo/' + esc(ef.etapa) + '" data-act="go" data-h="#vivo/' + esc(ef.etapa) + '">Ver mi cita</a></div>' : '') + '</div>';
  }
  // ------------------------------------------------------------ redes sociales (recomendado, no obligatorio)
  var ICONO_RED = {
    instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.3" cy="6.7" r="1.3" fill="currentColor"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M14 3c.6 2.8 2.6 4.6 5.5 4.8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.4A21 21 0 0 0 15.3 4c-2.4 0-4 1.4-4 4.1v2.4H8.7v3h2.6V21z" fill="currentColor"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="9" width="3.2" height="11" fill="currentColor"/><circle cx="5.6" cy="5.6" r="1.9" fill="currentColor"/><path d="M10 9h3v1.6c.6-1 1.8-1.9 3.6-1.9 3 0 3.6 2 3.6 4.6V20H17v-5.9c0-1.4-.1-2.9-1.9-2.9s-2.1 1.4-2.1 2.8V20H10z" fill="currentColor"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5.5" width="19" height="13" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 9l5 3-5 3z" fill="currentColor"/></svg>',
    web: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>'
  };
  function redes() { return (CFG.REDES || []).filter(function (r) { return r && /^https:\/\//.test(r.url || ''); }); }
  function redesVistas(pid) { try { return JSON.parse(localStorage.getItem('nu2_redes_' + pid) || '{}'); } catch (e) { return {}; } }
  function redesPanel(v) {
    var lista = redes(); if (!lista.length) return '';
    var vistas = redesVistas(v.persona.id), n = lista.filter(function (r) { return vistas[r.tipo]; }).length, todas = n === lista.length;
    var por = v.persona.ruta === 'ventas'
      ? 'Muchas familias revisan nuestras redes antes de inscribirse. Conocerlas te da ejemplos reales para tus conversaciones.'
      : 'Ahí publicamos los proyectos de los estudiantes, las novedades de los cursos y las convocatorias del equipo.';
    return '<div class="card redes' + (todas ? ' listo' : '') + '" id="redesCard"><div class="row-sb"><h3 class="mb0">📣 Síguenos en redes</h3><span class="chip ' + (todas ? 'ok' : 'grey') + '">' + (todas ? '¡Gracias!' : 'Recomendado') + '</span></div>' +
      '<p class="small muted mt">No es obligatorio, pero sí muy importante para nosotros. ' + por + '</p>' +
      '<div class="red-list">' + lista.map(function (r) {
        var ok = !!vistas[r.tipo];
        return '<a class="red red-' + esc(r.tipo) + (ok ? ' ok' : '') + '" href="' + esc(r.url) + '" target="_blank" rel="noopener" data-red="' + esc(r.tipo) + '"><span class="red-ic">' + (ICONO_RED[r.tipo] || ICONO_RED.web) + '</span><span class="red-t"><b>' + esc(r.nombre) + '</b><small>' + esc(r.usuario || '') + '</small></span><span class="red-cta">' + (ok ? '✓ Visitado' : (r.tipo === 'web' ? 'Visitar' : 'Seguir')) + '</span></a>';
      }).join('') + '</div>' +
      (todas ? '<p class="small mb0 mt"><b>💜 ¡Ya eres parte de la comunidad Nuvika!</b> Comparte lo que te guste: también suma.</p>' : '<div class="red-bar mt"><i style="width:' + Math.round(n * 100 / lista.length) + '%"></i></div><p class="small muted mb0">' + n + ' de ' + lista.length + ' visitadas</p>') + '</div>';
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[data-red]'); if (!a || !S.vista || !S.vista.persona) return;
    var pid = S.vista.persona.id, vistas = redesVistas(pid);
    vistas[a.getAttribute('data-red')] = Date.now();
    try { localStorage.setItem('nu2_redes_' + pid, JSON.stringify(vistas)); } catch (e) { }
    setTimeout(function () {
      var card = document.getElementById('redesCard'); if (!card) return;
      var tmp = document.createElement('div'); tmp.innerHTML = redesPanel(S.vista); card.parentNode.replaceChild(tmp.firstChild, card);
      if (redes().every(function (r) { return redesVistas(pid)[r.tipo]; }) && window.NUFx) NUFx.confeti(120);
    }, 400);
  });
  function redesFooter() {
    return redes().map(function (r) { return '<a class="foot-red" href="' + esc(r.url) + '" target="_blank" rel="noopener" title="' + esc(r.nombre) + '" aria-label="' + esc(r.nombre) + '">' + (ICONO_RED[r.tipo] || ICONO_RED.web) + '</a>'; }).join('');
  }
  function recursosPanel(v) {
    var items = [];
    items.push(['💬', 'Guía para abrir Slack', guiaSlack(v), !!v.cert]);
    if (v.persona.ruta === 'ventas') {
      items.push(['🧰', 'Kit de ventas completo (interno)', '#kit', false, true]);
      items.push(['🐍', 'Python: el viaje misterioso', 'recursos/kit/python-viaje-misterioso.html', false]);
    } else if (v.persona.curso === 'unity') items.push(['🎮', 'Así presentamos Unity a las familias', 'recursos/kit/unity-familias.html', false]);
    else if (v.persona.curso === 'python') items.push(['🐍', 'Así presentamos Python a las familias', 'recursos/kit/python-viaje-misterioso.html', false]);
    return '<div class="card recursos"><h3>Tus recursos</h3>' + items.map(function (x) { return '<a class="rlink' + (x[3] ? ' hot' : '') + (x[4] ? ' kit' : '') + '" href="' + esc(x[2]) + '"' + (x[4] ? '' : ' target="_blank" rel="noopener"') + '><span class="ic">' + x[0] + '</span><span>' + esc(x[1]) + (x[3] ? '<small>Tu siguiente paso</small>' : '') + (x[4] ? '<small>Precios, comisiones, guiones y manuales. Ya está cargado aquí.</small>' : '') + '</span></a>'; }).join('') + '</div>';
  }
  // Confeti cuando hay una etapa aprobada nueva desde la última visita.
  function celebrar(v) {
    if (!window.NUFx) return;
    var k = 'nu2_vistas_' + v.persona.id, antes = Number(localStorage.getItem(k) || -1), ahora = v.progreso.aprobadas + (v.cert ? 1 : 0);
    localStorage.setItem(k, ahora);
    if (antes >= 0 && ahora > antes) setTimeout(function () { NUFx.confeti(); }, 250);
  }

  function accion(e) {
    if (e.situacion === 'aprobada' || e.situacion === 'bloqueada' || e.situacion === 'agotada' || e.situacion === 'espera') {
      if (e.situacion === 'aprobada' && e.tipo === 'modulos') return '<button class="btn sm ghost" data-act="go" data-h="#formacion">Repasar</button>';
      return '';
    }
    if (e.situacion === 'en_revision') return '<button class="btn sm ghost" data-act="go" data-h="#entrega/' + e.id + '">Ver mi entrega</button>';
    var map = { modulos: ['#formacion', 'Continuar formación'], examen: ['#examen/' + e.id, 'Presentar examen'], simulador: ['#sims', 'Abrir simulador'], entrega: ['#entrega/' + e.id, 'Enviar entrega'], vivo: ['#vivo/' + e.id, S.vista.examenFinal && S.vista.examenFinal.reserva ? 'Ver mi cita' : 'Reservar examen final'] };
    var m = map[e.tipo]; return '<button class="btn primary" data-act="go" data-h="' + m[0] + '">' + m[1] + ' →</button>';
  }

  function volver(txt, h) { return '<button class="back" data-act="go" data-h="' + (h || '#') + '">← ' + esc(txt || 'Volver a mi ruta') + '</button>'; }

  // ------------------------------------------------------------ formación
  function vFormacion() {
    var v = S.vista; var et = v.etapas[0];
    var hechos = v.modulos.filter(function (m) { return m.aprobado; }).length;
    app.innerHTML = topbar() + '<div class="wrap">' + volver() + '<div class="row-sb"><div><div class="eyebrow">Etapa 1</div><h2>' + esc(et.nombre) + '</h2><p class="muted">Lee cada módulo y aprueba su mini quiz con ' + et.minimo + ' o más. Los marcados como línea roja son la base de los exámenes.</p></div><span class="chip ' + (hechos === v.modulos.length ? 'ok' : '') + '">' + hechos + '/' + v.modulos.length + ' módulos</span></div><div class="mods mt">' +
      v.modulos.map(function (m) {
        var mm = K.modulo(m.id), mas = mm && mm.curso ? NUMarca.porCurso(mm.curso) : null, nv = m.videos || 0, nvv = (m.videosVistos || []).length;
        return '<button class="mod" data-act="go" data-h="#modulo/' + m.id + '">' + (mas ? NUMarca.avatar(mas, { cls: 'peek', pose: 1 }) : '') + '<div class="ic">' + m.icono + '</div><h3>' + esc(m.titulo) + '</h3><p class="muted small mb0">' + esc(m.resumen) + '</p><div class="foot"><span class="chip grey">' + m.minutos + ' min</span>' + (nv ? '<span class="chip vid" title="Videos obligatorios vistos">▶ ' + nvv + '/' + nv + '</span>' : '') + (m.critico ? '<span class="chip bad">Línea roja</span>' : '') + (m.aprobado ? '<span class="chip ok">✓ ' + m.puntaje + '</span>' : m.intentos ? '<span class="chip warn">' + m.puntaje + ' · repetir</span>' : '<span class="chip">Pendiente</span>') + '</div></button>';
      }).join('') + '</div></div>' + footer();
  }

  // ------------------------------------------------------------ videos obligatorios con pausas
  // El video se ve completo: no se puede adelantar más allá de lo ya visto y se detiene
  // en cada pausa con una pregunta. Si la respuesta es incorrecta se muestra la pista y
  // se vuelve a ver ese tramo. Al terminar, el servidor revisa las respuestas y lo registra.
  var ytCarga = null;
  function cargarYT() {
    if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
    if (ytCarga) return ytCarga;
    ytCarga = new Promise(function (ok, ko) {
      var prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () { if (prev) try { prev(); } catch (e) { } ok(window.YT); };
      var s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.async = true;
      s.onerror = function () { ytCarga = null; ko(new Error('yt')); };
      document.head.appendChild(s);
      setTimeout(function () { if (!(window.YT && window.YT.Player)) { ytCarga = null; ko(new Error('yt')); } }, 15000);
    });
    return ytCarga;
  }
  function mmss(s) { s = Math.max(0, Math.round(s)); var m = Math.floor(s / 60), r = s % 60; return m + ':' + (r < 10 ? '0' : '') + r; }

  function videosHtml(m, est) {
    var vids = m.videos || []; if (!vids.length) return '';
    var vistos = est.videosVistos || [];
    return vids.map(function (vd, i) {
      var hecho = vistos.indexOf(vd.id) >= 0;
      var url = 'https://www.youtube.com/watch?v=' + vd.id + (vd.inicio ? '&t=' + vd.inicio + 's' : '');
      return '<div class="card mt video-card' + (hecho ? ' hecho' : '') + '" data-vi="' + i + '"><div class="row-sb"><div><div class="eyebrow">Video obligatorio ' + (i + 1) + ' de ' + vids.length + ' · ' + vd.minutos + ' min · ' + vd.pausas.length + ' pausas con pregunta</div><h2 class="mb0">▶ ' + esc(vd.titulo) + '</h2><div class="small muted">' + esc(vd.canal) + '</div></div><span class="chip ' + (hecho ? 'ok' : 'warn') + ' vstate">' + (hecho ? '✓ Completado' : 'Pendiente') + '</span></div>' +
        '<div class="notice mt small"><b>Mientras lo ves:</b> ' + vd.observa + '</div>' +
        '<div class="vp mt"><div class="vp-box"><button class="yt vp-start" style="background-image:url(https://i.ytimg.com/vi/' + esc(vd.id) + '/hqdefault.jpg)" aria-label="Reproducir video"><span class="yt-play">▶</span></button><div class="vp-q hidden"></div></div>' +
        '<div class="vp-bar"><i class="vp-fill"></i>' + vd.pausas.map(function (pz, k) { return '<b class="vp-mark" data-k="' + k + '" style="left:' + (pz.en * 100) + '%" title="Pregunta ' + (k + 1) + '"></b>'; }).join('') + '</div>' +
        '<div class="row-sb small muted"><span class="vp-msg">' + (hecho ? 'Ya lo completaste. Puedes volver a verlo cuando quieras.' : 'Debes verlo completo: no se puede adelantar y se detiene para preguntarte.') + '</span>' + (hecho ? '<a href="' + esc(url) + '" target="_blank" rel="noopener" class="small">Abrir en YouTube ↗</a>' : '') + '</div></div></div>';
    }).join('');
  }

  function enlazarVideos(m, est, alCompletar) {
    var vids = m.videos || []; var vistos = (est.videosVistos || []).slice();
    $$('.video-card[data-vi]').forEach(function (card) {
      var vd = vids[Number(card.getAttribute('data-vi'))]; if (!vd) return;
      var hecho = vistos.indexOf(vd.id) >= 0;
      var box = $('.vp-box', card), qbox = $('.vp-q', card), fill = $('.vp-fill', card), msg = $('.vp-msg', card);
      var ini = vd.inicio || 0, fin = vd.fin || 0, max = ini, resp = [], hechas = {}, player = null, timer = null, preguntando = false, enviando = false, ultimo = 0, sonando = false, sinVideo = false;
      // Si YouTube ya no tiene el video (borrado, privado o sin permiso de inserción), la persona
      // no queda bloqueada: responde las preguntas de las pausas con la guía del módulo.
      function siguienteSinVideo() {
        for (var k = 0; k < vd.pausas.length; k++) if (!hechas[k]) return preguntar(k);
        terminar();
      }
      function modoSinVideo() {
        if (sinVideo || hecho) return; sinVideo = true; clearInterval(timer); try { player.destroy(); } catch (e) { }
        Array.prototype.slice.call(box.children).forEach(function (el) { if (!el.classList.contains('vp-q')) el.remove(); });
        box.classList.add('sin-video');
        msg.innerHTML = '<b>Este video ya no está disponible en YouTube.</b> No te preocupes: responde las ' + vd.pausas.length + ' preguntas con lo que aprendiste en el módulo y podrás seguir.';
        siguienteSinVideo();
      }
      function dur() { return Math.max(1, fin - ini); }
      function tPausa(k) { return ini + vd.pausas[k].en * dur(); }
      function marcar() { $$('.vp-mark', card).forEach(function (b) { b.classList.toggle('ok', !!hechas[b.getAttribute('data-k')]); }); }
      function preguntar(k) {
        preguntando = true; try { if (player) player.pauseVideo(); } catch (e) { }
        if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen();
        var pz = vd.pausas[k];
        qbox.innerHTML = '<div class="vp-qin"><div class="eyebrow">Pausa ' + (k + 1) + ' de ' + vd.pausas.length + ' · responde para continuar</div><div class="stem">' + esc(pz.q) + '</div>' +
          pz.o.map(function (o, j) { return '<button class="opt" data-j="' + j + '"><span class="l">' + LETRAS[j] + '</span><span>' + esc(o) + '</span></button>'; }).join('') + '<div class="vp-exp small hidden"></div></div>';
        qbox.classList.remove('hidden'); box.classList.add('preg');
        $$('.opt', qbox).forEach(function (b) { b.onclick = function () {
          var j = Number(b.getAttribute('data-j'));
          $$('.opt', qbox).forEach(function (x) { x.disabled = true; });
          var ex = $('.vp-exp', qbox); ex.classList.remove('hidden');
          if (j === pz.c) {
            b.classList.add('right'); hechas[k] = true; resp[k] = j; marcar();
            ex.className = 'vp-exp small ok'; ex.innerHTML = '<b>¡Correcto!</b> ' + esc(pz.e || '') + '<div class="mt"><button class="btn primary sm vp-go">Continuar el video ▶</button></div>';
            $('.vp-go', qbox).onclick = function () { qbox.classList.add('hidden'); box.classList.remove('preg'); preguntando = false; if (sinVideo) return siguienteSinVideo(); player.playVideo(); };
            if (sinVideo) $('.vp-go', qbox).textContent = 'Siguiente ▶';
            if (window.NUFx) NUFx.confeti(30);
          } else {
            b.classList.add('wrong');
            var desde = k > 0 ? tPausa(k - 1) : ini;
            ex.className = 'vp-exp small bad'; ex.innerHTML = '<b>No es correcto.</b> Pista: ' + esc(pz.e || 'vuelve a ver el tramo con atención.') + '<div class="mt"><button class="btn primary sm vp-back">Volver a ver desde ' + mmss(desde - ini) + ' ↺</button></div>';
            $('.vp-back', qbox).onclick = function () { qbox.classList.add('hidden'); box.classList.remove('preg'); preguntando = false; if (sinVideo) return preguntar(k); max = desde; player.seekTo(desde, true); player.playVideo(); };
            if (sinVideo) $('.vp-back', qbox).textContent = 'Intentar de nuevo ↺';
          }
        }; });
      }
      function terminar() {
        if (hecho || enviando) return;
        var faltan = vd.pausas.filter(function (_, k) { return !hechas[k]; }).length;
        if (faltan) return;
        enviando = true; msg.textContent = 'Guardando…';
        API.llamar('videoVisto', { token: S.token, modulo: m.id, video: vd.id, respuestas: resp }).then(function (r) {
          hecho = true; enviando = false; S.vista = r.vista; vistos.push(vd.id);
          card.classList.add('hecho'); var st = $('.vstate', card); st.className = 'chip ok vstate'; st.textContent = '✓ Completado';
          msg.textContent = '¡Video completado! Puedes volver a verlo cuando quieras.';
          toast('Video completado.');
          alCompletar(vistos);
        }).catch(function (e) { enviando = false; msg.textContent = 'No se pudo guardar. Revisa tu conexión: se reintentará al terminar de nuevo.'; fail(e); });
      }
      function tick() {
        if (!document.body.contains(card)) { clearInterval(timer); try { player.destroy(); } catch (e) { } return; }
        if (!player || !player.getCurrentTime) return;
        var t = player.getCurrentTime() || 0;
        if (!fin) { var d = player.getDuration && player.getDuration(); if (d) fin = vd.fin || d; else return; }
        // cuánto pudo avanzar de verdad desde la última revisión (sirve aunque el navegador
        // revise con menos frecuencia, por ejemplo con la pestaña en segundo plano)
        var ahora = Date.now(), margen = (sonando && ultimo ? (ahora - ultimo) / 1000 * (window.__vpVel || 1.6) : 0) + 2.5;
        ultimo = ahora; try { sonando = player.getPlayerState() === 1; } catch (e) { sonando = false; }
        if (!hecho) {
          if (t > max + margen) { player.seekTo(max, true); msg.textContent = 'Este video no se puede adelantar: lo verás completo.'; return; }
          if (t < ini - 1) { player.seekTo(ini, true); return; }
          if (t > max) max = t;
          try { if (player.getPlaybackRate && player.getPlaybackRate() > 1.5) player.setPlaybackRate(1.5); } catch (e) { }
          if (!preguntando) for (var k = 0; k < vd.pausas.length; k++) { if (!hechas[k] && t >= tPausa(k)) { preguntar(k); break; } }
          if (!preguntando && t >= fin - 1.5) terminar();
        }
        fill.style.width = Math.min(100, Math.max(0, ((hecho ? t : max) - ini) / dur() * 100)) + '%';
      }
      $('.vp-start', card).onclick = function () {
        var holder = document.createElement('div'); holder.className = 'vp-frame';
        this.replaceWith(holder); msg.textContent = 'Cargando el video…';
        cargarYT().then(function (YT) {
          var pv = { rel: 0, modestbranding: 1, playsinline: 1, fs: 0, autoplay: 1, start: ini, iv_load_policy: 3 };
          if (vd.fin) pv.end = vd.fin;
          player = new YT.Player(holder, { host: 'https://www.youtube-nocookie.com', videoId: vd.id, playerVars: pv, events: {
            onReady: function () { msg.textContent = hecho ? 'Ya lo completaste. Puedes volver a verlo cuando quieras.' : 'Debes verlo completo: no se puede adelantar y se detiene para preguntarte.'; try { player.playVideo(); } catch (e) { } },
            onStateChange: function (ev) { if (ev.data === 0 && !hecho) { if (!preguntando) for (var k = 0; k < vd.pausas.length; k++) { if (!hechas[k]) { preguntar(k); return; } } terminar(); } },
            onError: function (ev) { if (ev && (ev.data === 100 || ev.data === 101 || ev.data === 150 || ev.data === 2)) modoSinVideo(); else msg.textContent = 'YouTube no pudo reproducir este video. Recarga la página o avísale a tu entrenador.'; }
          } });
          timer = setInterval(tick, 400);
        }).catch(function () {
          msg.innerHTML = 'No se pudo cargar el reproductor de YouTube. Revisa tu conexión o desactiva el bloqueador de anuncios para este sitio y vuelve a intentarlo.';
          var b = document.createElement('button'); b.className = 'btn ghost sm'; b.textContent = 'Reintentar'; b.onclick = function () { vModulo(m.id); }; msg.appendChild(document.createTextNode(' ')); msg.appendChild(b);
        });
      };
    });
  }
  function vModulo(id) {
    var m = K.modulo(id); if (!m) return go('#formacion');
    var est = S.vista.modulos.filter(function (x) { return x.id === id; })[0] || {};
    var resp = {};
    var pend = est.aprobado ? 0 : (m.videos || []).filter(function (v) { return (est.videosVistos || []).indexOf(v.id) < 0; }).length;
    app.innerHTML = topbar() + '<div class="wrap"><div class="reader">' + volver('Volver a la formación', '#formacion') + '<div class="card"><div class="row-sb"><div><div class="eyebrow">' + m.minutos + ' minutos de lectura</div><h2>' + m.icono + ' ' + esc(m.titulo) + '</h2></div>' + (m.critico ? '<span class="chip bad">Línea roja</span>' : '') + '</div><p class="muted">' + esc(m.resumen) + '</p>' +
      m.secciones.map(function (s) { return '<div class="sec"><h3>' + esc(s.t) + '</h3>' + s.html + '</div>'; }).join('') + '</div>' + videosHtml(m, est) +
      '<div class="card mt quiz-card' + (pend ? ' locked' : '') + '"><div class="quiz-lock' + (pend ? '' : ' hidden') + '">🔒 Completa ' + (pend === 1 ? 'el video' : 'los ' + pend + ' videos') + ' de arriba, respondiendo sus pausas, para desbloquear el mini quiz.</div><div class="row-sb"><h2 class="mb0">Mini quiz</h2>' + (est.aprobado ? '<span class="chip ok">Aprobado con ' + est.puntaje + '</span>' : '') + '</div><p class="muted">Necesitas 80 o más. Puedes repetirlo.</p><div id="quiz">' +
      m.quiz.map(function (q, i) { return '<div class="q" data-i="' + i + '"><div class="stem">' + (i + 1) + '. ' + esc(q.q) + '</div>' + q.o.map(function (o, k) { return '<button class="opt" data-k="' + k + '"><span class="l">' + LETRAS[k] + '</span><span>' + esc(o) + '</span></button>'; }).join('') + '<div class="exp small muted hidden"></div></div>'; }).join('') +
      '</div><div class="row-sb mt"><span id="qmsg" class="muted small"></span><button class="btn primary" id="qsend">Calificar</button></div></div></div></div>' + footer();
    enlazarVideos(m, est, function (vistos) {
      var faltan = (m.videos || []).filter(function (v) { return vistos.indexOf(v.id) < 0; }).length;
      if (!faltan) { var qc = $('.quiz-card'); qc.classList.remove('locked'); $('.quiz-lock', qc).classList.add('hidden'); toast('¡Videos completos! Ya puedes presentar el mini quiz.'); }
    });
    $$('#quiz .q').forEach(function (qe) {
      $$('.opt', qe).forEach(function (b) { b.onclick = function () { $$('.opt', qe).forEach(function (x) { x.classList.remove('sel'); }); b.classList.add('sel'); resp[qe.getAttribute('data-i')] = Number(b.getAttribute('data-k')); }; });
    });
    $('#qsend').onclick = function () {
      if (Object.keys(resp).length < m.quiz.length) { $('#qmsg').textContent = 'Responde todas las preguntas.'; return; }
      this.disabled = true;
      API.llamar('modulo', { token: S.token, modulo: id, respuestas: resp }).then(function (r) {
        S.vista = r.vista;
        $$('#quiz .q').forEach(function (qe, i) {
          var q = m.quiz[i]; var el = resp[i];
          // Retroalimentación formativa: siempre se explica el porqué. Si aún no apruebas,
          // las que fallaste muestran una pista (no la respuesta) para que vuelvas a pensarlas.
          var ver = r.aprobado || r.ya;
          $$('.opt', qe).forEach(function (b, k) { b.disabled = true; if (k === el) b.classList.add(k === q.c ? 'right' : 'wrong'); else if (ver && k === q.c) b.classList.add('right'); });
          var ex = $('.exp', qe); ex.className = 'exp small fb ' + (el === q.c ? 'ok' : 'bad');
          ex.innerHTML = el === q.c ? '<b>✓ Bien.</b> ' + esc(q.e || '') : ver ? '<b>✗ La respuesta correcta es ' + LETRAS[q.c] + '.</b> ' + esc(q.e || '') : '<b>✗ Aún no.</b> Pista: ' + esc(q.e || 'vuelve a leer la sección relacionada.');
        });
        if (r.ya) { toast('Tu formación ya estaba aprobada.'); }
        else if (r.aprobado) toast('¡Aprobado con ' + r.puntaje + '!' + (r.completo ? ' Completaste la formación.' : ''));
        else toast('Obtuviste ' + r.puntaje + '. Repasa y vuelve a intentarlo.', true);
        $('#qsend').disabled = false; $('#qsend').textContent = r.completo ? 'Ir a mi ruta' : 'Volver a la formación';
        $('#qsend').onclick = function () { go(r.completo ? '#' : '#formacion'); };
        if (!r.aprobado) { var again = document.createElement('button'); again.className = 'btn ghost'; again.textContent = 'Reintentar'; again.onclick = function () { vModulo(id); }; $('#qsend').parentNode.insertBefore(again, $('#qsend')); }
      }).catch(function (e) { fail(e); $('#qsend').disabled = false; });
    };
  }

  // ------------------------------------------------------------ examen
  function vExamenIntro(id) {
    var e = S.vista.etapas.filter(function (x) { return x.id === id; })[0]; if (!e) return go('#');
    var ok = e.situacion === 'disponible';
    app.innerHTML = topbar() + '<div class="wrap"><div class="exam">' + volver() + '<div class="card"><div class="eyebrow">Examen de certificación</div><h2>' + esc(e.nombre) + '</h2><p class="muted">' + esc(e.desc) + '</p><div class="grid g3 mt"><div class="kpi"><b>' + e.preguntas + '</b><span>preguntas al azar</span></div><div class="kpi"><b>' + e.minutos + ' min</b><span>tiempo límite</span></div><div class="kpi"><b>' + e.minimo + '/100</b><span>para aprobar</span></div></div>' +
      '<div class="notice warn mt"><b>Antes de empezar</b><ul class="small" style="margin:6px 0 0;padding-left:18px"><li>El cronómetro corre en el servidor: si cierras o recargas, retomas el mismo intento con el tiempo que quede.</li><li>Las preguntas con punto rojo son de <b>línea roja</b>: si fallas una, la etapa no se aprueba aunque tengas buen puntaje.</li><li>Salir de esta pestaña queda registrado y lo ve tu entrenador.</li><li>Al terminar verás tu puntaje por tema, las preguntas que fallaste con una explicación y tu plan de repaso (sin las respuestas correctas).</li><li>Intentos usados: ' + e.intentos + ' de ' + S.vista.config.INTENTOS_MAX + '.</li></ul></div>' +
      (ok ? '<label class="f" style="display:flex;gap:10px;align-items:center;font-weight:600"><input type="checkbox" id="acepto"> Respondo solo, sin ayuda de otra persona ni de herramientas externas.</label><div class="row-sb mt"><span></span><button class="btn primary" id="go" disabled>Comenzar examen</button></div>' : '<div class="notice bad mt">' + esc((SIT[e.situacion] || [0, e.situacion])[1]) + (e.disponibleEn ? ' · disponible ' + fecha(e.disponibleEn, true) : '') + '</div>') +
      '</div></div></div>' + footer();
    if (!ok) return;
    $('#acepto').onchange = function () { $('#go').disabled = !this.checked; };
    $('#go').onclick = function () {
      this.disabled = true;
      API.llamar('iniciarExamen', { token: S.token, etapa: id }).then(vExamen).catch(function (err) { fail(err); refrescar().then(route); });
    };
  }

  function detenerTimer() { if (S.timer) { clearInterval(S.timer); S.timer = null; } document.removeEventListener('visibilitychange', onVis); window.onbeforeunload = null; }
  function onVis() { if (document.hidden && S.examen) { S.examen.salidas++; S.examen.dirty = true; var w = $('#integ'); if (w) { w.classList.remove('hidden'); w.textContent = 'Saliste de la pestaña del examen ' + S.examen.salidas + ' ' + (S.examen.salidas === 1 ? 'vez' : 'veces') + '. Queda registrado.'; } } }

  function vExamen(it) {
    var desfase = Date.now() - it.ahora; // reloj del servidor vs. local
    S.examen = { it: it, resp: {}, i: 0, salidas: 0, dirty: false, limite: it.limite + desfase, enviando: false };
    if (it.retomado) toast('Retomaste tu intento en curso.');
    app.innerHTML = topbar() + '<div class="wrap"><div class="exam noselect"><div class="exam-bar"><div><div class="small muted">' + esc(it.nombre) + '</div><div class="timer" id="tm">--:--</div></div><div class="bar"><i id="pb" style="width:0"></i></div><span class="small muted" id="cnt">0/' + it.preguntas.length + '</span><button class="btn primary sm" id="send">Enviar</button></div><div id="integ" class="integrity hidden"></div><div id="qbox"></div><div class="row-sb"><button class="btn ghost" id="prev">← Anterior</button><button class="btn ghost" id="next">Siguiente →</button></div><div class="navq" id="nav"></div></div></div>';
    document.addEventListener('visibilitychange', onVis);
    window.onbeforeunload = function () { return 'Tu examen sigue en curso.'; };
    document.addEventListener('copy', bloquear); document.addEventListener('contextmenu', bloquear);
    pintarPregunta(); pintarNav();
    $('#prev').onclick = function () { if (S.examen.i > 0) { S.examen.i--; pintarPregunta(); pintarNav(); } };
    $('#next').onclick = function () { if (S.examen.i < it.preguntas.length - 1) { S.examen.i++; pintarPregunta(); pintarNav(); } };
    $('#send').onclick = function () {
      var faltan = it.preguntas.length - Object.keys(S.examen.resp).length;
      if (!confirm(faltan ? 'Te faltan ' + faltan + ' preguntas sin responder. ¿Enviar de todas formas?' : '¿Enviar el examen? No podrás cambiar tus respuestas.')) return;
      enviarExamen(false);
    };
    var ultimoGuardado = Date.now();
    S.timer = setInterval(function () {
      var resta = Math.max(0, S.examen.limite - Date.now());
      var m = Math.floor(resta / 60000), s = Math.floor(resta % 60000 / 1000);
      var tm = $('#tm'); if (tm) { tm.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; tm.classList.toggle('low', resta < 120000); }
      if (resta <= 0) { enviarExamen(true); return; }
      if (S.examen.dirty && Date.now() - ultimoGuardado > 20000) { ultimoGuardado = Date.now(); S.examen.dirty = false; API.llamar('guardarRespuestas', { token: S.token, intento: it.intento, respuestas: S.examen.resp, salidas: S.examen.salidas }).catch(function () { }); }
    }, 500);
  }
  function bloquear(e) { if (S.examen) e.preventDefault(); }

  function pintarPregunta() {
    var ex = S.examen, it = ex.it, q = it.preguntas[ex.i];
    $('#qbox').innerHTML = '<div class="q"><div class="row-sb"><span class="chip grey">Pregunta ' + (ex.i + 1) + ' de ' + it.preguntas.length + '</span>' + (q.critica ? '<span class="chip bad">Línea roja</span>' : '') + '</div><div class="stem mt">' + rich(q.q) + '</div>' + (q.code ? '<pre class="code">' + esc(q.code) + '</pre>' : '') +
      q.o.map(function (o, k) { return '<button class="opt' + (ex.resp[q.id] === k ? ' sel' : '') + '" data-k="' + k + '"><span class="l">' + LETRAS[k] + '</span><span>' + rich(o) + '</span></button>'; }).join('') + '</div>';
    $$('#qbox .opt').forEach(function (b) {
      b.onclick = function () {
        ex.resp[q.id] = Number(b.getAttribute('data-k')); ex.dirty = true;
        $$('#qbox .opt').forEach(function (x) { x.classList.remove('sel'); }); b.classList.add('sel');
        pintarNav();
        setTimeout(function () { if (ex.i < it.preguntas.length - 1 && S.examen === ex) { ex.i++; pintarPregunta(); pintarNav(); } }, 260);
      };
    });
    $('#prev').disabled = ex.i === 0; $('#next').disabled = ex.i === it.preguntas.length - 1;
  }
  function pintarNav() {
    var ex = S.examen, it = ex.it, n = Object.keys(ex.resp).length;
    $('#nav').innerHTML = it.preguntas.map(function (q, i) { return '<button class="' + (ex.resp[q.id] !== undefined ? 'done ' : '') + (i === ex.i ? 'cur ' : '') + (q.critica ? 'crit' : '') + '" data-i="' + i + '">' + (i + 1) + '</button>'; }).join('');
    $$('#nav button').forEach(function (b) { b.onclick = function () { ex.i = Number(b.getAttribute('data-i')); pintarPregunta(); pintarNav(); }; });
    $('#pb').style.width = Math.round(n * 100 / it.preguntas.length) + '%'; $('#cnt').textContent = n + '/' + it.preguntas.length;
  }

  /** Retroalimentación formativa del examen: plan de repaso y cada pregunta fallada con su porqué. */
  function retroExamen(r) {
    var rep = r.repaso || [], mods = r.modulosRepaso || [];
    if (!rep.length) return '<div class="card mt"><h2 class="mb0">🎯 Respondiste todo bien</h2><p class="muted mb0">No hay preguntas para repasar en este intento.</p></div>';
    var plan = mods.length ? '<h3 class="mt0">Tu plan de repaso</h3><p class="small muted">Vuelve a leer estos módulos, en este orden. Están siempre disponibles en tu formación.</p><div class="repaso-mods">' + mods.map(function (m) { return '<button class="btn ghost sm" data-act="go" data-h="#modulo/' + m.id + '">' + m.icono + ' ' + esc(m.titulo) + ' <span class="chip warn">' + m.fallas + '</span></button>'; }).join('') + '</div>' : '';
    var lista = rep.map(function (x, i) {
      var mm = x.modulo && K.modulo(x.modulo);
      return '<div class="retro' + (x.critica ? ' crit' : '') + '"><div class="row-sb"><span class="chip grey">' + esc(x.s) + '</span>' + (x.critica ? '<span class="chip bad">Línea roja</span>' : '') + (x.blanco ? '<span class="chip warn">Sin responder</span>' : '') + '</div><div class="stem mt">' + (i + 1) + '. ' + rich(x.q) + '</div>' + (x.code ? '<pre class="code">' + esc(x.code) + '</pre>' : '') +
        (x.e ? '<div class="small why"><b>Por qué importa:</b> ' + esc(x.e) + '</div>' : '') + (mm ? '<div class="small muted">Repasa: <a href="#modulo/' + mm.id + '">' + esc(mm.titulo) + '</a></div>' : '') + '</div>';
    }).join('');
    return '<div class="card mt retro-card"><div class="eyebrow">Retroalimentación</div><h2>Lo que vale la pena repasar</h2><p class="muted">Estas son las preguntas que no acertaste. No te mostramos la respuesta: piénsalas de nuevo con el módulo a mano. El próximo intento tendrá preguntas distintas sobre los mismos temas.</p>' + plan + '<h3 class="mt2">Preguntas a repensar (' + rep.length + ')</h3>' + lista + '</div>';
  }

  function enviarExamen(auto) {
    var ex = S.examen; if (!ex || ex.enviando) return; ex.enviando = true;
    detenerTimer(); document.removeEventListener('copy', bloquear); document.removeEventListener('contextmenu', bloquear);
    if (auto) toast('Se acabó el tiempo. Enviamos tus respuestas.');
    loading('Calificando…');
    API.llamar('enviarExamen', { token: S.token, intento: ex.it.intento, respuestas: ex.resp, salidas: ex.salidas }).then(function (r) {
      S.examen = null; S.vista = r.vista;
      var secs = Object.keys(r.porSeccion).map(function (s) { var x = r.porSeccion[s]; var p = Math.round(x.ok * 100 / x.n); return '<div class="r"><span>' + esc(s) + '</span><div class="bar"><i style="width:' + p + '%"></i></div><b>' + p + '%</b></div>'; }).join('');
      var motivo = r.aprobada ? '' : r.criticasFalladas ? 'Fallaste ' + r.criticasFalladas + ' pregunta(s) de línea roja.' : r.banderas.indexOf('fuera_de_tiempo') >= 0 ? 'El envío llegó fuera de tiempo.' : 'Necesitabas ' + r.minimo + '.';
      app.innerHTML = topbar() + '<div class="wrap"><div class="exam"><div class="card result ' + (r.aprobada ? '' : 'fail') + ' mt2"><div class="eyebrow">' + (r.aprobada ? 'Etapa aprobada' : 'Etapa no aprobada') + '</div><div class="score">' + r.puntaje + '</div><p class="muted">' + r.correctas + ' de ' + r.total + ' correctas. ' + esc(motivo) + '</p>' + (r.banderas.length ? '<p class="flag">Registro de integridad: ' + esc(r.banderas.join(' · ')) + '</p>' : '') + '<div class="secbars">' + secs + '</div>' + (!r.aprobada && r.debiles.length ? '<div class="notice warn mt">Temas más débiles: <b>' + esc(r.debiles.join(', ')) + '</b>. Podrás volver a intentarlo después del tiempo de espera, con preguntas distintas.</div>' : '') + '<div class="mt2"><button class="btn primary" data-act="go" data-h="#">Volver a mi ruta</button></div></div>' + retroExamen(r) + '</div></div>' + footer();
      history.replaceState(null, '', '#resultado');
      if (r.aprobada && window.NUFx) NUFx.confeti();
    }).catch(function (e) { fail(e); refrescar().then(function () { go('#'); }); });
  }

  // ------------------------------------------------------------ simuladores
  function etapaSim() { return S.vista.etapas.filter(function (e) { return e.tipo === 'simulador'; })[0]; }
  function vSims() {
    var e = etapaSim(); var v = S.vista;
    app.innerHTML = topbar() + '<div class="wrap">' + volver() + '<div class="eyebrow">Simulador</div><h2>' + esc(e.nombre) + '</h2><p class="muted">' + esc(e.desc) + ' Para aprobar necesitas un promedio de ' + e.minimo + ' y al menos 60 en cada caso. Cuenta tu mejor resultado de cada caso (máximo ' + v.config.INTENTOS_MAX + ' intentos por caso).</p>' +
      (e.situacion === 'bloqueada' ? '<div class="notice warn">Primero aprueba las etapas anteriores.</div>' : '') +
      '<div class="grid g3 mt">' + e.sims.map(function (id) {
        var s = K.sims[id], st = v.sims[id] || {}; var quedan = v.config.INTENTOS_MAX - (st.intentos || 0);
        return '<div class="card"><div class="persona"><div class="av">' + s.avatar + '</div><div><h3 class="mb0">' + esc(s.titulo) + '</h3><span class="muted small">' + esc(s.persona) + '</span></div></div><p class="muted small">' + esc(s.contexto) + '</p><div class="row-sb">' + (st.mejor != null ? '<span class="chip ' + (st.mejor >= 60 ? 'ok' : 'bad') + '">Mejor: ' + st.mejor + '</span>' : '<span class="chip">Sin intentar</span>') + '<span class="small muted">' + quedan + ' intento(s)</span></div>' +
          (e.situacion === 'disponible' && quedan > 0 ? '<button class="btn primary sm mt" data-act="go" data-h="#sim/' + id + '">' + (st.intentos ? 'Repetir' : 'Empezar') + '</button>' : '') + '</div>';
      }).join('') + '</div></div>' + footer();
  }

  function vSim(id) {
    var s = K.sims[id]; if (!s) return go('#sims');
    var camino = [], nodo = s.inicio;
    app.innerHTML = topbar() + '<div class="wrap"><div class="sim">' + volver('Volver a los casos', '#sims') + '<div class="persona"><div class="av">' + s.avatar + '</div><div><h2 class="mb0">' + esc(s.titulo) + '</h2><span class="muted">' + esc(s.persona) + ' · ' + esc(s.contexto) + '</span></div></div><div class="chat" id="chat"></div><div class="choices" id="ch"></div></div></div>' + footer();
    function burbuja(de, txt, cls) { var d = document.createElement('div'); d.className = 'msg ' + (cls || ''); d.innerHTML = (de ? '<div class="who">' + esc(de) + '</div>' : '') + esc(txt); $('#chat').appendChild(d); d.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    function paso() {
      var n = s.nodos[nodo];
      if (n.fin) { burbuja('', n.texto, 'narr'); $('#ch').innerHTML = '<div class="row-sb"><span class="muted small">Conversación terminada.</span><button class="btn primary" id="fin">Ver resultado</button></div>'; $('#fin').onclick = enviar; return; }
      burbuja(n.de === 'Narrador' ? '' : n.de, n.texto, n.de === 'Narrador' ? 'narr' : '');
      var orden = C.shuffle(n.opciones.map(function (_, i) { return i; }), Math.random);
      $('#ch').innerHTML = '<div class="small muted">¿Qué haces?</div>' + orden.map(function (i) { return '<button class="opt" data-i="' + i + '"><span class="l">→</span><span>' + esc(n.opciones[i].t) + '</span></button>'; }).join('');
      $$('#ch .opt').forEach(function (b) { b.onclick = function () { var i = Number(b.getAttribute('data-i')); camino.push(i); burbuja('Tú', n.opciones[i].t, 'me'); nodo = n.opciones[i].ir; $('#ch').innerHTML = ''; setTimeout(paso, 450); }; });
    }
    function enviar() {
      this.disabled = true;
      API.llamar('enviarSimulador', { token: S.token, sim: id, camino: camino }).then(function (r) {
        S.vista = r.vista;
        var comp = Object.keys(r.competencias).map(function (k) { var c = r.competencias[k]; var p = c.m ? Math.round(c.p * 100 / c.m) : 0; return '<div class="r"><span>' + esc(K.competencias[k] || k) + '</span><div class="bar"><i style="width:' + p + '%"></i></div><b>' + p + '%</b></div>'; }).join('');
        var pasos = r.pasos.map(function (p, i) { var n = s.nodos[p.nodo]; return '<div class="q"><div class="small muted">Decisión ' + (i + 1) + '</div><div class="stem" style="font-weight:600">' + esc(n.opciones[p.opcion].t) + '</div><div class="row-sb"><span class="small">' + esc(p.fb) + '</span><span class="chip ' + (p.p === p.mejor ? 'ok' : p.p >= 5 ? 'warn' : 'bad') + '">' + p.p + '/' + p.mejor + '</span></div></div>'; }).join('');
        app.innerHTML = topbar() + '<div class="wrap"><div class="sim">' + volver('Volver a los casos', '#sims') + '<div class="card result ' + (r.puntaje >= 60 ? '' : 'fail') + '"><div class="eyebrow">' + esc(s.titulo) + '</div><div class="score">' + r.puntaje + '</div>' + (r.critico ? '<div class="notice bad mt"><b>Línea roja.</b> Una de tus decisiones pone en riesgo a un niño o a una familia. Este caso queda con un máximo de 40.</div>' : '') + '<div class="secbars">' + comp + '</div>' + (r.completo ? '<div class="notice ' + (r.aprobada ? 'ok' : 'warn') + ' mt">' + (r.aprobada ? '¡Etapa aprobada! Promedio ' + r.promedio + '.' : 'Promedio actual ' + r.promedio + (r.casoBajo ? '. Algún caso está por debajo de 60: repítelo.' : '.')) + '</div>' : '') + '</div><h3 class="mt2">Tus decisiones</h3>' + pasos + '<div class="mt"><button class="btn primary" data-act="go" data-h="' + (r.aprobada ? '#' : '#sims') + '">Continuar</button></div></div></div>' + footer();
        history.replaceState(null, '', '#simres');
        if (r.puntaje >= 80 && window.NUFx) NUFx.confeti(90);
      }).catch(function (e) { fail(e); });
    }
    paso();
  }

  // ------------------------------------------------------------ entregas y en vivo
  function vEntrega(id) {
    var e = S.vista.etapas.filter(function (x) { return x.id === id; })[0]; if (!e) return go('#');
    var def = K.entregas[e.rubrica];
    var puede = e.situacion === 'disponible';
    app.innerHTML = topbar() + '<div class="wrap"><div class="reader">' + volver() + '<div class="card"><div class="eyebrow">Entrega</div><h2>' + esc(def.titulo) + '</h2>' + def.consigna +
      (e.situacion === 'en_revision' ? '<div class="notice warn mt"><b>Tu entrega está en revisión.</b> El comité la califica con la rúbrica oficial y verás el resultado en tu ruta.</div>' : '') +
      (e.comentario && e.situacion !== 'aprobada' ? '<div class="notice bad mt"><b>Resultado anterior: ' + (e.puntajeUltimo != null ? e.puntajeUltimo + '/100' : '') + '.</b> ' + esc(e.comentario) + '</div>' : '') +
      rubricaPublica(e.rubrica) +
      (puede ? '<form id="ef">' + def.campos.map(function (c) { return '<label class="f">' + esc(c.etiqueta) + '</label>' + (c.tipo === 'textarea' ? '<textarea class="in" name="' + c.id + '" required></textarea>' : '<input class="in" name="' + c.id + '" type="' + (c.tipo === 'url' ? 'url' : 'text') + '" required placeholder="' + (c.tipo === 'url' ? 'https://' : '') + '">'); }).join('') + '<div class="row-sb mt"><span class="muted small">Intento ' + (e.intentos + 1) + ' de ' + S.vista.config.INTENTOS_MAX + '</span><button class="btn primary">Enviar a revisión</button></div></form>' : '') +
      '</div></div></div>' + footer();
    var f = $('#ef'); if (!f) return;
    f.onsubmit = function (ev) {
      ev.preventDefault(); var datos = {}; def.campos.forEach(function (c) { datos[c.id] = f.elements[c.id].value; });
      f.querySelector('button').disabled = true;
      API.llamar('entregar', { token: S.token, etapa: id, datos: datos }).then(function (r) { S.vista = r.vista; toast('¡Enviado! Te avisaremos cuando esté calificado.'); go('#'); }).catch(function (e) { fail(e); f.querySelector('button').disabled = false; });
    };
  }
  function rubricaPublica(id) {
    var r = C.RUBRICAS[id]; if (!r) return '';
    return '<h3 class="mt2">' + esc(r.nombre) + '</h3><table class="tbl">' + r.criterios.map(function (c) { return '<tr><td><b>' + esc(c.nombre) + '</b>' + (c.ayuda ? '<div class="small muted">' + esc(c.ayuda) + '</div>' : '') + '</td><td style="width:70px;text-align:right"><b>' + c.max + '</b> pts</td></tr>'; }).join('') + '</table>';
  }
  function vVivo(id) {
    var e = S.vista.etapas.filter(function (x) { return x.id === id; })[0]; if (!e) return go('#');
    var def = K.entregas[e.rubrica];
    app.innerHTML = topbar() + '<div class="wrap"><div class="reader">' + volver() + bloqueReserva(e) + '<div class="card mt"><div class="eyebrow">Prueba en vivo</div><h2>' + esc(def.titulo) + '</h2>' + def.consigna +
      (e.comentario && e.situacion !== 'aprobada' ? '<div class="notice bad mt"><b>Resultado anterior: ' + e.puntajeUltimo + '/100.</b> ' + esc(e.comentario) + '</div>' : '') +
      '<div class="notice mt">Tu evaluador registra el resultado en la plataforma al terminar la sesión. Si apruebas, tu certificado se emite al instante.</div>' + rubricaPublica(e.rubrica) + '</div></div></div>' + footer();
    $$('[data-slot]').forEach(function (b) { b.onclick = function () {
      if (!confirm('¿Reservar tu examen final el ' + b.getAttribute('data-txt') + '?')) return;
      b.disabled = true;
      API.llamar('reservarExamen', { token: S.token, staff: b.getAttribute('data-staff'), slot: b.getAttribute('data-slot') }).then(function (r) { S.vista = r.vista; toast('¡Reservado! Te esperamos.'); if (window.NUFx) NUFx.confeti(80); vVivo(id); }).catch(function (err) { fail(err); refrescar().then(function () { vVivo(id); }); });
    }; });
    var cx = $('#cxr'); if (cx) cx.onclick = function () {
      if (!confirm('¿Cancelar tu reserva? El horario quedará libre para otra persona.')) return;
      API.llamar('cancelarReserva', { token: S.token }).then(function (r) { S.vista = r.vista; toast('Reserva cancelada'); vVivo(id); }).catch(fail);
    };
  }
  function bloqueReserva(e) {
    var ef = S.vista.examenFinal; if (!ef || ef.etapa !== e.id || e.situacion === 'aprobada') return '';
    var h = '<div class="card reserva"><div class="eyebrow">Agenda</div><h2>Reserva tu examen final</h2>';
    if (ef.reserva) {
      var r = ef.reserva;
      return h + '<div class="cita"><div class="cal"><b>' + new Date(r.inicio).getDate() + '</b><span>' + new Date(r.inicio).toLocaleDateString('es-CO', { month: 'short' }) + '</span></div><div><h3 class="mb0">' + esc(hora(r.inicio)) + '</h3><p class="muted small mb0">' + r.minutos + ' minutos con ' + esc(r.evaluador) + '</p>' + (r.enlace ? '<a class="btn primary sm mt" href="' + esc(r.enlace) + '" target="_blank" rel="noopener">Entrar a la reunión</a>' : '<p class="small mt mb0">Tu evaluador te enviará el enlace de la reunión.</p>') + '</div></div><p class="small muted mt">Conéctate 5 minutos antes con cámara y micrófono probados.</p><button class="btn ghost sm" id="cxr">Cancelar reserva</button></div>';
    }
    if (ef.situacion !== 'disponible') return h + '<p class="muted mb0">Podrás elegir tu horario cuando apruebes las etapas anteriores.</p></div>';
    if (!ef.horarios.length) return h + '<div class="notice warn mb0">Todavía no hay horarios publicados. Tu entrenador ya sabe que llegaste a esta etapa; vuelve a revisar pronto.</div></div>';
    var dias = {}; ef.horarios.forEach(function (x) { var k = new Date(x.inicio).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }); (dias[k] = dias[k] || []).push(x); });
    return h + '<p class="muted">Elige el horario que mejor te quede. Cada horario es para una sola persona.</p>' + Object.keys(dias).map(function (k) {
      return '<div class="dia"><h3>' + esc(k) + '</h3><div class="slots">' + dias[k].map(function (x) { var hh = new Date(x.inicio).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }); return '<button class="slot" data-staff="' + esc(x.staff) + '" data-slot="' + esc(x.id) + '" data-txt="' + esc(hora(x.inicio)) + '"><b>' + hh + '</b><span>' + x.minutos + ' min · ' + esc(x.evaluador) + '</span></button>'; }).join('') + '</div></div>';
    }).join('') + '</div>';
  }

  // ------------------------------------------------------------ certificado
  function qrSvg(texto) {
    if (typeof qrcode !== 'function') return '';
    try {
      var q = qrcode(0, 'M'); q.addData(texto); q.make();
      var n = q.getModuleCount(), d = '';
      for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (q.isDark(y, x)) d += 'M' + x + ' ' + y + 'h1v1h-1z';
      return '<svg viewBox="-1 -1 ' + (n + 2) + ' ' + (n + 2) + '" shape-rendering="crispEdges" aria-label="Código QR de verificación"><rect x="-1" y="-1" width="' + (n + 2) + '" height="' + (n + 2) + '" fill="#fff"/><path d="' + d + '" fill="#111248"/></svg>';
    } catch (e) { return ''; }
  }
  function htmlCert(c) {
    var url = base() + '?v=' + encodeURIComponent(c.id);
    var firma = CFG.FIRMA || { nombre: 'Nicolas Rey', cargo: 'Dirección · Nuvika', img: 'assets/img/firma-nicolas-rey.png' };
    var ruta = esc(c.rutaNombre) + (c.cursoNombre ? ' · ' + esc(c.cursoNombre) : '');
    var etapas = (c.etapas || []).map(function (e) { return '<span><i>' + esc(e.nombre) + '</i><b>' + esc(e.puntaje) + '</b></span>'; }).join('');
    return '<div class="certbox"><div class="cert">' + (c.estado !== 'vigente' ? '<div class="revoked">REVOCADO</div>' : '') +
      '<div class="cert-frame"></div><div class="cert-corner tl"></div><div class="cert-corner tr"></div><div class="cert-corner bl"></div><div class="cert-corner br"></div>' +
      '<img class="cert-wm" src="assets/img/icono.png" alt="">' +
      '<div class="cert-in">' +
        '<div class="cert-head"><img src="assets/img/logo.png" alt="Nuvika"><div class="cert-uni">Nuvika University</div></div>' +
        '<div class="cert-title">Certificado</div>' +
        '<div class="cert-sub">de formación y certificación profesional</div>' +
        '<div class="cert-otorga">Otorgado a</div>' +
        '<div class="cert-name">' + esc(c.nombre) + '</div>' +
        '<div class="cert-text">por haber aprobado con éxito todas las etapas de evaluación de la ruta <b>' + ruta + '</b>, demostrando el dominio, el criterio y el trato que exige el estándar Nuvika.</div>' +
        (etapas ? '<div class="cert-etapas">' + etapas + '</div>' : '') +
        '<div class="cert-foot">' +
          '<div class="cert-sign"><img src="' + esc(firma.img) + '" alt="Firma de ' + esc(firma.nombre) + '"><div class="cert-line"></div><b>' + esc(firma.nombre) + '</b><span>' + esc(firma.cargo) + '</span></div>' +
          '<div class="cert-seal"><div class="cert-seal-in"><small>Índice</small><b>' + esc(c.indice) + '</b><small>' + esc(c.nivel || 'Nuvika') + '</small></div></div>' +
          '<div class="cert-verify"><div class="cert-qr">' + qrSvg(url) + '</div><div class="cert-meta"><span>Emitido</span><b>' + esc(c.fecha) + '</b><span>Código</span><b>' + esc(c.id) + '</b><span>Verificar en</span><em>' + esc(url.replace(/^https?:\/\//, '')) + '</em></div></div>' +
        '</div>' +
      '</div></div></div>';
  }
  // El certificado es un lienzo fijo de 1123 x 794 px (A4 horizontal); en pantalla se escala al ancho disponible.
  function escalarCerts() {
    Array.prototype.forEach.call(document.querySelectorAll('.certbox'), function (b) {
      if (b.closest('#print-root')) return;
      var c = b.querySelector('.cert'); if (c && b.clientWidth) c.style.setProperty('--s', (b.clientWidth / 1123).toFixed(4));
    });
  }
  window.addEventListener('resize', escalarCerts);
  if (window.MutationObserver) new MutationObserver(function () { if (document.querySelector('.certbox')) escalarCerts(); }).observe(document.getElementById('app'), { childList: true });
  function imprimirCert() {
    var cert = document.querySelector('.certbox');
    if (!cert) return window.print();
    var root = document.createElement('div'); root.id = 'print-root'; root.appendChild(cert.cloneNode(true));
    document.body.appendChild(root); document.body.classList.add('printing-cert');
    var fin = function () { document.body.classList.remove('printing-cert'); if (root.parentNode) root.parentNode.removeChild(root); window.removeEventListener('afterprint', fin); };
    window.addEventListener('afterprint', fin);
    var imgs = root.querySelectorAll('img'), faltan = 0;
    var listo = function () { window.print(); setTimeout(fin, 1500); };
    Array.prototype.forEach.call(imgs, function (im) { if (!im.complete) { faltan++; im.onload = im.onerror = function () { if (--faltan === 0) listo(); }; } });
    if (!faltan) listo();
  }
  function vCertPropio() {
    var c = S.vista.cert; if (!c) return go('#');
    var url = base() + '?v=' + encodeURIComponent(c.id);
    app.innerHTML = topbar() + '<div class="wrap">' + volver() + '<div class="row-sb no-print"><h2 class="mb0">Tu certificado</h2><div style="display:flex;gap:8px"><button class="btn ghost" data-act="copy" data-v="' + esc(url) + '">Copiar enlace de verificación</button><button class="btn primary" data-act="print">Descargar PDF</button></div></div><div class="cert-wrap">' + htmlCert(c) + '</div></div>' + footer();
    if (window.NUFx && !sessionStorage.getItem('nu2_cf_' + c.id)) { sessionStorage.setItem('nu2_cf_' + c.id, '1'); NUFx.confeti(200); }
  }
  function certPublico(id) {
    loading('Buscando certificado…');
    API.llamar('verificar', { cert: id }).then(function (r) {
      if (!r.cert) return verificar(id);
      document.title = 'Certificado ' + r.cert.id + ' · Nuvika University';
      app.innerHTML = topbar('<button class="btn sm primary" data-act="print">Descargar PDF</button>') + '<div class="wrap"><div class="cert-wrap">' + htmlCert(r.cert) + '</div></div>' + footer();
    }).catch(fail);
  }


  // ------------------------------------------------------------ kit de ventas (privado, servido por el servidor)
  var KIT = { cache: {}, frame: null, url: null };
  var KIT_PAGS = [['inicio', '🧰', 'Kit principal'], ['minecraft', '⛏️', 'Manual de ventas Minecraft'], ['roblox', '🧱', 'Guía del vendedor Roblox']];
  function dirBase() { return location.origin + location.pathname.replace(/[^\/]*$/, ''); }
  function esStaff() { return !!(S.staff && qs.get('e')); }
  function kitIr(pag) { if (esStaff()) { F.kitPag = pag; vKit(pag); } else go('#kit' + (pag && pag !== 'inicio' ? '/' + pag : '')); }
  function prepKit(html) {
    var d = dirBase();
    // Por ahora solo se venden los cursos vacacionales: se oculta el curso anual de Unity del kit.
    html = html.replace(/<article class="card course">\s*<h3>Curso anual de Unity[\s\S]*?<\/article>\s*/g, '')
      .replace(/<a class="file" href="materiales\/unity-csharp-pagina-familias\.html">[\s\S]*?<\/a>\s*/g, '')
      .replace(/\{h:'Invitaci\u00f3n a clase de prueba \(Unity\)'[^\n]*\n/g, '').replace(/\{h:'Invitación a clase de prueba \(Unity\)'[^\n]*\n/g, '')
      .replace(/Precio de Minecraft, Unity y Python/g, 'Precio de Minecraft y Python')
      .replace(/, la página de Unity y la presentación de Python/g, ' y la presentación de Python');
    html = html.replace(/src="assets\/mascota-nuvika\.jpg"/g, 'src="' + d + 'assets/img/mascota.jpg"')
      .replace(/href="materiales\/unity-csharp-pagina-familias\.html"/g, 'href="' + d + 'recursos/kit/unity-familias.html"')
      .replace(/href="materiales\/python-vacacional-viaje-misterioso\.html"/g, 'href="' + d + 'recursos/kit/python-viaje-misterioso.html"')
      .replace(/href="materiales\/minecraft-manual-de-ventas\.html"/g, 'href="#" data-nu-kit="minecraft"')
      .replace(/href="materiales\/roblox-guia-del-vendedor\.pdf"/g, 'href="#" data-nu-kit="roblox"');
    var js = '<script>document.addEventListener("click",function(ev){var a=ev.target.closest&&ev.target.closest("a");if(!a)return;var k=a.getAttribute("data-nu-kit"),h=a.getAttribute("href")||"";' +
      'if(k){ev.preventDefault();ev.stopPropagation();parent.postMessage({nuKit:k},"*");return;}' +
      'if(h.charAt(0)==="#"){var t=h.length>1&&document.getElementById(decodeURIComponent(h.slice(1)));if(t){ev.preventDefault();t.scrollIntoView({behavior:"smooth",block:"start"});}return;}' +
      'if(/^https?:/i.test(h)){a.target="_blank";a.rel="noopener";}},true);<\/script>';
    return /<\/body>/i.test(html) ? html.replace(/<\/body>/i, js + '</body>') : html + js;
  }
  window.addEventListener('message', function (e) {
    if (KIT.frame && e.source === KIT.frame.contentWindow && e.data && typeof e.data.nuKit === 'string' && /^(inicio|minecraft|roblox)$/.test(e.data.nuKit)) kitIr(e.data.nuKit);
  });
  function vKit(pag) {
    if (!/^(inicio|minecraft|roblox)$/.test(pag)) pag = 'inicio';
    document.title = 'Kit de ventas · Nuvika University';
    var staffMode = esStaff();
    var d = dirBase();
    var nav = KIT_PAGS.map(function (x) { return '<button class="kit-tab' + (x[0] === pag ? ' on' : '') + '" data-kit="' + x[0] + '"><span>' + x[1] + '</span>' + esc(x[2]) + '</button>'; }).join('') +
      '<a class="kit-tab ext" href="' + d + 'recursos/kit/python-viaje-misterioso.html" target="_blank" rel="noopener"><span>🐍</span>Python para familias ↗</a>';
    var cab = '<div class="kit-head"><img src="' + NUMarca.pose(NUMarca.MASCOTAS.mielita, 1) + '" alt="" aria-hidden="true"><div><div class="eyebrow">Uso interno · ruta de ventas</div><h2 class="mb0">Kit de ventas Nuvika</h2><p class="muted small mb0">Precios, comisiones, guiones y manuales por curso. Es confidencial: a las familias solo se les envían las páginas de Unity y Python.</p></div></div>';
    var cuerpo = cab + '<div class="kit-nav">' + nav + '</div><div id="kitBox" class="kit-box"><div class="loading"><div><div class="spinner"></div>Abriendo el kit…</div></div></div>';
    if (staffMode) {
      app.innerHTML = topbar('<span class="chip">' + esc(S.staff.staff.nombre) + '</span>') + '<div class="wrap"><div class="row-sb mt2"><div><div class="eyebrow">Panel del entrenador</div><h2 class="mb0">Certificación Nuvika</h2></div></div>' + tabsStaff() + '<div class="mt">' + cuerpo + '</div></div>' + footer();
      enlazarTabs();
    } else {
      app.innerHTML = topbar() + '<div class="wrap">' + volver() + cuerpo + '</div>' + footer();
    }
    $$('[data-kit]').forEach(function (b) { b.onclick = function () { kitIr(b.getAttribute('data-kit')); }; });
    var box = $('#kitBox');
    var pinta = function (r) {
      if (!box.isConnected) return;
      if (KIT.url) { URL.revokeObjectURL(KIT.url); KIT.url = null; }
      KIT.frame = null;
      if (!r.disponible) {
        box.innerHTML = '<div class="notice warn"><b>El kit todavía no está cargado en el servidor.</b><br>' +
          (API.DEMO ? 'En la demostración no se muestra porque contiene precios y comisiones reales: vive solo en el servidor privado (archivo Kit.gs).' : (staffMode ? 'Agrega el archivo Kit.gs al proyecto de Apps Script y vuelve a implementar.' : 'Tu entrenador ya lo está activando. Vuelve en un rato.')) +
          (r.enlace ? '<br><a href="' + esc(r.enlace) + '" target="_blank" rel="noopener">Abrir la copia en Drive</a>' : '') + '</div>';
        return;
      }
      if (r.tipo === 'pdf') {
        var bin = atob(r.contenido), arr = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        KIT.url = URL.createObjectURL(new Blob([arr], { type: 'application/pdf' }));
        box.innerHTML = '<div class="kit-pdfbar"><span>📄 Guía del vendedor Roblox (PDF)</span><a class="btn sm primary" href="' + KIT.url + '" download="Nuvika-Roblox-guia-del-vendedor.pdf">Descargar</a><a class="btn sm ghost" href="' + KIT.url + '" target="_blank" rel="noopener">Abrir en otra pestaña</a></div><iframe class="kit-frame" title="Guía del vendedor Roblox" src="' + KIT.url + '"></iframe>';
        return;
      }
      box.innerHTML = '';
      var f = document.createElement('iframe');
      f.className = 'kit-frame'; f.title = 'Kit de ventas Nuvika';
      f.setAttribute('sandbox', 'allow-scripts allow-popups allow-popups-to-escape-sandbox');
      f.setAttribute('allow', 'clipboard-write');
      f.setAttribute('referrerpolicy', 'no-referrer');
      f.srcdoc = prepKit(r.contenido);
      box.appendChild(f); KIT.frame = f;
    };
    if (KIT.cache[pag]) return pinta(KIT.cache[pag]);
    API.llamar('kitVentas', { token: S.token, pagina: pag }).then(function (r) { if (r.disponible) KIT.cache[pag] = r; pinta(r); }).catch(function (e) {
      if (!box.isConnected) return;
      box.innerHTML = '<div class="notice bad"><b>No se pudo abrir el kit.</b><br>' + esc(/desconocid|no existe la acci|Acción/i.test(e.message) ? 'El servidor necesita la versión 2.6. Pídele al equipo que actualice la implementación.' : e.message) + '</div>';
    });
  }

  // ============================================================ STAFF
  var F = { ruta: 'todas', filtro: 'pendientes', q: '', vista: 'candidatos' };
  function staffInit() {
    S.token = qs.get('e');
    loading('Cargando panel…');
    cargarStaff().catch(function (e) { app.innerHTML = topbar() + '<div class="wrap"><div class="verify card"><div class="big">🔒</div><h2>Panel no disponible</h2><p class="muted">' + esc(e.message) + '</p></div></div>'; });
  }
  function cargarStaff() {
    return API.llamar('staffResumen', { token: S.token }).then(function (d) {
      // Servidor anterior (sin seguimiento): valores neutros para no romper el panel
      d.candidatos.forEach(function (x) { if (!x.semaforo) x.semaforo = { color: 'verde', texto: '—', limite: 0, contactoVencido: false }; });
      d.agenda = d.agenda || []; d.equipo = d.equipo || []; d.config = d.config || {}; d.staff.id = d.staff.id || '';
      S.staff = d; vStaff();
    });
  }

  function vStaff() {
    var d = S.staff; document.title = 'Panel del entrenador · Nuvika University';
    var lista = d.candidatos;
    var k = { total: lista.length, cert: lista.filter(function (x) { return x.certId; }).length, pend: d.pendientes.length, band: lista.filter(function (x) { return x.banderas.length; }).length,
      contactar: lista.filter(function (x) { return x.activo && x.semaforo.contactoVencido; }).length, rojo: lista.filter(function (x) { return x.activo && x.semaforo.color === 'rojo'; }).length,
      citas: (d.agenda || []).filter(function (x) { return x.reservadoPor && !x.pasado; }).length };
    if (F.vista === 'agenda') return vAgenda();
    if (F.vista === 'postulantes') return vPostulantes();
    if (F.vista === 'kit') return vKit(F.kitPag || 'inicio');
    function embudo(rid) {
      var r = d.rutas[rid]; var de = lista.filter(function (x) { return x.ruta === rid; });
      var max = Math.max(1, de.length);
      var filas = r.etapas.map(function (et, i) { var n = de.filter(function (x) { return x.progreso.aprobadas > i; }).length; return '<div class="f-row"><span>' + esc(et.nombre) + '</span><div class="f-bar"><i style="width:' + Math.round(n * 100 / max) + '%"></i></div><b>' + n + '</b></div>'; }).join('');
      return '<div class="card"><div class="row-sb"><h3 class="mb0">' + esc(r.corto) + '</h3><span class="chip grey">' + de.length + ' en ruta</span></div><p class="small muted">Personas que aprobaron cada etapa</p><div class="funnel">' + filas + '</div></div>';
    }
    app.innerHTML = topbar('<span class="chip">' + esc(d.staff.nombre) + '</span><button class="btn sm primary" id="inv">+ Invitar candidato</button>') +
      '<div class="wrap"><div class="row-sb mt2"><div><div class="eyebrow">Panel del entrenador</div><h2 class="mb0">Certificación Nuvika</h2></div><button class="btn sm ghost" id="rel">Actualizar</button></div>' +
      tabsStaff() +
      '<div class="grid g3 mt"><div class="card kpi"><b>' + k.total + '</b><span>candidatos en ruta</span></div><div class="card kpi"><b>' + k.pend + '</b><span>esperan tu revisión o sesión</span></div><div class="card kpi"><b>' + k.cert + '</b><span>certificados emitidos</span></div>' +
      '<button class="card kpi k-btn" data-f="contactar"><b>' + k.contactar + '</b><span>📞 toca contactar hoy</span></button><button class="card kpi k-btn" data-f="rojo"><b class="t-rojo">' + k.rojo + '</b><span>🔴 en rojo por plazo</span></button><div class="card kpi"><b>' + k.band + '</b><span>con banderas de integridad</span></div></div>' +
      '<div class="grid g2 mt">' + embudo('tutor') + embudo('ventas') + '</div>' +
      '<div class="toolbar mt2"><div class="seg" id="sf">' + [['pendientes', 'Por revisar'], ['mios', 'Mis asignados'], ['contactar', 'Contactar hoy'], ['rojo', 'En rojo'], ['activos', 'En ruta'], ['certificados', 'Certificados'], ['todos', 'Todos']].map(function (x) { return '<button data-v="' + x[0] + '" class="' + (F.filtro === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div><div class="seg" id="sr">' + [['todas', 'Ambas rutas'], ['tutor', 'Tutores'], ['ventas', 'Ventas']].map(function (x) { return '<button data-v="' + x[0] + '" class="' + (F.ruta === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div><input class="in" id="sq" placeholder="Buscar por nombre o correo" value="' + esc(F.q) + '"></div><div id="tbl"></div></div>' + footer();
    $('#inv').onclick = modalInvitar; $('#rel').onclick = function () { cargarStaff().catch(fail); };
    $$('#sf button').forEach(function (b) { b.onclick = function () { F.filtro = b.getAttribute('data-v'); vStaff(); }; });
    $$('#sr button').forEach(function (b) { b.onclick = function () { F.ruta = b.getAttribute('data-v'); vStaff(); }; });
    $('#sq').oninput = function () { F.q = this.value; tabla(); };
    $$('[data-f]').forEach(function (b) { b.onclick = function () { F.filtro = b.getAttribute('data-f'); vStaff(); }; });
    enlazarTabs();
    tabla();
  }
  function tabsStaff() {
    var n = (S.staff.agenda || []).filter(function (x) { return x.reservadoPor && !x.pasado; }).length;
    return '<div class="seg tabs mt" id="sv"><button data-v="candidatos" class="' + (F.vista === 'candidatos' ? 'on' : '') + '">👥 Candidatos y seguimiento</button><button data-v="postulantes" class="' + (F.vista === 'postulantes' ? 'on' : '') + '">📋 Postulantes</button><button data-v="agenda" class="' + (F.vista === 'agenda' ? 'on' : '') + '">📅 Mi agenda de examen final' + (n ? ' <span class="chip ok">' + n + '</span>' : '') + '</button><button data-v="kit" class="' + (F.vista === 'kit' ? 'on' : '') + '">🧰 Kit de ventas</button></div>';
  }
  function enlazarTabs() { $$('#sv button').forEach(function (b) { b.onclick = function () { F.vista = b.getAttribute('data-v'); vStaff(); }; }); }

  // ------------------------------------------------------------ tablero de postulantes (hoja Seguimiento)
  var P = { rol: 'todos', q: '', descartados: false, datos: null, solo: '' };
  var COLUMNAS = [['1 · Postulado', 'Por decidir', '📥'], ['1a · Por contactar', 'Por contactar', '📞'], ['1b · En entrevista', 'En entrevista', '🗣️'], ['2 · En formación', 'En formación', '📚'], ['3 · Espera revisión', 'Esperan revisión o sesión', '⏳'], ['4 · Certificado', 'Certificados', '🎓'], ['5 · Credenciales', 'Slack solicitado', '💬'], ['6 · Activo', 'Activos', '✅'], ['Descartado', 'Descartados', '🗂️'], ['Inactivo', 'Inactivos', '⏸️']];
  function columnaDe(fase) { for (var i = 0; i < COLUMNAS.length; i++) if (String(fase).indexOf(COLUMNAS[i][0]) === 0) return i; return 0; }
  function vPostulantes() {
    var d = S.staff;
    app.innerHTML = topbar('<span class="chip">' + esc(d.staff.nombre) + '</span>') +
      '<div class="wrap wide"><div class="row-sb mt2"><div><div class="eyebrow">Panel del entrenador</div><h2 class="mb0">Seguimiento de postulantes</h2></div><button class="btn sm ghost" id="rel">Actualizar</button></div>' + tabsStaff() +
      '<div class="toolbar mt"><div class="seg" id="pr">' + [['todos', 'Todos'], ['Tutor', 'Tutores'], ['Ventas', 'Ventas'], ['Promotor', 'Promotores']].map(function (x) { return '<button data-v="' + x[0] + '" class="' + (P.rol === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      '<div class="seg" id="ps">' + [['', 'Todos'], ['vencidas', '⏰ Plazo vencido'], ['hoy', '🔴 En rojo'], ['mios', 'Soy responsable']].map(function (x) { return '<button data-v="' + x[0] + '" class="' + (P.solo === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      '<input class="in" id="pq" placeholder="Buscar por nombre, correo o ciudad" value="' + esc(P.q) + '"><label class="small chk"><input type="checkbox" id="pd"' + (P.descartados ? ' checked' : '') + '> Ver descartados e inactivos</label></div>' +
      '<div id="kr" class="kresumen mt"></div><div id="kb" class="kanban mt"><div class="loading small"><div class="spinner"></div>Leyendo la hoja Seguimiento…</div></div><p class="small muted mt">Todo lo que cambies aquí se guarda en la hoja «Seguimiento». Las fases de quien ya está en la plataforma se actualizan solas con su avance.</p></div>' + footer();
    enlazarTabs();
    $('#rel').onclick = function () { P.datos = null; vPostulantes(); };
    $$('#pr button').forEach(function (b) { b.onclick = function () { P.rol = b.getAttribute('data-v'); $$('#pr button').forEach(function (x) { x.classList.toggle('on', x === b); }); tablero(); }; });
    $$('#ps button').forEach(function (b) { b.onclick = function () { P.solo = b.getAttribute('data-v'); $$('#ps button').forEach(function (x) { x.classList.toggle('on', x === b); }); tablero(); }; });
    $('#pq').oninput = function () { P.q = this.value; tablero(); };
    $('#pd').onchange = function () { P.descartados = this.checked; tablero(); };
    if (P.datos) return tablero();
    API.llamar('staffPostulantes', { token: S.token }).then(function (r) { P.datos = r; tablero(); })
      .catch(function (e) { $('#kb').innerHTML = '<div class="card empty">' + esc(e.message) + '</div>'; });
  }
  function tablero() {
    var r = P.datos; if (!r || !$('#kb')) return;
    var q = P.q.toLowerCase();
    var yo = S.staff.staff.id, ahora = Date.now();
    function solo(x) {
      var sm = x.proceso && x.proceso.semaforo;
      if (P.solo === 'vencidas') return !!(sm && sm.vencidas);
      if (P.solo === 'hoy') return !!(sm && sm.color === 'rojo');
      if (P.solo === 'mios') return !!(x.proceso && x.proceso.responsable === yo);
      return true;
    }
    var lista = r.postulantes.filter(function (x) { return (P.rol === 'todos' || x.rol.indexOf(P.rol) === 0) && solo(x) && (!q || (x.nombre + ' ' + x.email + ' ' + x.ciudad + ' ' + x.pais).toLowerCase().indexOf(q) >= 0); });
    var previos = r.postulantes.filter(function (x) { return x.proceso && x.proceso.semaforo; });
    var ent7 = previos.filter(function (x) { var e = x.proceso.entrevista; return e && !e.resultado && e.inicio > ahora - 3600000 && e.inicio < ahora + 7 * 86400000; });
    $('#kr').innerHTML = [[previos.filter(function (x) { return x.fase === '1 · Postulado'; }).length, 'por decidir si se contactan'], [previos.filter(function (x) { return x.fase === '1a · Por contactar'; }).length, 'por contactar o agendar'], [ent7.length, 'entrevistas en los próximos 7 días'], [previos.filter(function (x) { return x.proceso.semaforo.vencidas; }).length, 'con actividades vencidas', 'rojo']]
      .map(function (k) { return '<div class="card kpi"><b class="' + (k[2] && k[0] ? 't-rojo' : '') + '">' + k[0] + '</b><span>' + k[1] + '</span></div>'; }).join('');
    var cols = COLUMNAS.map(function () { return []; });
    lista.forEach(function (x) { cols[columnaDe(x.fase)].push(x); });
    $('#kb').innerHTML = COLUMNAS.map(function (c, i) {
      if (i >= 8 && !P.descartados) return '';
      var items = cols[i].sort(function (a, b) { return (Number(b.puntaje) || 0) - (Number(a.puntaje) || 0); });
      return '<div class="kcol"><div class="khead"><span>' + c[2] + ' ' + c[1] + '</span><b>' + items.length + '</b></div>' + (items.length ? items.map(tarjeta).join('') : '<div class="kvacio">Nadie aquí</div>') + '</div>';
    }).join('');
    $$('#kb [data-k]').forEach(function (el) { el.onclick = function () { modalPostulante(r.postulantes.filter(function (x) { return x.clave === el.getAttribute('data-k'); })[0]); }; });
  }
  function tarjeta(x) {
    var pl = x.plataforma, pri = { Alta: 'ok', Media: 'warn', Baja: 'grey' }[x.prioridad] || 'grey';
    var sm = x.proceso && x.proceso.semaforo, en = x.proceso && x.proceso.entrevista;
    return '<button class="kcard" data-k="' + esc(x.clave) + '"><div class="row-sb"><b>' + esc(x.nombre) + '</b>' + (pl ? luz(pl.semaforo) : sm ? luz(sm) : '') + '</div>' +
      '<div class="small muted">' + esc(x.rol) + (x.ciudad || x.pais ? ' · ' + esc([x.ciudad, x.pais].filter(String).join(', ')) : '') + '</div>' +
      '<div class="kmeta">' + (x.puntaje != null && x.puntaje !== '' ? '<span class="chip">' + esc(x.puntaje) + ' pts</span>' : '') + (x.prioridad ? '<span class="chip ' + pri + '">' + esc(x.prioridad) + '</span>' : '') + (x.notas ? '<span class="chip grey">📝</span>' : '') + (x.slack === 'Listo' ? '<span class="chip ok">Slack ✓</span>' : x.slack === 'Solicitado' ? '<span class="chip warn">Slack…</span>' : '') + '</div>' +
      (sm && sm.actividad ? '<div class="kact ' + sm.color + '">⏭ ' + esc(sm.actividad) + ' · ' + esc(sm.texto) + '</div>' : '') +
      (en && !en.resultado && x.fase === '1b · En entrevista' ? '<div class="small muted">🗣️ ' + esc(fecha(en.inicio, true)) + '</div>' : '') +
      (x.fase === 'Descartado' && x.proceso && x.proceso.descarte ? '<div class="small muted">✖ ' + esc(x.proceso.descarte.motivo) + '</div>' : '') +
      (pl ? '<div class="kprog"><span class="minibar"><i style="width:' + pl.progreso.pct + '%"></i></span><span class="small">' + pl.progreso.aprobadas + '/' + pl.progreso.total + (pl.entrenador ? ' · ' + esc(pl.entrenador) : '') + '</span></div>' : '') + '</button>';
  }
  function opcionesEquipo(sel, vacio) {
    return (vacio ? '<option value="">' + vacio + '</option>' : '') + (S.staff.equipo || []).map(function (e) { return '<option value="' + esc(e.id) + '"' + (e.id === sel ? ' selected' : '') + '>' + esc(e.nombre) + '</option>'; }).join('');
  }
  function enDias(n) { return diaInput(Date.now() + n * 86400000); }
  function enHora(ms) { var d = new Date(ms), z = function (n) { return ('0' + n).slice(-2); }; return diaInput(ms) + 'T' + z(d.getHours()) + ':' + z(d.getMinutes()); }
  var PASOS = [['1 · Postulado', 'Decidir'], ['1a · Por contactar', 'Contactar'], ['1b · En entrevista', 'Entrevista'], ['2 · En formación', 'Aprobado']];

  /** Bloque del flujo antes de la plataforma: decisión, contacto, entrevista, resultado y plazos. */
  function procesoHtml(x) {
    var r = P.datos, pr = x.proceso, sm = pr.semaforo, f = x.fase, rutaSug = x.rol.indexOf('Ventas') === 0 || x.rol.indexOf('Promotor') === 0 ? 'ventas' : 'tutor';
    var yo = S.staff.staff.id, tipos = (r.tiposContacto || ['Llamada', 'WhatsApp', 'Correo', 'Sesión', 'Otro']);
    var idx = -1; PASOS.forEach(function (p, i) { if (p[0] === f) idx = i; });
    var paso = '<div class="pasos">' + PASOS.map(function (p, i) { return '<div class="paso ' + (f === 'Descartado' ? 'off' : i < idx ? 'ok' : i === idx ? 'on' : '') + '"><i>' + (i < idx ? '✓' : i + 1) + '</i><span>' + p[1] + '</span></div>'; }).join('') + '</div>';
    var sem = sm ? '<div class="notice mt sem-post ' + sm.color + '"><div class="row-sb"><div>' + luz(sm) + ' <b>' + (sm.actividad ? 'Siguiente: ' + esc(sm.actividad) : 'Sin actividades pendientes') + '</b>' + (sm.limite ? ' · ' + esc(sm.texto) + '<div class="small muted">Límite: ' + esc(fecha(sm.limite, true)) + '</div>' : '') + '</div>' +
      '<div class="small">Responsable <select class="in in-sm" id="pRes">' + opcionesEquipo(pr.responsable, 'Sin asignar') + '</select></div></div></div>' : '';
    var contactoForm = '<div class="card mt"><h3>📞 Registrar contacto</h3><div class="grid g2"><div><label class="f">Tipo</label><select class="in" id="cT"><option value="">Tipo…</option>' + tipos.map(function (t) { return '<option>' + t + '</option>'; }).join('') + '</select></div><div><label class="f">Volver a contactar el</label><input class="in" type="date" id="cP"></div></div>' +
      '<textarea class="in mt" id="cN" placeholder="Qué se habló o acordó: disponibilidad, dudas, si contestó…"></textarea><button class="btn dark mt" id="cR">Registrar contacto</button></div>';
    var en = pr.entrevista;
    var agendar = '<div class="card mt"><h3>🗣️ ' + (en && !en.resultado ? 'Reprogramar la entrevista' : 'Agendar entrevista inicial') + '</h3><div class="grid g3 ag-campos"><div><label class="f">Fecha y hora</label><input class="in" type="datetime-local" id="eI" value="' + enHora(en && !en.resultado && en.inicio > Date.now() ? en.inicio : Date.now() + 86400000 - (Date.now() % 3600000)) + '"></div><div><label class="f">Entrevistador</label><select class="in" id="eE">' + opcionesEquipo((en && en.entrevistador) || pr.responsable || yo) + '</select></div><div><label class="f">Enlace (Meet, Zoom)</label><input class="in" type="url" id="eL" placeholder="https://meet.google.com/…" value="' + esc((en && en.enlace) || '') + '"></div></div>' +
      '<button class="btn primary mt" id="eA">' + (en && !en.resultado ? 'Guardar nueva fecha' : 'Agendar entrevista') + '</button></div>';
    var descartar = '<details class="mt"><summary class="small">Descartar a esta persona</summary><div class="copy mt"><input class="in" id="dM" placeholder="Motivo (queda en la hoja)"><button class="btn ghost" id="dD">Descartar</button></div></details>';
    var accion = '';
    if (f === '1 · Postulado') {
      accion = '<div class="card mt decide"><h3>¿Lo contactamos?</h3><p class="small muted">Si dices que sí, queda una actividad «Primer contacto» con fecha límite y un responsable que recibe el recordatorio por Slack.</p>' +
        '<div class="grid g2"><div><label class="f">Responsable</label><select class="in" id="kR">' + opcionesEquipo(pr.responsable || yo) + '</select></div><div><label class="f">Contactarlo a más tardar</label><input class="in" type="date" id="kL" value="' + enDias(r.config && r.config.CONTACTAR_DIAS || 2) + '"></div></div>' +
        '<div class="row-sb mt"><button class="btn primary" id="kSi">✅ Sí, contactar</button><div class="copy no-contactar"><input class="in" id="kM" placeholder="Si no: motivo"><button class="btn ghost" id="kNo">✖ No contactar</button></div></div></div>';
    } else if (f === '1a · Por contactar') {
      accion = '<div class="grid g2 mt2-0">' + contactoForm + agendar + '</div>' + descartar;
    } else if (f === '1b · En entrevista') {
      accion = (en ? '<div class="notice ok mt"><b>Entrevista inicial:</b> ' + esc(hora(en.inicio)) + ' con ' + esc(x.proceso.entrevistadorNombre || en.entrevistadorNombre || '') + (en.enlace ? ' · <a href="' + esc(en.enlace) + '" target="_blank" rel="noopener">Abrir enlace ↗</a>' : '') + '</div>' : '') +
        '<div class="card mt resultado"><h3>Resultado de la entrevista</h3><textarea class="in" id="rN" placeholder="Cómo le fue: comunicación, dominio técnico, disponibilidad…"></textarea>' +
        '<div class="row-sb mt"><button class="btn primary" id="rSi">✅ Aprobó</button><div class="copy no-contactar"><input class="in" id="rM" placeholder="Si no: motivo"><button class="btn ghost" id="rNo">✖ No aprobó</button></div></div>' +
        '<div id="rInv" class="inv-box card mt hidden"><h3>Crear su ruta en la plataforma</h3><div class="grid g2"><div><label class="f">Ruta</label><select class="in" id="ir"><option value="tutor"' + (rutaSug === 'tutor' ? ' selected' : '') + '>Tutor</option><option value="ventas"' + (rutaSug === 'ventas' ? ' selected' : '') + '>Ventas</option></select></div><div id="icw"><label class="f">Curso</label><select class="in" id="ic">' + Object.keys(r.cursos).map(function (k) { return '<option value="' + k + '">' + esc(r.cursos[k].nombre) + '</option>'; }).join('') + '</select></div>' +
        '<div><label class="f">Entrenador</label><select class="in" id="ie">' + opcionesEquipo(pr.responsable || yo, 'Sin asignar') + '</select></div><div><label class="f">Fecha límite para terminar la ruta</label><input class="in" type="date" id="il" value="' + enDias(rutaSug === 'ventas' ? (S.staff.config.PLAZO_DIAS_VENTAS || 10) : (S.staff.config.PLAZO_DIAS_TUTOR || 14)) + '"></div></div>' +
        '<button class="btn primary mt" id="rOk">Confirmar aprobación y crear enlace</button><div id="ires"></div></div></div>' + agendar + contactoForm + descartar;
    } else if (f === 'Descartado') {
      accion = '<div class="notice bad mt"><div class="row-sb"><div><b>Descartado</b>' + (pr.descarte ? ' · ' + esc(pr.descarte.motivo) + '<div class="small muted">' + esc(pr.descarte.por) + ' · ' + esc(fecha(pr.descarte.fecha)) + '</div>' : '') + '</div><button class="btn sm ghost" id="dR">Reabrir</button></div></div>';
    }
    var tareas = (pr.tareas || []).slice().sort(function (a, b) { return (a.hecha ? 1 : 0) - (b.hecha ? 1 : 0) || a.limite - b.limite; });
    var ahora = Date.now();
    var act = f === 'Descartado' ? '' : '<div class="card mt"><h3>📋 Actividades y plazos</h3>' +
      (sm && sm.pendientes.some(function (y) { return y.auto; }) ? sm.pendientes.filter(function (y) { return y.auto; }).map(function (y) { return '<div class="tarea ' + (y.vencida ? 'vencida' : '') + '"><span class="chk-ph">⏳</span><div style="flex:1"><b>' + esc(y.nombre) + '</b><div class="small muted">Automática · límite ' + esc(fecha(y.limite, true)) + '</div></div></div>'; }).join('') : '') +
      tareas.map(function (t) { var venc = !t.hecha && t.limite < ahora; return '<div class="tarea ' + (t.hecha ? 'hecha' : venc ? 'vencida' : '') + '"><input type="checkbox" data-th="' + esc(t.id) + '"' + (t.hecha ? ' checked' : '') + ' title="Marcar como hecha"><div style="flex:1"><b>' + esc(t.nombre) + '</b><div class="small muted">' + (t.hecha ? 'Hecha ' + esc(fecha(t.hecha)) : (venc ? '⏰ Venció ' : 'Límite ') + esc(fecha(t.limite, true))) + ' · ' + esc(t.por || '') + '</div></div>' + (t.tipo ? '' : '<button class="btn ghost sm" data-tq="' + esc(t.id) + '">Quitar</button>') + '</div>'; }).join('') +
      (!tareas.length && !(sm && sm.pendientes.length) ? '<p class="small muted">Sin actividades.</p>' : '') +
      '<div class="grid g3 mt"><input class="in" id="tN" placeholder="Nueva actividad (ej. enviar hoja de vida)"><input class="in" type="date" id="tL" value="' + enDias(2) + '"><button class="btn dark" id="tA">Agregar con plazo</button></div></div>';
    var hist = (pr.contactos || []).slice().reverse().map(function (c) { return '<li><div class="small"><b>' + esc(c.tipo) + '</b> · ' + fecha(c.fecha, true) + ' · ' + esc(c.por) + '</div><div>' + esc(c.nota) + '</div></li>'; }).join('');
    return paso + sem + accion + act + (hist ? '<div class="card mt"><h3>Historial de contactos</h3><ul class="hist">' + hist + '</ul></div>' : '');
  }

  function enlazarProceso(m, x, reabrir) {
    function enviar(q, msg, btn) {
      if (btn) btn.disabled = true;
      q.token = S.token; q.clave = x.clave;
      return API.llamar('staffPostulanteAccion', q).then(function (res) {
        toast(msg);
        if (res.postulante) { var i = P.datos.postulantes.indexOf(x); res.postulante.plataforma = null; if (i >= 0) P.datos.postulantes[i] = res.postulante; tablero(); reabrir(res.postulante); }
        return res;
      }).catch(function (e) { fail(e); if (btn) btn.disabled = false; throw e; });
    }
    function v(id) { var el = $(id, m); return el ? el.value : ''; }
    function on(id, fn) { var el = $(id, m); if (el) el.onclick = fn; }
    var pRes = $('#pRes', m); if (pRes) pRes.onchange = function () { enviar({ accion: 'responsable', responsable: this.value }, 'Responsable actualizado').catch(function () { }); };
    on('#kSi', function () { enviar({ accion: 'contactar', responsable: v('#kR'), limite: v('#kL') ? finDeDia(v('#kL')) : 0 }, 'Listo: pasa a «Por contactar»', this).catch(function () { }); });
    on('#kNo', function () { enviar({ accion: 'descartar', motivo: v('#kM') }, 'Descartado. El motivo quedó en la hoja', this).catch(function () { }); });
    on('#dD', function () { enviar({ accion: 'descartar', motivo: v('#dM') }, 'Descartado. El motivo quedó en la hoja', this).catch(function () { }); });
    on('#dR', function () { enviar({ accion: 'reabrir' }, 'Reabierto', this).catch(function () { }); });
    on('#cR', function () { enviar({ accion: 'contacto', tipo: v('#cT'), nota: v('#cN'), proximo: v('#cP') ? nueve(v('#cP')) : 0 }, 'Contacto registrado', this).catch(function () { }); });
    on('#eA', function () { enviar({ accion: 'entrevista', inicio: inicioDe(v('#eI')), entrevistador: v('#eE'), enlace: v('#eL') }, 'Entrevista agendada. El entrevistador recibe el recordatorio por Slack', this).catch(function () { }); });
    on('#rNo', function () { enviar({ accion: 'resultado', aprobado: false, motivo: v('#rM'), nota: v('#rN') }, 'Registrado: no aprobó', this).catch(function () { }); });
    on('#rSi', function () { $('#rInv', m).classList.remove('hidden'); $('#rInv', m).scrollIntoView({ behavior: 'smooth', block: 'center' }); });
    var ir = $('#ir', m); if (ir) { var sync = function () { $('#icw', m).style.visibility = ir.value === 'tutor' ? 'visible' : 'hidden'; }; ir.onchange = sync; sync(); }
    on('#rOk', function () {
      var b = this; b.disabled = true;
      API.llamar('staffPostulanteAccion', { token: S.token, clave: x.clave, accion: 'resultado', aprobado: true, nota: v('#rN'), ruta: v('#ir'), curso: v('#ic'), entrenador: v('#ie'), limite: v('#il') ? finDeDia(v('#il')) : 0 }).then(function (res) {
        $('#ires', m).innerHTML = '<div class="notice ok mt"><b>¡Aprobado!</b> Ya tiene su ruta. Envíale este enlace personal:<div class="copy mt"><input class="in" readonly value="' + esc(res.link) + '"><button class="btn ghost" data-act="copy" data-v="' + esc(res.link) + '">Copiar</button></div></div>';
        b.classList.add('hidden'); if (window.NUFx && NUFx.confeti) NUFx.confeti();
        P.datos = null; cargarStaff().then(function () { F.vista = 'postulantes'; }).catch(function () { });
      }).catch(function (e) { fail(e); b.disabled = false; });
    });
    on('#tA', function () { enviar({ accion: 'tarea', nombre: v('#tN'), limite: v('#tL') ? finDeDia(v('#tL')) : 0 }, 'Actividad agregada', this).catch(function () { }); });
    $$('[data-th]', m).forEach(function (c) { c.onchange = function () { enviar({ accion: 'tareaHecha', id: c.getAttribute('data-th') }, c.checked ? 'Actividad hecha' : 'Actividad pendiente').catch(function () { }); }; });
    $$('[data-tq]', m).forEach(function (c) { c.onclick = function () { enviar({ accion: 'tareaQuitar', id: c.getAttribute('data-tq') }, 'Actividad quitada', c).catch(function () { }); }; });
  }

  function modalPostulante(x) {
    if (!x) return;
    var r = P.datos, pl = x.plataforma;
    var bg = document.createElement('div'); bg.className = 'drawer-bg'; document.body.appendChild(bg);
    var m = document.createElement('div'); m.className = 'modal modal-wide'; document.body.appendChild(m);
    function cerrar() { m.remove(); bg.remove(); }
    bg.onclick = cerrar;
    var rutaSug = x.rol.indexOf('Ventas') === 0 || x.rol.indexOf('Promotor') === 0 ? 'ventas' : 'tutor';
    var previo = !pl && x.proceso;
    m.innerHTML = '<div class="row-sb"><div><h2 class="mb0">' + esc(x.nombre) + '</h2><div class="small muted">' + esc(x.rol) + ' · postuló ' + esc(x.fecha || '—') + (x.estadoPostulacion ? ' · estado en el formulario: ' + esc(x.estadoPostulacion) : '') + '</div></div><button class="btn ghost sm" id="mx">Cerrar</button></div>' +
      '<div class="grid g2 mt small"><div>✉️ ' + (x.email ? '<a href="mailto:' + esc(x.email) + '">' + esc(x.email) + '</a>' : '—') + '</div><div>📱 ' + (x.telefono ? '<a href="https://wa.me/' + esc(x.telefono.replace(/[^0-9]/g, '')) + '" target="_blank" rel="noopener">' + esc(x.telefono) + '</a>' : '—') + '</div><div>📍 ' + esc([x.ciudad, x.pais].filter(String).join(', ') || '—') + '</div><div>⭐ Puntaje ' + esc(x.puntaje == null ? '—' : x.puntaje) + (x.prioridad ? ' · prioridad ' + esc(x.prioridad) : '') + '</div></div>' +
      (x.origen ? '<p class="small mt mb0"><a href="' + esc(x.origen) + '" target="_blank" rel="noopener">Ver la postulación completa ↗</a></p>' : '') +
      (previo ? procesoHtml(x) : '') +
      '<div class="card mt"><div class="grid g2">' + (pl ? '<div><label class="f">Fase</label><div class="in ro">' + esc(x.fase) + '</div><div class="small muted">Se actualiza sola con su avance.</div></div>' : '') +
      '<div><label class="f">Cuenta de Slack</label><select class="in" id="ms">' + [''].concat(r.slackEstados).map(function (f) { return '<option value="' + esc(f) + '"' + (f === x.slack ? ' selected' : '') + '>' + esc(f || '—') + '</option>'; }).join('') + '</select></div></div>' +
      '<label class="f">Notas del equipo</label><textarea class="in" id="mn" placeholder="Disponibilidad, acuerdos, observaciones…">' + esc(x.notas) + '</textarea>' +
      '<div class="row-sb mt"><span class="small muted">' + (x.actualizado ? 'Actualizado ' + esc(x.actualizado) : '') + '</span><button class="btn dark" id="mg">Guardar notas</button></div></div>' +
      (pl ? '<div class="notice ok mt"><div class="row-sb"><div><b>En la plataforma</b> · ' + esc(pl.id) + ' · ' + pl.progreso.aprobadas + '/' + pl.progreso.total + ' etapas · ' + luz(pl.semaforo) + ' ' + esc(pl.semaforo.texto) + (pl.entrenador ? '<br>Entrenador: ' + esc(pl.entrenador) : '') + '</div><button class="btn sm primary" id="mo">Abrir su ficha</button></div></div>'
        : x.fase === 'Descartado' || x.fase === '1b · En entrevista' ? '' : '<details class="mt"><summary class="small">Invitar directo a la plataforma, sin entrevista</summary><div class="card mt inv-box"><p class="small muted">Crea su ruta de formación y un enlace personal para enviárselo.</p><div class="grid g3"><div><label class="f">Ruta</label><select class="in" id="jr"><option value="tutor"' + (rutaSug === 'tutor' ? ' selected' : '') + '>Tutor</option><option value="ventas"' + (rutaSug === 'ventas' ? ' selected' : '') + '>Ventas</option></select></div><div id="jcw"><label class="f">Curso</label><select class="in" id="jc">' + Object.keys(r.cursos).map(function (k) { return '<option value="' + k + '">' + esc(r.cursos[k].nombre) + '</option>'; }).join('') + '</select></div><div><label class="f">Entrenador</label><select class="in" id="je">' + opcionesEquipo(S.staff.staff.id, 'Sin asignar') + '</select></div></div><button class="btn primary mt" id="ji">Crear ruta y enlace</button><div id="jres"></div></div></details>');
    $('#mx', m).onclick = cerrar;
    $('#mg', m).onclick = function () {
      var c = { notas: $('#mn', m).value, slack: $('#ms', m).value };
      this.disabled = true; var b = this;
      API.llamar('staffPostulante', { token: S.token, clave: x.clave, cambios: c }).then(function () {
        x.notas = c.notas; x.slack = c.slack; if (c.slack === 'Listo' && pl) x.fase = '6 · Activo';
        toast('Guardado en la hoja Seguimiento'); b.disabled = false; tablero();
      }).catch(function (e) { fail(e); b.disabled = false; });
    };
    var mo = $('#mo', m); if (mo) mo.onclick = function () { cerrar(); abrirPersona(pl.id); };
    if (previo) enlazarProceso(m, x, function (nuevo) { var top = m.scrollTop; cerrar(); modalPostulante(nuevo); var mm = document.querySelector('.modal.modal-wide'); if (mm) mm.scrollTop = top; });
    var jr = $('#jr', m); if (jr) {
      var sync = function () { $('#jcw', m).style.visibility = jr.value === 'tutor' ? 'visible' : 'hidden'; }; jr.onchange = sync; sync();
      $('#ji', m).onclick = function () {
        this.disabled = true; var b = this;
        API.llamar('staffPostulanteInvitar', { token: S.token, clave: x.clave, ruta: jr.value, curso: $('#jc', m).value, entrenador: $('#je', m).value }).then(function (res) {
          $('#jres', m).innerHTML = '<div class="notice ok mt"><b>Listo.</b> Envíale este enlace personal:<div class="copy mt"><input class="in" readonly value="' + esc(res.link) + '"><button class="btn ghost" data-act="copy" data-v="' + esc(res.link) + '">Copiar</button></div></div>';
          b.classList.add('hidden'); P.datos = null; cargarStaff().catch(function () { });
        }).catch(function (e) { fail(e); b.disabled = false; });
      };
    }
  }

  // ------------------------------------------------------------ agenda del evaluador final
  function vAgenda() {
    var d = S.staff, ag = d.agenda || [];
    var prox = new Date(Date.now() + 86400000); prox.setMinutes(0, 0, 0); prox.setHours(10);
    var dflt = diaInput(prox.getTime()) + 'T10:00';
    var futuros = ag.filter(function (x) { return !x.pasado; }), pasados = ag.filter(function (x) { return x.pasado && x.reservadoPor; });
    function fila(x) {
      return '<div class="slot-row ' + (x.reservadoPor ? 'tomado' : '') + '"><div class="cal"><b>' + new Date(x.inicio).getDate() + '</b><span>' + new Date(x.inicio).toLocaleDateString('es-CO', { month: 'short' }) + '</span></div><div style="flex:1"><b>' + esc(hora(x.inicio)) + '</b><div class="small muted">' + x.minutos + ' min · ' + (x.ruta === 'todas' ? 'Tutores y ventas' : x.ruta === 'tutor' ? 'Solo tutores' : 'Solo ventas') + (x.enlace ? ' · <a href="' + esc(x.enlace) + '" target="_blank" rel="noopener">enlace</a>' : '') + '</div></div>' +
        (x.reservadoPor ? '<button class="chip ok k-btn" data-ver="' + esc(x.reservadoPor) + '">Reservado: ' + esc(x.reservadoNombre) + '</button>' : '<span class="chip grey">Libre</span>') + (x.pasado ? '' : ' <button class="btn ghost sm" data-quitar="' + esc(x.id) + '"' + (x.reservadoPor ? ' data-res="1"' : '') + '>Quitar</button>') + '</div>';
    }
    app.innerHTML = topbar('<span class="chip">' + esc(d.staff.nombre) + '</span>') +
      '<div class="wrap"><div class="row-sb mt2"><div><div class="eyebrow">Panel del entrenador</div><h2 class="mb0">Agenda del examen final</h2></div><button class="btn sm ghost" id="rel">Actualizar</button></div>' + tabsStaff() +
      '<div class="layout mt"><div><div class="card"><h3>Tus horarios</h3><p class="muted small">Los candidatos que llegan al examen final ven tus horarios libres y reservan uno desde su panel. Cada horario es para una persona.</p>' +
      (futuros.length ? futuros.map(fila).join('') : '<div class="empty small">Aún no publicas horarios. Agrega el primero a la derecha.</div>') +
      (pasados.length ? '<h3 class="mt2">Sesiones recientes</h3>' + pasados.map(fila).join('') : '') + '</div></div>' +
      '<aside class="side"><div class="card"><h3>Publicar horarios</h3><form id="af"><label class="f">Fecha y hora de inicio</label><input class="in" type="datetime-local" name="inicio" required value="' + dflt + '">' +
      '<div class="grid g2"><div><label class="f">Duración</label><select class="in" name="minutos"><option>20</option><option selected>30</option><option>45</option><option>60</option></select></div><div><label class="f">Seguidos</label><select class="in" name="repetir">' + [1, 2, 3, 4, 6, 8].map(function (n) { return '<option value="' + n + '">' + n + (n === 1 ? ' horario' : ' horarios') + '</option>'; }).join('') + '</select></div></div>' +
      '<label class="f">Para</label><select class="in" name="ruta"><option value="todas">Tutores y ventas</option><option value="tutor">Solo tutores</option><option value="ventas">Solo ventas</option></select>' +
      '<label class="f">Enlace de la reunión (Meet, Zoom)</label><input class="in" name="enlace" type="url" placeholder="https://meet.google.com/…"><button class="btn primary mt" style="width:100%">Publicar</button></form></div>' +
      '<div class="card"><h3>Avisos por Slack</h3><p class="muted small">Pega tu ID de miembro de Slack para recibir un mensaje cuando alguien reserve contigo o cuando toque contactar a tus asignados. En Slack: tu perfil → ⋮ → Copiar ID de miembro.</p><div class="copy"><input class="in" id="sid" placeholder="U0123ABCD" value="' + esc(d.staff.slack || '') + '"><button class="btn ghost" id="ssid">Guardar</button></div></div></aside></div></div>' + footer();
    enlazarTabs();
    $('#rel').onclick = function () { cargarStaff().catch(fail); };
    var f = $('#af');
    f.onsubmit = function (ev) {
      ev.preventDefault(); f.querySelector('button').disabled = true;
      API.llamar('staffAgenda', { token: S.token, accion: 'agregar', inicio: inicioDe(f.inicio.value), minutos: f.minutos.value, repetir: f.repetir.value, ruta: f.ruta.value, enlace: f.enlace.value })
        .then(function (r) { S.staff.agenda = r.agenda; toast('Horarios publicados'); vAgenda(); }).catch(function (e) { fail(e); f.querySelector('button').disabled = false; });
    };
    $$('[data-quitar]').forEach(function (b) { b.onclick = function () {
      if (!confirm(b.getAttribute('data-res') ? 'Este horario ya está reservado. Si lo quitas, la persona tendrá que elegir otro. ¿Continuar?' : '¿Quitar este horario?')) return;
      API.llamar('staffAgenda', { token: S.token, accion: 'quitar', slot: b.getAttribute('data-quitar') }).then(function (r) { S.staff.agenda = r.agenda; toast('Horario quitado'); vAgenda(); }).catch(fail);
    }; });
    $$('[data-ver]').forEach(function (b) { b.onclick = function () { abrirPersona(b.getAttribute('data-ver')); }; });
    $('#ssid').onclick = function () { API.llamar('staffAgenda', { token: S.token, accion: 'slack', slack: $('#sid').value }).then(function (r) { S.staff.staff.slack = r.slack; toast('ID de Slack guardado'); }).catch(fail); };
  }

  function tabla() {
    var d = S.staff, q = F.q.toLowerCase();
    var rows = d.candidatos.filter(function (x) {
      if (F.ruta !== 'todas' && x.ruta !== F.ruta) return false;
      if (F.filtro === 'pendientes' && d.pendientes.indexOf(x.id) < 0) return false;
      if (F.filtro === 'mios' && x.entrenador !== d.staff.id) return false;
      if (F.filtro === 'contactar' && !(x.activo && x.semaforo.contactoVencido)) return false;
      if (F.filtro === 'rojo' && !(x.activo && x.semaforo.color === 'rojo')) return false;
      if (F.filtro === 'activos' && (x.certId || !x.activo)) return false;
      if (F.filtro === 'certificados' && !x.certId) return false;
      return !q || (x.nombre + ' ' + x.email).toLowerCase().indexOf(q) >= 0;
    }).sort(['mios', 'contactar', 'rojo', 'activos'].indexOf(F.filtro) >= 0 ? function (a, b) { return a.semaforo.limite - b.semaforo.limite; } : function (a, b) { return b.progreso.aprobadas - a.progreso.aprobadas || b.creado - a.creado; });
    if (!rows.length) { $('#tbl').innerHTML = '<div class="card empty">' + (F.filtro === 'pendientes' ? '🎉 No hay nada pendiente por revisar.' : 'No hay candidatos con este filtro.') + '</div>'; return; }
    $('#tbl').innerHTML = '<table class="list"><thead><tr><th>Candidato</th><th>Ruta</th><th>Progreso</th><th>Etapa actual</th><th>Plazo</th><th>Índice</th><th></th></tr></thead><tbody>' + rows.map(function (x) {
      var sit = x.actual ? SIT[x.actual.situacion] : null;
      return '<tr class="click" data-id="' + esc(x.id) + '"><td><b>' + esc(x.nombre) + '</b>' + (x.activo ? '' : ' <span class="chip grey">inactivo</span>') + '<div class="small muted">' + esc(x.email || x.fuente || x.id) + '</div></td><td>' + (x.ruta === 'tutor' ? 'Tutor' + (x.curso ? ' · ' + esc(d.cursos[x.curso] ? d.cursos[x.curso].nombre : x.curso) : '') : 'Ventas') + '</td><td><span class="minibar"><i style="width:' + x.progreso.pct + '%"></i></span>' + x.progreso.aprobadas + '/' + x.progreso.total + '</td><td>' + (x.certId ? '<span class="chip ok">Certificado</span>' : x.actual ? esc(x.actual.nombre) + ' <span class="chip ' + sit[0] + '">' + sit[1] + '</span>' : '') + (x.banderas.length ? '<div class="flag">⚑ ' + esc(x.banderas.slice(0, 2).join(' · ')) + '</div>' : '') + '</td><td class="nowrap">' + luz(x.semaforo) + ' <span class="small">' + esc(x.semaforo.texto) + '</span>' + (x.activo && x.semaforo.contactoVencido ? '<div><span class="chip warn">📞 Contactar</span></div>' : '') + (x.reserva && x.reserva.inicio > Date.now() ? '<div class="small muted">📅 ' + fecha(x.reserva.inicio, true) + '</div>' : '') + '<div class="small muted">' + esc(x.entrenadorNombre || 'Sin entrenador') + '</div></td><td><b>' + (x.indice || '—') + '</b></td><td style="text-align:right">›</td></tr>';
    }).join('') + '</tbody></table>';
    $$('#tbl tr.click').forEach(function (tr) { tr.onclick = function () { abrirPersona(tr.getAttribute('data-id')); }; });
  }

  function cerrarDrawer() { $$('.drawer, .drawer-bg, .modal').forEach(function (x) { x.remove(); }); }

  function abrirPersona(id) {
    cerrarDrawer();
    var bg = document.createElement('div'); bg.className = 'drawer-bg'; bg.onclick = cerrarDrawer; document.body.appendChild(bg);
    var dr = document.createElement('div'); dr.className = 'drawer'; dr.innerHTML = '<div class="loading"><div class="spinner"></div></div>'; document.body.appendChild(dr);
    API.llamar('staffPersona', { token: S.token, id: id }).then(function (v) { pintarPersona(dr, v); }).catch(function (e) { fail(e); cerrarDrawer(); });
  }

  function pintarPersona(dr, v) {
    var p = v.persona, d = S.staff;
    var etapas = v.etapas.map(function (e, i) {
      var sit = SIT[e.situacion]; var st = v.estadoEtapas[e.id] || {};
      var calificable = (e.tipo === 'entrega' && e.situacion === 'en_revision') || (e.tipo === 'vivo' && e.situacion === 'disponible');
      var ent = st.entrega ? v.entregas.filter(function (x) { return x.id === st.entrega; })[0] : null;
      var entHtml = '';
      if (ent) { var defE = K.entregas[C.rubricaDe(p, C.etapa(p.ruta, e.id))] || { campos: [] }; var etq = {}; defE.campos.forEach(function (c) { etq[c.id] = c.etiqueta; }); entHtml = '<div class="notice mt small entrega-datos">' + Object.keys(ent.datos).map(function (k) { var val = ent.datos[k]; var larga = !/^https:\/\//.test(val) && val.length > 120; return '<div style="margin:6px 0"><b>' + esc(etq[k] || k) + '</b>' + (larga ? '<div class="resp-abierta">' + esc(val) + '</div>' : ': ' + (/^https:\/\//.test(val) ? '<a href="' + esc(val) + '" target="_blank" rel="noopener">' + esc(val) + '</a>' : esc(val))) + '</div>'; }).join('') + '<div class="muted">Enviado ' + fecha(ent.fecha, true) + '</div></div>' }
      return '<div class="stage ' + e.situacion + '" style="grid-template-columns:40px 1fr auto"><div class="num">' + (e.situacion === 'aprobada' ? '✓' : i + 1) + '</div><div><h3>' + esc(e.nombre) + ' <span class="chip ' + sit[0] + '">' + sit[1] + '</span></h3><div class="meta">' + (e.puntaje != null ? '<span class="chip ok">' + e.puntaje + '</span>' : '') + (st.puntajeUltimo != null && e.situacion !== 'aprobada' ? '<span class="chip bad">Último ' + st.puntajeUltimo + '</span>' : '') + '<span class="chip grey">Intentos ' + (e.intentos || 0) + '</span>' + (st.banderas && st.banderas.length ? '<span class="flag">⚑ ' + esc(st.banderas.join(' · ')) + '</span>' : '') + (st.evaluador ? '<span class="chip grey">Evaluó ' + esc(st.evaluador) + '</span>' : '') + '</div>' + (st.comentario ? '<p class="small mt">' + esc(st.comentario) + '</p>' : '') + entHtml + '</div><div style="display:flex;flex-direction:column;gap:6px">' + (calificable ? '<button class="btn primary sm" data-cal="' + e.id + '">Calificar</button>' : '') + (e.intentos && e.situacion !== 'aprobada' ? '<button class="btn ghost sm" data-reset="' + e.id + '">Reiniciar intentos</button>' : '') + '</div></div>';
    }).join('');
    var ints = v.intentos.length ? '<table class="tbl">' + v.intentos.sort(function (a, b) { return b.inicio - a.inicio; }).map(function (i) { return '<tr><td>' + esc(i.etapa) + '</td><td>' + fecha(i.inicio, true) + '</td><td>' + (i.enviado ? '<b>' + i.puntaje + '</b> ' + (i.aprobado ? '✓' : '✗') : '<span class="chip warn">en curso</span>') + '</td><td>' + (i.duracion ? Math.round(i.duracion / 60) + ' min' : '') + '</td><td class="flag">' + esc((i.banderas || []).join(' · ')) + '</td></tr>'; }).join('') + '</table>' : '<p class="muted small">Sin exámenes todavía.</p>';
    var sims = Object.keys(v.sims).length ? Object.keys(v.sims).map(function (k) { var s = v.sims[k]; return '<span class="chip ' + (s.critico ? 'bad' : s.mejor >= 60 ? 'ok' : 'warn') + '">' + esc(K.sims[k] ? K.sims[k].titulo : k) + ': ' + s.mejor + ' (' + s.intentos + ' int.)' + (s.critico ? ' · línea roja' : '') + '</span>'; }).join(' ') : '<span class="muted small">Sin simulaciones.</span>';
    dr.innerHTML = '<div class="dh"><div style="flex:1"><h2 class="mb0">' + esc(p.nombre) + '</h2><div class="small muted">' + esc(p.id) + ' · ' + esc(p.rutaNombre) + (p.cursoNombre ? ' · ' + esc(p.cursoNombre) : '') + (p.email ? ' · ' + esc(p.email) : '') + '</div></div><button class="btn ghost sm" id="dx">Cerrar</button></div><div class="db">' +
      '<div class="grid g3"><div class="card kpi"><b>' + v.progreso.aprobadas + '/' + v.progreso.total + '</b><span>etapas</span></div><div class="card kpi"><b>' + (v.indice || '—') + '</b><span>Índice Nuvika</span></div><div class="card kpi"><b>' + (v.cert ? esc(v.cert.nivel) : '—') + '</b><span>' + (v.cert ? (v.cert.estado === 'vigente' ? esc(v.cert.id) : 'REVOCADO') : 'certificado') + '</span></div></div>' +
      seguimientoHtml(v) +
      '<div class="card mt"><h3>Enlace personal</h3><div class="copy"><input class="in" readonly value="' + esc(p.link) + '"><button class="btn ghost" data-act="copy" data-v="' + esc(p.link) + '">Copiar</button></div><p class="small muted mt mb0">Fuente: ' + esc(p.fuente || '—') + (p.telefono ? ' · Tel: ' + esc(p.telefono) : '') + (p.pais ? ' · ' + esc(p.pais) : '') + '</p></div>' +
      '<h3 class="mt2">Etapas</h3><div class="timeline">' + etapas + '</div>' +
      '<h3 class="mt2">Simuladores</h3><div class="pill-list">' + sims + '</div>' +
      '<h3 class="mt2">Exámenes e integridad</h3>' + ints +
      '<h3 class="mt2">Notas internas</h3><textarea class="in" id="nt">' + esc(p.notas) + '</textarea><div class="row-sb mt"><div style="display:flex;gap:8px;flex-wrap:wrap">' + (v.cert ? (v.cert.estado === 'vigente' ? '<button class="btn danger sm" data-aj="revocar">Revocar certificado</button>' : '<button class="btn ghost sm" data-aj="restituir">Restituir certificado</button>') + '<a class="btn ghost sm" target="_blank" href="?c=' + encodeURIComponent(v.cert.id) + '">Ver certificado</a>' : '') + (p.activo ? '<button class="btn ghost sm" data-aj="desactivar">Desactivar enlace</button>' : '<button class="btn ghost sm" data-aj="activar">Activar enlace</button>') + '</div><button class="btn dark sm" id="snt">Guardar notas</button></div></div>';
    $('#dx', dr).onclick = cerrarDrawer;
    $$('[data-cal]', dr).forEach(function (b) { b.onclick = function () { modalRubrica(p, b.getAttribute('data-cal'), v); }; });
    $$('[data-reset]', dr).forEach(function (b) { b.onclick = function () { if (confirm('¿Reiniciar los intentos de esta etapa?')) ajustar(p.id, { accion: 'reiniciar_intentos', etapa: b.getAttribute('data-reset') }); }; });
    $$('[data-aj]', dr).forEach(function (b) { b.onclick = function () { var a = b.getAttribute('data-aj'); if (a === 'revocar' && !confirm('¿Revocar el certificado? La verificación pública lo mostrará como revocado.')) return; ajustar(p.id, { accion: a }); }; });
    $('#snt', dr).onclick = function () { ajustar(p.id, { accion: 'notas', notas: $('#nt', dr).value }, true); };
    enlazarSeguimiento(dr, p);
  }
  function seguimientoHtml(v) {
    var sg = v.seguimiento, sem = sg.semaforo, p = v.persona, ef = v.examenFinal;
    var hist = sg.contactos.slice().reverse().map(function (c) { return '<li><div class="small"><b>' + esc(c.tipo) + '</b> · ' + fecha(c.fecha, true) + ' · ' + esc(c.por) + '</div><div>' + esc(c.nota) + '</div></li>'; }).join('');
    return '<div class="card mt seg-card ' + sem.color + '"><div class="row-sb"><h3 class="mb0">Seguimiento del entrenador</h3><span class="sem-big">' + luz(sem) + ' ' + esc(sem.texto) + '</span></div>' +
      (sem.color !== 'azul' ? '<div class="semaforo-bar mt"><i style="width:' + sem.usado + '%"></i></div>' : '') +
      '<div class="grid g3 mt"><div><label class="f">Entrenador asignado</label><select class="in" id="sgE"><option value="">Sin asignar</option>' + v.equipo.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === sg.entrenador ? ' selected' : '') + '>' + esc(x.nombre) + '</option>'; }).join('') + '</select></div>' +
      '<div><label class="f">Fecha límite de la ruta</label><input class="in" type="date" id="sgL" value="' + diaInput(sem.limite) + '"></div>' +
      '<div><label class="f">Próximo contacto</label><input class="in" type="date" id="sgP" value="' + diaInput(sem.proximoContacto) + '"></div></div>' +
      (sem.contactoVencido ? '<div class="notice warn mt small">📞 Toca contactar a ' + esc(p.nombre.split(' ')[0]) + (sem.ultimoContacto ? '. Último contacto: ' + fecha(sem.ultimoContacto) + '.' : '. Aún no tiene contactos registrados.') + '</div>' : '') +
      (ef && ef.reserva ? '<div class="notice ok mt small">📅 Examen final reservado: <b>' + esc(hora(ef.reserva.inicio)) + '</b> con ' + esc(ef.reserva.evaluador) + '</div>' : ef && ef.situacion === 'disponible' ? '<div class="notice mt small">Ya puede reservar su examen final' + (ef.horarios.length ? ' (' + ef.horarios.length + ' horarios libres).' : ', pero no hay horarios publicados. Publica en «Mi agenda de examen final».') + '</div>' : '') +
      '<h3 class="mt2">Registrar avance o contacto</h3><div class="grid g3 lbl-row"><label class="f">Tipo de contacto</label><label class="f">Próximo contacto</label><span></span></div><div class="grid g3"><select class="in" id="sgT"><option value="">Tipo…</option><option>Llamada</option><option>WhatsApp</option><option>Correo</option><option>Sesión</option><option>Otro</option></select><input class="in" type="date" id="sgN" title="Próximo contacto" value="' + diaInput(Date.now() + (S.staff.config.CONTACTO_CADA_DIAS || 3) * 86400000) + '"><button class="btn dark" id="sgR">Registrar</button></div>' +
      '<textarea class="in mt" id="sgX" placeholder="Qué se habló, cómo va, qué se acordó. La fecha de al lado es el próximo contacto."></textarea>' +
      (hist ? '<ul class="hist">' + hist + '</ul>' : '<p class="small muted mt mb0">Sin contactos registrados.</p>') + '</div>';
  }
  function enlazarSeguimiento(dr, p) {
    function enviar(q, msg) { q.token = S.token; q.id = p.id; return API.llamar('staffSeguimiento', q).then(function () { toast(msg); return cargarStaff(); }).then(function () { abrirPersona(p.id); }).catch(fail); }
    $('#sgE', dr).onchange = function () { enviar({ accion: 'asignar', entrenador: this.value }, 'Entrenador asignado'); };
    $('#sgL', dr).onchange = function () { if (this.value) enviar({ accion: 'plazo', limite: finDeDia(this.value) }, 'Fecha límite actualizada'); };
    $('#sgP', dr).onchange = function () { if (this.value) enviar({ accion: 'proximo', proximo: nueve(this.value) }, 'Próximo contacto guardado'); };
    $('#sgR', dr).onclick = function () { this.disabled = true; var b = this; enviar({ accion: 'contacto', tipo: $('#sgT', dr).value, nota: $('#sgX', dr).value, proximo: $('#sgN', dr).value ? nueve($('#sgN', dr).value) : 0 }, 'Contacto registrado').then(function () { b.disabled = false; }); };
  }

  function ajustar(id, q, silencio) {
    q.token = S.token; q.id = id;
    API.llamar('staffAjustar', q).then(function () { toast(silencio ? 'Notas guardadas' : 'Listo'); return cargarStaff(); }).then(function () { abrirPersona(id); }).catch(fail);
  }

  function modalRubrica(p, etapaId, v) {
    var et = C.etapa(p.ruta, etapaId); var rub = C.RUBRICAS[C.rubricaDe(p, et)]; var minimo = C.minimoDe(p, et);
    var m = document.createElement('div'); m.className = 'modal'; m.style.width = 'min(640px,94vw)'; m.style.maxHeight = '90vh'; m.style.overflow = 'auto';
    m.innerHTML = '<h2>' + esc(rub.nombre) + '</h2><p class="muted small">' + esc(p.nombre) + ' · mínimo para aprobar: ' + minimo + '/100</p>' + rub.criterios.map(function (c) { return '<div class="rub"><div><b>' + esc(c.nombre) + '</b>' + (c.ayuda ? '<small>' + esc(c.ayuda) + '</small>' : '') + '</div><input class="in" type="number" min="0" max="' + c.max + '" step="1" data-c="' + c.id + '" placeholder="0–' + c.max + '"></div>'; }).join('') +
      '<div class="row-sb mt"><b>Total: <span id="rt">0</span>/100</b><span id="rr" class="chip grey">—</span></div><label class="f">Comentario para el candidato</label><textarea class="in" id="rc" placeholder="Fortalezas y qué mejorar"></textarea><div class="row-sb mt"><button class="btn ghost" id="rx">Cancelar</button><button class="btn primary" id="rs">Guardar calificación</button></div>';
    document.body.appendChild(m);
    function total() { var t = 0; $$('[data-c]', m).forEach(function (i) { t += Math.min(Number(i.max), Math.max(0, Number(i.value) || 0)); }); $('#rt', m).textContent = t; var ok = t >= minimo; $('#rr', m).className = 'chip ' + (ok ? 'ok' : 'bad'); $('#rr', m).textContent = ok ? 'Aprueba' : 'No aprueba'; }
    $$('[data-c]', m).forEach(function (i) { i.oninput = total; });
    $('#rx', m).onclick = function () { m.remove(); };
    $('#rs', m).onclick = function () {
      var val = {}; $$('[data-c]', m).forEach(function (i) { val[i.getAttribute('data-c')] = i.value; });
      this.disabled = true;
      API.llamar('staffCalificar', { token: S.token, id: p.id, etapa: etapaId, valores: val, comentario: $('#rc', m).value }).then(function (r) {
        m.remove(); toast(r.cert ? '🎓 ¡Certificado emitido! ' + r.cert.id : (r.aprobada ? 'Etapa aprobada con ' : 'Registrado: ') + r.puntaje);
        return cargarStaff().then(function () { abrirPersona(p.id); });
      }).catch(function (e) { fail(e); $('#rs', m).disabled = false; });
    };
  }

  function modalInvitar() {
    cerrarDrawer();
    var bg = document.createElement('div'); bg.className = 'drawer-bg'; document.body.appendChild(bg);
    var m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = '<h2>Invitar candidato</h2><p class="muted small">Se crea su ruta y un enlace personal para enviarle.</p><form id="if"><label class="f">Nombre completo</label><input class="in" name="nombre" required><label class="f">Correo</label><input class="in" name="email" type="email"><label class="f">Ruta</label><select class="in" name="ruta"><option value="tutor">Tutor</option><option value="ventas">Ventas</option></select><div id="cw"><label class="f">Curso que dictará</label><select class="in" name="curso">' + Object.keys(C.CURSOS).map(function (k) { return '<option value="' + k + '">' + esc(C.CURSOS[k].nombre) + '</option>'; }).join('') + '</select></div><div class="row-sb mt"><button type="button" class="btn ghost" id="ix">Cancelar</button><button class="btn primary">Crear enlace</button></div></form><div id="ir"></div>';
    document.body.appendChild(m);
    var f = $('#if', m);
    f.ruta.onchange = function () { $('#cw', m).classList.toggle('hidden', f.ruta.value !== 'tutor'); };
    function cerrar() { m.remove(); bg.remove(); }
    $('#ix', m).onclick = cerrar; bg.onclick = cerrar;
    f.onsubmit = function (ev) {
      ev.preventDefault(); f.querySelector('.primary').disabled = true;
      API.llamar('staffInvitar', { token: S.token, nombre: f.nombre.value, email: f.email.value, ruta: f.ruta.value, curso: f.curso.value }).then(function (r) {
        f.classList.add('hidden');
        $('#ir', m).innerHTML = '<div class="notice ok">Listo. Envíale este enlace:</div><div class="copy mt"><input class="in" readonly value="' + esc(r.link) + '"><button class="btn primary" data-act="copy" data-v="' + esc(r.link) + '">Copiar</button></div><div class="mt" style="text-align:right"><button class="btn ghost" id="ok2">Cerrar</button></div>';
        $('#ok2', m).onclick = function () { cerrar(); cargarStaff().catch(fail); };
      }).catch(function (e) { fail(e); f.querySelector('.primary').disabled = false; });
    };
  }

  // ============================================================ arranque
  function legacy() {
    // Los enlaces del portal anterior (tokens hexadecimales de 32 caracteres) siguen funcionando.
    var keys = ['t', 'e', 'r'];
    for (var i = 0; i < keys.length; i++) { var v = qs.get(keys[i]); if (v && (keys[i] === 'r' || /^[0-9a-f]{32}$/.test(v))) { location.replace('legacy/' + location.search); return true; } }
    return false;
  }

  if (legacy()) return;
  if (qs.get('v')) verificar(qs.get('v'));
  else if (qs.get('c')) certPublico(qs.get('c'));
  else if (qs.get('t')) candidato();
  else if (qs.get('e')) staffInit();
  else {
    portada();
    window.addEventListener('hashchange', function () { if (location.hash === '#verificar') verificar(''); else portada(); });
    if (location.hash === '#verificar') verificar('');
  }
})();
