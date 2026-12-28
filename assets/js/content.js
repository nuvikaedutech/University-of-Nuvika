/**
 * Nuvika University 2.0 · Contenido de formación (público)
 * ------------------------------------------------------------------
 * Módulos de estudio con micro-quiz y simuladores ramificados.
 * Este archivo es público a propósito: es material para aprender.
 * Las preguntas de los exámenes de certificación NO están aquí:
 * viven en el backend (Banco.gs) y el navegador nunca ve sus respuestas.
 *
 * Fuentes: Capacitación de tutores (webinar), guías del tutor de
 * Vacaciones con Roblox, examen de Unity, protocolo psicosocial,
 * kit de ventas, guía del vendedor de Roblox, manual de Minecraft,
 * presentación de Python y página de Unity para familias.
 */
var NUContent = (function () {
  'use strict';

  var modulos = [
    // =============================================================== TUTORES
    {
      id: 't1', ruta: 'tutor', icono: '🧬', minutos: 8,
      titulo: 'ADN pedagógico Nuvika',
      resumen: 'De jugadores a creadores: qué significa enseñar en Nuvika y qué no hacemos nunca en clase.',
      secciones: [
        { t: 'Nuestra idea en una frase', html: '<p><b>De jugadores a creadores.</b> Aprende, Crea, Juega, Programa. Usamos mundos que a los chicos ya les gustan (Roblox, Minecraft, Unity, un juego en Python) como punto de partida para aprender programación, lógica, diseño y resolución de problemas, <b>siempre con un tutor en vivo</b>.</p><p>No vendemos ni dictamos tiempo de pantalla: el niño diseña, construye, programa y presenta algo propio.</p>' },
        { t: 'El estándar de excelencia', html: '<div class="cols"><div class="col bad"><h4>Lo que NO buscamos</h4><ul><li>Monólogos teóricos con el alumno de espectador.</li><li>Leer diapositivas sin llevarlas al código.</li><li>Resolver el ejercicio por el niño.</li><li>Poca energía, lenguaje rígido o desinterés.</li></ul></div><div class="col good"><h4>Lo que SÍ es Nuvika</h4><ul><li>Mentores dinámicos que involucran al alumno desde el minuto uno.</li><li>Analogías simples y lenguaje para su edad.</li><li>El estudiante programa, crea y experimenta.</li><li>Refuerzo constructivo, paciencia y pensamiento crítico.</li></ul></div></div>' },
        { t: 'Preguntar en vez de hacer', html: '<p>La regla de oro: <b>el niño tiene el mouse</b>. Si está atascado, el tutor guía con preguntas:</p><ul><li>«¿Qué herramienta usarías para inclinar ese techo?»</li><li>«¿Qué crees que pasa si cambias este número?» (y luego lo comprueban con Play)</li><li>«Dime qué bloque o línea ves ahora.»</li></ul><p>Pedir que <b>predigan</b> antes de probar convierte cada error en aprendizaje.</p>' },
        { t: 'Lo que el tutor celebra', html: '<p>Evalúa el <b>progreso y las decisiones creativas</b>, no que todos construyan lo mismo. Destaca algo concreto: «Me encantó cómo giraste el techo de la cabaña». Un elogio específico vale más que diez «¡muy bien!».</p>' },
        { t: 'Cómo funciona tu ruta en Nuvika University', html: '<ul><li><b>Etapas en orden:</b> tu ruta tiene siete etapas y cada una se aprueba por separado. Al aprobar una se desbloquea la siguiente.</li><li><b>Formación:</b> en cada módulo ves primero los videos obligatorios (se pausan con preguntas) y luego el mini quiz. Necesitas 80 o más y puedes repetirlo.</li><li><b>Exámenes:</b> las preguntas salen al azar y con tiempo. Tienes <b>3 intentos</b> por etapa y, si no apruebas, esperas <b>24 horas</b> para el siguiente. En cada intento nuevo te salen primero preguntas que no has visto.</li><li><b>Línea roja:</b> en las preguntas de protección infantil, datos de menores y veracidad, un solo error reprueba la etapa aunque el puntaje sea alto.</li><li><b>Integridad:</b> salir de la pestaña más de 3 veces, enviar fuera de tiempo o responder demasiado rápido queda registrado. Enviar fuera de tiempo no aprueba.</li><li><b>Si usas los 3 intentos:</b> la etapa queda cerrada y debes escribirle a tu entrenador.</li><li><b>Plazo y acompañamiento:</b> tienes 14 días para completar la ruta (el semáforo te avisa) y tu entrenador te contacta al menos cada 3 días.</li><li><b>Índice Nuvika y certificado:</b> el índice es el promedio ponderado de tus etapas. Con 90 o más el certificado sale <b>con distinción</b>. Cualquiera puede comprobarlo con su código en «Verificar certificado».</li><li><b>Cuenta de Minecraft Education:</b> la del examen se pide a tu entrenador por Slack. No uses una cuenta personal ni la de otra persona.</li><li><b>Tu avance se guarda solo.</b> Si tienes un problema técnico, escribe al soporte por Telegram (enlace al pie de la página).</li></ul>' }
      ],
      quiz: [
        { q: 'Fallaste el juicio situacional en tu primer intento. ¿Qué pasa ahora?', o: ['Pierdes la ruta completa', 'Esperas 24 horas y puedes volver a intentarlo, con preguntas nuevas primero (hasta 3 intentos)', 'Puedes repetirlo de inmediato las veces que quieras', 'Te sale exactamente el mismo examen'], c: 1, e: 'Hay 3 intentos por etapa, con 24 horas de espera, y el sistema prioriza preguntas que aún no viste.' },
        { q: 'Un estudiante lleva 3 minutos atascado. ¿Qué hace un tutor Nuvika?', o: ['Toma el control remoto y lo resuelve para no perder tiempo', 'Le hace una pregunta guía y le pide que prediga qué pasará al probar', 'Le dice que lo vea en la grabación', 'Pasa al siguiente tema'], c: 1, e: 'Guiamos con preguntas; el niño mantiene el control.' },
        { q: '¿Cuál de estas frases describe mejor lo que hacemos?', o: ['Clases para jugar Roblox con amigos', 'Usamos los juegos que les gustan para que aprendan a crear y programar con un tutor en vivo', 'Cursos grabados de programación', 'Terapia a través de videojuegos'], c: 1, e: 'De jugadores a creadores, siempre con tutor en vivo.' },
        { q: '¿Qué tipo de elogio recomienda Nuvika?', o: ['«¡Muy bien!» a todos por igual', 'Uno concreto sobre una decisión del estudiante', 'Ninguno, para no distraer', 'Solo al que termina primero'], c: 1, e: 'El refuerzo específico construye confianza.' },
        { q: '¿Qué se evalúa en el proyecto de un estudiante?', o: ['Que quede idéntico al del tutor', 'Su progreso y sus decisiones creativas', 'La velocidad', 'La cantidad de objetos'], c: 1, e: 'Cada proyecto es distinto a propósito.' }
      ]
    },
    {
      id: 't2', ruta: 'tutor', icono: '⏱️', minutos: 10,
      titulo: 'La clase Nuvika en 4 fases',
      resumen: 'Conexión, concepto, práctica y cierre: tiempos, qué pasa en cada fase y cómo recuperar una clase atrasada.',
      secciones: [
        { t: 'Las 4 fases', html: '<div class="phases"><div><b>10 %</b><span>Conexión y apertura</span><small>Saludo cálido, revisión rápida, reto del día.</small></div><div><b>20 %</b><span>Concepto</span><small>Explicación breve y visual, analogías, preguntas de chequeo.</small></div><div class="big"><b>55 %</b><span>Práctica y código</span><small>El niño programa; el tutor orienta con preguntas.</small></div><div><b>15 %</b><span>Cierre</span><small>Recapitulación en palabras del estudiante, felicitación, reto para casa.</small></div></div>' },
        { t: 'Antes de clase (15 minutos antes)', html: '<ul class="check"><li>Herramienta instalada, actualizada y con sesión iniciada.</li><li>Proyecto de la clase descargado y probado.</li><li>Presentación abierta.</li><li>Micrófono, cámara y pantalla compartida probados.</li><li>Lista de cada estudiante (por ejemplo, el destino que eligió en la clase 1).</li></ul><p><b>Plan B:</b> si alguien no tiene la herramienta instalada, que siga tu pantalla y lo guías en la instalación durante la práctica.</p>' },
        { t: '«Yo lo hago, tú lo haces»', html: '<p>En la práctica guiada el tutor hace <b>un paso</b>, espera a que todos lo repliquen y sigue. Construye lento. Nadie se queda atrás porque nadie avanza solo.</p>' },
        { t: 'Si vas atrasado', html: '<p>Lo primero que se recorta es la <b>parte opcional o de extensión</b>, nunca el guardado ni el cierre. Mejor una misión pequeña que funcione que un sistema grande sin terminar. Prioriza: lo mínimo de la misión → probar → guardar → cierre.</p><p>Si alguien no guardó la clase anterior, no gastes más de 2 minutos recuperando: que reconstruya algo sencillo.</p>' }
      ],
      quiz: [
        { q: '¿Qué fase ocupa más tiempo en una clase Nuvika?', o: ['Concepto (teoría)', 'Práctica y código', 'Conexión', 'Cierre'], c: 1, e: '55 % del tiempo es práctica.' },
        { q: 'Vas 15 minutos atrasado. ¿Qué recortas primero?', o: ['El guardado del proyecto', 'El cierre y el reto para casa', 'La extensión opcional para quien va rápido', 'La revisión de errores'], c: 2, e: 'Nunca se recorta guardar ni cerrar.' },
        { q: '¿Qué significa «yo lo hago, tú lo haces»?', o: ['El tutor hace toda la práctica', 'El tutor hace un paso, todos lo replican y luego se avanza', 'Los estudiantes trabajan solos', 'Se graba y se mira después'], c: 1, e: 'Modelas un paso corto, todos lo repiten en su pantalla y solo entonces avanzas: nadie se queda atrás.' },
        { q: '¿Cómo debe ser el cierre ideal?', o: ['El tutor resume todo', 'El estudiante recapitula con sus palabras, se celebra el logro y queda un reto claro', 'Se termina cuando suena la hora', 'Se asigna una tarea larga'], c: 1, e: 'Cuando el estudiante lo dice con sus palabras, el aprendizaje se fija y tú compruebas qué entendió.' }
      ]
    },
    {
      id: 't3', ruta: 'tutor', icono: '🧭', minutos: 9,
      titulo: 'Manejo de grupo',
      resumen: 'El que se desconecta, el ansioso, el que se adelanta y el que se frustra: estrategias concretas.',
      secciones: [
        { t: 'Caso 1 · Alumno desconectado', html: '<p><b>Síntomas:</b> apaga la cámara, se distrae, tarda en responder.</p><ul><li>Llámalo por su nombre con una pregunta directa y motivadora.</li><li>Dale un rol activo: que comparta pantalla o guíe un paso.</li><li>Recuerda con amabilidad la regla de cámara activa.</li><li>Convierte la teoría en un reto inmediato.</li></ul>' },
        { t: 'Caso 2 · Desorganizado o ansioso', html: '<p><b>Síntomas:</b> ruido de fondo, va rezagado o se adelanta sin escuchar.</p><ul><li>Pide con respeto silenciar el micrófono si hay ruido.</li><li>Fracciona la instrucción: un solo paso por acción.</li><li>Comprobación constante: «Dime qué ves ahora».</li><li>Transmite seguridad: equivocarse es parte del juego.</li></ul>' },
        { t: 'Caso 3 · El que va rápido', html: '<p>No lo frenes ni lo dejes aburrirse: cada guía trae una columna <b>«Si va rápido»</b> (un segundo edificio, una pieza que brilla, dos tesoros). También puede ser «ayudante»: explicar a un compañero lo que hizo, sin tocar su proyecto.</p>' },
        { t: 'Caso 4 · El que se frustra', html: '<p>Valida primero («Es normal que no salga a la primera; a los creadores de juegos les pasa todo el tiempo»), luego reduce el reto a lo mínimo y celebra el primer avance. Cada guía trae la columna <b>«Si necesita apoyo»</b>: basta con suelo + camino + un objeto.</p>' }
      ],
      quiz: [
        { q: 'Lucas apagó la cámara y no responde. ¿Primera acción?', o: ['Ignorarlo para no exponerlo', 'Llamarlo por su nombre con una pregunta motivadora y darle un rol activo', 'Sacarlo de la clase', 'Escribirle a la familia en ese momento'], c: 1, e: 'Nombrarlo con calma y darle un rol lo reconecta sin exponerlo frente al grupo.' },
        { q: 'Un estudiante ansioso se pierde con instrucciones largas. ¿Qué haces?', o: ['Repites todo más rápido', 'Fraccionas: un paso por acción y compruebas qué ve', 'Le envías un video', 'Le pides que espere al final'], c: 1, e: 'Las instrucciones cortas y comprobadas bajan la ansiedad y evitan que se pierda.' },
        { q: 'Mateo terminó antes que todos. ¿Qué es lo mejor?', o: ['Que espere en silencio', 'Darle la extensión «si va rápido» o un rol de ayudante sin tocar proyectos ajenos', 'Pasar al tema siguiente con todo el grupo', 'Terminar la clase antes'], c: 1, e: 'El reto extra lo mantiene aprendiendo; tocar proyectos ajenos le quita la autoría a otros.' },
        { q: 'Sofía dice «soy mala para esto». ¿Qué respondes primero?', o: ['«No es para tanto»', 'Validas su emoción y reduces el reto a algo alcanzable', '«Mira cómo lo hizo Mateo»', 'Le resuelves el problema'], c: 1, e: 'Primero la emoción, luego un reto pequeño que pueda lograr para recuperar la confianza.' }
      ]
    },
    {
      id: 't4', ruta: 'tutor', icono: '🛡️', minutos: 12, critico: true,
      titulo: 'Bienestar y protección infantil',
      resumen: 'Línea roja de la certificación: qué hacer ante una señal de riesgo, cómo cuidar datos de menores y qué nunca hace un tutor.',
      secciones: [
        { t: 'Por qué es línea roja', html: '<p>Un tutor puede ser excelente en código y aun así no certificarse si falla aquí. En los exámenes, las preguntas de protección <b>no admiten error</b>.</p>' },
        { t: 'Ruta de bienestar', html: '<ol><li>Si un estudiante expresa tristeza persistente, acoso, mucha preocupación o que no tiene con quién hablar: <b>informa a coordinación ese mismo día</b>.</li><li><b>No lo interrogues</b> ni le prometas guardar secretos. Escucha con calma y agradece que lo cuente.</li><li>Coordinación decide si llama a la familia.</li><li>Si hay <b>cualquier señal de riesgo para la integridad del niño</b>, no se espera: coordinación contacta de inmediato a la familia y, si corresponde, a las autoridades de protección (en Colombia, ICBF: línea 141; denuncia en línea: Te Protejo).</li></ol>' },
        { t: 'Lo que NO somos', html: '<p>Nuestros tutores reciben formación psicosocial con el área de Psicología, pero la clase <b>no es terapia</b>. Nunca diagnosticamos («tiene TDAH», «es autista») ni le decimos eso a una familia. Si algo fue muy notorio y constante, se registra como observación y lo revisa coordinación.</p>' },
        { t: 'Datos de menores', html: '<ul><li>Los datos de un niño se usan solo para su proceso y se comparten solo con el personal autorizado (en Colombia aplica la Ley 1581 de 2012).</li><li>Nunca subas bitácoras, informes o capturas con datos de estudiantes a repositorios ni los compartas por grupos de mensajería.</li><li>Cuando los estudiantes comparten una captura del reto, recuérdales que no muestre nombre completo, usuario ni datos personales.</li><li>Los proyectos de Roblox nacen privados; publicarlos es decisión de la familia.</li></ul>' },
        { t: 'Seguridad digital en clase', html: '<p>El tutor modela buenas prácticas de forma natural: no compartir datos personales, no aceptar regalos ni monedas de extraños y avisar a un adulto si algo incomoda. Usa solo los canales oficiales del curso para comunicarte con estudiantes y familias.</p>' }
      ],
      quiz: [
        { q: 'Al final de clase, una estudiante te escribe que un adulto en un juego le pidió fotos. ¿Qué haces?', o: ['Le dices que lo bloquee y sigues la clase', 'La escuchas con calma, no la interrogas, no prometes secreto e informas a coordinación de inmediato', 'Le pides capturas de la conversación para investigar tú', 'Esperas a la próxima clase para ver si se repite'], c: 1, e: 'Riesgo para la integridad: coordinación actúa de inmediato.' },
        { q: 'Un estudiante te pide que no le cuentes a nadie que lo molestan en el colegio. ¿Qué respondes?', o: ['«Prometido, queda entre nosotros»', '«Gracias por contármelo. Para cuidarte necesito contárselo a una persona de Nuvika que sabe ayudar»', 'Le preguntas los nombres de quienes lo molestan', 'Cambias de tema'], c: 1, e: 'Nunca se promete secreto: la protección del niño va primero y coordinación sabe cómo actuar.' },
        { q: 'Notaste que un niño se distrae mucho. ¿Qué es correcto?', o: ['Decirle a la familia que puede tener TDAH', 'Registrarlo como observación solo si fue muy notorio y constante, sin diagnosticar', 'Publicarlo en el grupo de tutores con su nombre', 'Ignorarlo siempre'], c: 1, e: 'El tutor observa y registra hechos; no diagnostica. Solo lo notorio y constante se reporta.' },
        { q: '¿Dónde NO deben compartirse informes o capturas con datos de estudiantes?', o: ['En la carpeta privada de Drive autorizada', 'En grupos de mensajería o repositorios públicos', 'Con coordinación', 'En el informe a la familia del propio niño'], c: 1, e: 'Los datos de menores solo se comparten por los canales oficiales y con quien los necesita.' },
        { q: 'Si coordinación detecta un riesgo para la integridad de un niño en Colombia, ¿qué línea aparece en el protocolo?', o: ['ICBF 141', '123 de tránsito', 'La línea de ventas', 'Ninguna, solo se espera'], c: 0, e: 'Es la línea del ICBF que aparece en el protocolo. Coordinación es quien la activa.' }
      ]
    },
    {
      id: 't5', ruta: 'tutor', icono: '🧰', minutos: 7,
      titulo: 'Ecosistema y profesionalismo',
      resumen: 'Slack, Notion, Zoom, plataforma del tutor y del alumno, cámara, puntualidad y la evaluación psicosocial de la clase demo.',
      secciones: [
        { t: 'Tus herramientas', html: '<table class="tbl"><tr><th>Herramienta</th><th>Para qué</th></tr><tr><td><b>Slack</b></td><td>Coordinación diaria, incidencias y anuncios. Instálalo en el teléfono y en el PC.</td></tr><tr><td><b>Notion</b></td><td>Guías didácticas, protocolos y procedimientos. Tu primera fuente de consulta.</td></tr><tr><td><b>Plataforma del tutor</b></td><td>Planes de clase, metas, presentaciones oficiales.</td></tr><tr><td><b>Plataforma del alumno</b></td><td>Donde el estudiante resuelve retos. Es la pantalla que se comparte.</td></tr><tr><td><b>Zoom</b></td><td>Salón virtual de todas las clases. Cámara activa, audio limpio y sala de espera. El manejo completo está en el módulo «Docencia en línea profesional».</td></tr><tr><td><b>Telegram</b></td><td>Soporte de la academia: t.me/nuvika_support</td></tr></table>' },
        { t: 'Profesionalismo no negociable', html: '<ul class="check"><li>Puntualidad: conectado 15 minutos antes.</li><li>Cámara encendida, buena luz y fondo profesional.</li><li>Audio limpio, sin ruidos ajenos.</li><li>El estudiante comparte su pantalla; tú guías.</li></ul>' },
        { t: 'Evaluación de la clase demo', html: '<p>En la clase demo el estudiante llena su bitácora guiada por Cuny (12 frases, bienestar, intereses y dibujos) y el tutor completa la observación. El informe para la familia es <b>preliminar</b>, empieza por los logros y presenta el curso recomendado. El criterio del tutor prevalece sobre el cálculo.</p>' }
      ],
      quiz: [
        { q: '¿Cuál es tu primera fuente de consulta para protocolos y guías?', o: ['Notion', 'YouTube', 'Un grupo de WhatsApp', 'El chat de Roblox'], c: 0, e: 'Notion tiene las guías y protocolos oficiales: consúltalo antes de preguntar o improvisar.' },
        { q: '¿Quién comparte la pantalla durante la práctica?', o: ['Siempre el tutor', 'El estudiante, para que el tutor vea y guíe', 'Nadie', 'La familia'], c: 1, e: 'Si el estudiante comparte, ves lo que hace y lo guías sin hacer el trabajo por él.' },
        { q: 'El informe de la clase demo para la familia…', o: ['Es un diagnóstico psicológico', 'Es preliminar y empieza por los logros', 'Solo muestra fallas', 'Lo escribe ventas'], c: 1, e: 'Es una observación de una sola clase: preliminar, y siempre empieza por lo que el niño logró.' },
        { q: '¿Con cuánta anticipación te conectas?', o: ['Justo a la hora', '15 minutos antes', '5 minutos después', 'Cuando lleguen los estudiantes'], c: 1, e: 'Con 15 minutos pruebas audio, cámara, Zoom y materiales antes de que entren los niños.' }
      ]
    },
    {
      id: 't7', ruta: 'tutor', icono: '🎙️', minutos: 15, critico: true,
      titulo: 'Docencia en línea profesional',
      resumen: 'Cómo suena, se ve y se ordena una clase Nuvika en Zoom: voz sin muletillas, estructura clara, normas de respeto y manejo correcto de la plataforma.',
      secciones: [
        { t: 'Por qué este módulo es línea roja', html: '<p>El diploma de Nuvika dice que eres un <b>tutor profesional en línea</b>. Saber la tecnología no basta: la familia juzga la clase por cómo hablas, cómo la ordenas, cómo tratas a cada niño y si dominas Zoom. Todo esto se evalúa en tu examen final en vivo.</p>' },
        { t: '1. Tu voz: claridad y cero muletillas', html: '<p>En línea el micrófono amplifica todo. Las <b>muletillas</b> («eh», «emm», «amm», «este», «o sea», «¿me explico?», «básicamente») hacen que suenes inseguro y le quitan atención al niño.</p><ul class="check"><li><b>Pausa en vez de «emm»:</b> si necesitas pensar, calla un segundo. El silencio breve transmite seguridad.</li><li><b>Frases cortas:</b> una idea por frase. «Abre Explorer. Busca Workspace. Haz clic en la flecha.»</li><li><b>Prepara tus transiciones:</b> ten escritas las frases para pasar de una fase a otra («Ya vimos X; ahora vamos a Y»). Ahí es donde más aparecen las muletillas.</li><li><b>Ritmo y volumen:</b> un poco más lento que en una charla normal, con energía. Verifica tu nivel de audio antes de clase.</li><li><b>Vocabulario para niños:</b> explica cada término técnico la primera vez que lo dices, con un ejemplo cotidiano.</li><li><b>Práctica:</b> grábate 2 minutos explicando un tema del curso y cuenta tus muletillas. Repite hasta bajar a cero o casi cero.</li></ul>' },
        { t: '2. Orden claro de la clase', html: '<div class="phases"><div><b>1</b><span>Bienvenida</span><small>Saludo por nombre, lista y normas (5 min)</small></div><div><b>2</b><span>Objetivo</span><small>«Hoy vas a lograr…» en una frase</small></div><div><b>3</b><span>Práctica guiada</span><small>El niño comparte y crea; tú preguntas</small></div><div><b>4</b><span>Cierre</span><small>Repaso, logro de cada uno, guardar y adelanto</small></div></div><ul class="check"><li>Abre la clase con la <b>agenda visible</b>: qué haremos y en qué orden.</li><li>Anuncia cada cambio de fase y controla el tiempo: si un tema se alarga, recorta otro, pero nunca el cierre.</li><li>Una instrucción a la vez y confirma que todos la siguieron antes de dar la siguiente.</li><li>Termina a la hora. Pasarse de tiempo afecta a la familia y a la clase siguiente.</li></ul>' },
        { t: '3. Respeto y normas de la clase', html: '<ul class="check"><li>Llama a cada estudiante <b>por su nombre</b> y dale la palabra a todos, no solo a quien más habla.</li><li>Acuerda las normas en la primera clase: micrófono apagado mientras otro habla, levantar la mano (reacción de Zoom), chat solo para la clase, cámara según lo acordado con la familia.</li><li>Corrige en privado y con calma; reconoce en público. Nunca ridiculices un error ni compares estudiantes.</li><li>Tú también respetas la clase: cero celular, cero comer en cámara, cero hablar con otras personas en tu espacio, cero responder mensajes durante la clase.</li><li>Lenguaje siempre apropiado para niños: sin groserías, sin bromas de doble sentido, sin temas personales, políticos ni religiosos.</li><li>Si un niño falta al respeto: recuerda la norma con calma, ofrece una forma correcta de participar y, si se repite, registra el hecho y avisa a coordinación. Nunca lo expulses de la sala sin seguir el protocolo.</li></ul>' },
        { t: '4. Manejo correcto de Zoom', html: '<table class="tbl"><tr><th>Función</th><th>Cómo se usa en Nuvika</th></tr><tr><td><b>Sala de espera</b></td><td>Siempre activa. Admites a cada estudiante comparando su nombre con tu lista. Si alguien entra con un nombre que no reconoces, no lo admites y avisas a coordinación.</td></tr><tr><td><b>Nombre en pantalla</b></td><td>El tuyo: «Nombre · Tutor Nuvika». Pide a los estudiantes que usen su nombre real (puedes renombrarlos tú).</td></tr><tr><td><b>Silenciar</b></td><td>Silencia el ruido de fondo con respeto («Te silencio un momento porque hay ruido»). Nunca para callar a un niño que quiere participar.</td></tr><tr><td><b>Compartir pantalla</b></td><td>Antes de compartir, cierra pestañas, correos y notificaciones, y comparte solo la ventana necesaria, nunca todo el escritorio. Para practicar, <b>el estudiante comparte su pantalla</b> y tú guías.</td></tr><tr><td><b>Control remoto</b></td><td>Solo con permiso del estudiante, solo para mostrar dónde está algo y devolviendo el control de inmediato. Nunca para hacer el trabajo por él.</td></tr><tr><td><b>Anotar</b></td><td>Para señalar sobre la pantalla compartida («aquí está Explorer»). Más claro que describir con palabras.</td></tr><tr><td><b>Chat</b></td><td>Solo para la clase: enlaces, código y preguntas. Sin mensajes privados con estudiantes.</td></tr><tr><td><b>Grabación</b></td><td>Solo si la academia lo indica y con el consentimiento de la familia. Nunca grabes por tu cuenta ni guardes grabaciones en tu equipo personal.</td></tr><tr><td><b>Salas para grupos</b></td><td>Si las usas, pasa por cada sala y no dejes a un niño solo con otro sin supervisión por mucho tiempo.</td></tr></table>' },
        { t: '5. Imagen, entorno y plan B', html: '<ul class="check"><li>Cámara a la altura de los ojos, luz de frente, fondo ordenado o fondo de Nuvika. Ropa adecuada.</li><li>Audífonos con micrófono para evitar eco. Prueba de audio y video 15 minutos antes.</li><li>Ten abiertos antes de empezar: la presentación oficial, la plataforma del alumno y tu lista.</li><li><b>Plan B:</b> si se cae tu internet, vuelve a entrar con datos del celular y avisa por Slack a coordinación. Si se cae un estudiante, sigue con el grupo y ponlo al día cuando regrese.</li><li>Al terminar, eres el último en salir: confirma que todos salieron y finaliza la reunión para todos.</li></ul>' }
      ],
      quiz: [
        { q: 'Estás explicando y no recuerdas la palabra que buscas. ¿Qué haces?', o: ['Dices «emmm…» hasta recordarla', 'Haces una pausa breve en silencio y sigues con una frase corta', 'Cambias de tema', 'Le pides a un estudiante que hable'], c: 1, e: 'La pausa breve reemplaza a la muletilla y transmite seguridad.' },
        { q: 'Al iniciar la clase en Zoom aparece en la sala de espera alguien con un nombre que no está en tu lista. ¿Qué haces?', o: ['Lo admites para no hacerlo esperar', 'No lo admites y avisas a coordinación', 'Lo admites y le preguntas quién es frente a todos', 'Desactivas la sala de espera'], c: 1, e: 'Solo entran estudiantes inscritos. La seguridad de los niños va primero.' },
        { q: 'Vas a compartir tu pantalla para mostrar la presentación. ¿Qué es lo correcto?', o: ['Compartir todo el escritorio', 'Cerrar notificaciones y compartir solo la ventana de la presentación', 'Compartir con el correo abierto', 'Pedirle a la familia que comparta'], c: 1, e: 'Compartes solo lo necesario para no exponer chats, correos ni datos.' },
        { q: 'Un estudiante no logra hacer un paso. ¿Cómo usas el control remoto de Zoom?', o: ['Tomo el control y termino el proyecto por él', 'Le pido permiso, le muestro dónde está la opción y le devuelvo el control de inmediato', 'Nunca le ayudo', 'Le pido su contraseña'], c: 1, e: 'El niño tiene el mouse; el control remoto solo para señalar, con permiso.' },
        { q: '¿Puedes grabar la clase por tu cuenta para revisarla después?', o: ['Sí, en mi computador personal', 'Solo si la academia lo indica y con consentimiento de la familia', 'Sí, si no la comparto', 'Sí, con el celular'], c: 1, e: 'Las grabaciones de menores solo con autorización y consentimiento.' },
        { q: '¿Cuál es el orden correcto de una clase Nuvika?', o: ['Práctica, bienvenida, cierre', 'Bienvenida, objetivo, práctica guiada y cierre', 'Teoría durante toda la hora', 'Cierre al inicio para ahorrar tiempo'], c: 1, e: 'Las 4 fases dan orden y seguridad a los estudiantes.' }
      ]
    },
    // --- módulo del curso (uno por curso; se exige solo el del curso del candidato)
    {
      id: 't6r', ruta: 'tutor', curso: 'roblox', icono: '🏝️', minutos: 12,
      titulo: 'Tu curso: Vacaciones con Roblox',
      resumen: 'Las 6 clases del destino vacacional en Roblox Studio, los scripts de Luau y los errores que verás.',
      secciones: [
        { t: 'El recorrido', html: '<table class="tbl"><tr><th>Clase</th><th>Meta</th></tr><tr><td>1 · ¡Manos a la construcción!</td><td>Explorer, Properties, Workspace, Viewport y Play. Move, Scale y Rotate. Primera zona y guardar.</td></tr><tr><td>2 · ¡Diseñamos nuestro paraíso!</td><td>Organizar el escenario, una silla paso a paso y Group (Ctrl+G).</td></tr><tr><td>3 · ¡Decoremos nuestro mundo!</td><td>Color vs. material y luz con Lighting → ClockTime (14 día, 17.5 atardecer, 0 noche).</td></tr><tr><td>4 · ¡Damos vida a nuestro mundo!</td><td>Primer Script en Luau: evento Touched → acción (la pieza mágica).</td></tr><tr><td>5 · ¡Creamos un reto!</td><td>Objetivo, acciones y condición de éxito: el tesoro y la puerta secreta.</td></tr><tr><td>6 · ¡El gran estreno!</td><td>Pulir, probar como jugador y presentar a la familia.</td></tr></table>' },
        { t: 'Atajos y trucos', html: '<ul><li>Move = flechas, Scale = esferas, Rotate = anillos.</li><li>Cámara: W A S D, clic derecho sostenido para girar, rueda para acercar, F para enfocar el objeto.</li><li>Si al dar Play las piezas se caen: <b>Anchor</b>. Es el error más común de la clase 1.</li><li>No aparezco en mi zona: mover el <b>SpawnLocation</b>.</li><li>Guardar: File → Save to Roblox; debe aparecer en My Games.</li></ul>' },
        { t: 'El primer script', html: '<pre class="code">local pieza = script.Parent\nlocal activada = false\n\npieza.Touched:Connect(function(objeto)\n    if activada then\n        return\n    end\n    activada = true\n    pieza.BrickColor = BrickColor.new("Bright green")\n    print("¡La pieza mágica se ha activado!")\nend)</pre><p>El Script va <b>dentro</b> de la pieza en Explorer (botón +). Si no pasa nada, casi siempre quedó fuera. Texto rojo en Output = error de escritura. Usa Script normal, no LocalScript.</p>' },
        { t: 'El reto de la clase 5', html: '<p>En el tesoro se verifica que quien toca es un jugador con <code>FindFirstChild("Humanoid")</code>. La puerta se busca con <code>workspace:WaitForChild("PuertaSecreta")</code>: debe llamarse exactamente así y estar directamente en Workspace, si no aparece «Infinite yield possible». La condición de éxito tiene que <b>verse</b> en el juego: un print en Output no lo ve el jugador.</p>' }
      ],
      quiz: [
        { q: 'Al pulsar Play, la cabaña se desarma. ¿Qué falta?', o: ['Group', 'Anchor', 'Un Script', 'ClockTime'], c: 1, e: 'Anchored fija las piezas: sin ella, la gravedad las mueve al dar Play.' },
        { q: '¿Dónde se inserta el Script de la pieza mágica?', o: ['En ServerStorage', 'Dentro de la pieza, en Explorer', 'En Lighting', 'En un LocalScript del jugador'], c: 1, e: 'El script va dentro de la pieza para que script.Parent sea esa pieza.' },
        { q: 'Output dice «Infinite yield possible on PuertaSecreta». ¿Causa probable?', o: ['El tesoro no tiene Anchor', 'La puerta no se llama exactamente así o está dentro de un grupo', 'Falta print', 'El ClockTime está en 0'], c: 1, e: 'WaitForChild espera un objeto con ese nombre exacto; si cambia el nombre o está dentro de un grupo, nunca lo encuentra.' },
        { q: '¿Qué valor de ClockTime da un atardecer?', o: ['0', '14', '17.5', '24'], c: 2, e: 'ClockTime usa horas del día: 17.5 son las 5:30 p. m., un atardecer.' },
        { q: '¿Qué hace FindFirstChild("Humanoid") en el script del tesoro?', o: ['Cambia el color', 'Comprueba que lo tocó un jugador y no otra pieza', 'Hace invisible el tesoro', 'Guarda el juego'], c: 1, e: 'Solo los personajes tienen Humanoid: así el tesoro reacciona a jugadores y no a cualquier pieza.' }
      ]
    },
    {
      id: 't6u', ruta: 'tutor', curso: 'unity', icono: '🧗', minutos: 12,
      titulo: 'Tu curso: Parkour 3D en Unity',
      resumen: 'Interfaz, física, los scripts del curso (RespawnJugador, Moneda, ContadorPuntos, PortalMeta, EfectosSonido) y compilación.',
      secciones: [
        { t: 'Interfaz que usarás desde el minuto uno', html: '<ul><li><b>Hierarchy</b>: lista de objetos del mundo. <b>Project</b>: la «mochila» de archivos. <b>Inspector</b>: propiedades del objeto. <b>Console</b>: mensajes y errores.</li><li>W mover, E rotar, R escalar (se practica con «Simón dice»).</li><li>Ctrl + D duplica y la copia nace justo encima del original.</li><li>Asterisco junto al nombre = cambios sin guardar (Ctrl + S).</li><li>Lo que se cambia con Play activado se pierde al detenerlo.</li></ul>' },
        { t: 'Física: colliders, triggers y tags', html: '<p>Un collider normal es sólido; con <b>Is Trigger</b> se atraviesa pero avisa al script. Las plataformas usan collider normal. El script pregunta por la etiqueta: <code>CompareTag("Lava")</code>, con L mayúscula. Crear el Tag con Add Tag no basta: hay que <b>asignarlo</b> al objeto.</p>' },
        { t: 'Los scripts del curso', html: '<ul><li><b>RespawnJugador</b>: <code>controlador.enabled = false</code> antes de mover al personaje, para que el CharacterController no lo devuelva.</li><li><b>Moneda</b>: gira con <code>Time.deltaTime</code> para que la velocidad no dependa de los FPS.</li><li><b>ContadorPuntos</b>: <code>public static ContadorPuntos instancia</code> para que cualquier moneda lo encuentre.</li><li><b>PortalMeta</b>: <code>Invoke(nameof(Viajar), espera)</code> llama a Viajar después de unos segundos.</li><li><b>EfectosSonido</b>: el sonido de la moneda se toca desde un objeto que no se destruye.</li></ul>' },
        { t: 'Clases 5 y 6', html: '<p>Partículas que explotan al dar Play: desactivar <b>Play On Awake</b>. Cuadrados rosados: material/shader incompatible. Música que se repite: <b>Loop</b>. Para enviar el juego a la familia se comparte la <b>carpeta completa de la compilación</b> (comprimida), no solo el .exe.</p>' }
      ],
      quiz: [
        { q: '¿Qué panel muestra la lista de objetos del mundo?', o: ['Inspector', 'Hierarchy', 'Project', 'Console'], c: 1, e: 'Hierarchy lista los objetos de la escena; Project muestra los archivos.' },
        { q: 'La moneda debe atravesarse y sumar puntos. ¿Cómo es su collider?', o: ['Normal, sin Is Trigger', 'Con Is Trigger', 'Sin collider', 'Mesh Collider sólido'], c: 1, e: 'Is Trigger detecta el contacto sin bloquear al jugador.' },
        { q: '¿Para qué se usa Time.deltaTime en Moneda?', o: ['Para que gire igual sin importar los FPS', 'Para destruirla', 'Para sumar puntos', 'Para el sonido'], c: 0, e: 'deltaTime ajusta el giro al tiempo real de cada frame, así gira igual en cualquier computador.' },
        { q: 'Las chispas explotan apenas se pulsa Play. ¿Qué casilla revisar?', o: ['Loop', 'Play On Awake', 'Is Trigger', 'Static'], c: 1, e: 'Play On Awake hace que las partículas empiecen apenas inicia la escena.' }
      ]
    },
    {
      id: 't6m', ruta: 'tutor', curso: 'minecraft', icono: '⛏️', minutos: 10,
      titulo: 'Tu curso: Programa Minecraft',
      resumen: 'De construir a mano a planificar y programar: coordenadas, secuencias, ciclos, variables, condicionales y depuración.',
      secciones: [
        { t: 'Qué aprende el estudiante', html: '<table class="tbl"><tr><th>En el mundo</th><th>Concepto</th></tr><tr><td>Ubicar bloques y objetos</td><td>Coordenadas y orientación espacial</td></tr><tr><td>Dar instrucciones al agente</td><td>Algoritmos y secuencias</td></tr><tr><td>Repetir acciones automáticamente</td><td>Ciclos o bucles</td></tr><tr><td>Guardar o modificar valores</td><td>Variables y datos</td></tr><tr><td>Crear reglas</td><td>Lógica condicional</td></tr><tr><td>Probar y corregir</td><td>Depuración</td></tr></table>' },
        { t: 'Cómo son las clases', html: '<ol><li>Conocemos al estudiante: edad, intereses, experiencia.</li><li>Explicamos y demostramos con ejemplos claros.</li><li>Practicamos con dirección docente.</li><li>Revisamos, manejamos la frustración y mejoramos.</li><li>Orientamos la creación de proyectos propios.</li></ol><p>Edades orientativas: 8 a 12 años. Los conceptos se introducen de forma progresiva: nadie los domina en una sola clase.</p>' },
        { t: 'El valor diferencial', html: '<p>Atención personalizada y acompañamiento psicosocial: el tutor observa ritmo, intereses y nivel, guía, escucha y explica, y recibe formación con el área de Psicología.</p>' },
        { t: 'Tu cuenta de Minecraft Education', html: '<div class="notice warn"><b>Importante:</b> la cuenta de Minecraft Education para practicar y presentar el examen <b>se la pides a tu entrenador</b>. No uses una cuenta personal, de un colegio ni de un estudiante, y no compres una licencia.</div><ul class="check"><li>Escríbele a tu entrenador por Slack apenas empieces este módulo: «Hola, estoy en el módulo de Minecraft y necesito la cuenta de práctica».</li><li>La cuenta tiene <b>intentos limitados</b>: planifica en papel la torre y la casa antes de entrar.</li><li>No cambies la contraseña ni compartas la cuenta. Al terminar, cierra sesión.</li><li>Si no puedes entrar, avisa a tu entrenador; no crees otra cuenta.</li></ul>' }
      ],
      quiz: [
        { q: '¿Cómo consigues la cuenta de Minecraft Education para practicar y presentar el examen?', o: ['Creo una cuenta personal', 'Se la pido a mi entrenador', 'Uso la cuenta de un estudiante', 'Compro una licencia'], c: 1, e: 'La cuenta la entrega tu entrenador y tiene intentos limitados.' },
        { q: 'Un estudiante copia 10 veces la misma instrucción al agente. ¿Qué concepto le presentas?', o: ['Variables', 'Ciclos o bucles', 'Coordenadas', 'Depuración'], c: 1, e: 'Repetir una instrucción muchas veces es la señal para introducir un ciclo.' },
        { q: '«Si hay lava adelante, el agente gira». ¿Qué concepto es?', o: ['Lógica condicional', 'Secuencia', 'Ciclo', 'Coordenadas'], c: 0, e: '«Si pasa algo, entonces…» es una condición.' },
        { q: 'El programa del agente no hace lo esperado. ¿Qué etapa trabajas?', o: ['Depuración: observar, encontrar la causa y probar', 'Borrar todo', 'Cambiar de mundo', 'Pasar al siguiente tema'], c: 0, e: 'Depurar es observar, encontrar la causa, cambiar una cosa y volver a probar.' },
        { q: '¿Cuál es la edad orientativa del programa?', o: ['5 a 7 años', '8 a 12 años', '16 a 18 años', 'Adultos'], c: 1, e: 'El programa está pensado para 8 a 12 años; 13 según el caso.' }
      ]
    },
    {
      id: 't6p', ruta: 'tutor', curso: 'python', icono: '🐍', minutos: 10,
      titulo: 'Tu curso: Python · Viaje misterioso',
      resumen: 'Lila, el bosque oscuro, las 15 fallas y Pixel-Py-Lab: aprender Python reparando un juego.',
      secciones: [
        { t: 'La idea', html: '<p>Cada estudiante (desde 12 años, sin experiencia) recibe una versión beta del juego de Lila con <b>15 fallas intencionales</b> y las corrige, una línea por reto, hasta tener un videojuego propio con personajes, nivel, historia, música y menú.</p>' },
        { t: 'La metodología de 4 pasos', html: '<div class="phases"><div><b>1</b><span>Observar</span><small>¿Qué ocurre en el juego?</small></div><div><b>2</b><span>Encontrar</span><small>¿Dónde está el problema?</small></div><div><b>3</b><span>Modificar</span><small>¿Qué cambio necesita?</small></div><div><b>4</b><span>Probar</span><small>¿Ahora funciona?</small></div></div>' },
        { t: 'Las 6 sesiones', html: '<ol><li>Conoce el laboratorio y dibuja tu mundo.</li><li>Lee el código y repara las variables.</li><li>Haz que Lila se mueva bien.</li><li>Enemigos, disparos y poderes.</li><li>Reglas del juego y mi propio nivel.</li><li>Historia, música y menú.</li></ol><p>Una tutora por cada 5 o 6 estudiantes. Si alguien falta o pierde su archivo, recibe una copia y la tutora lo pone al día.</p>' },
        { t: 'Pixel-Py-Lab', html: '<p>Laboratorio en el navegador: código, editor de pixel art, creador de melodías y juego, sin instalar nada, sin cuentas, sin chat ni publicidad. El proyecto se guarda localmente: <b>guardar al cerrar cada clase</b> es parte del logro mínimo.</p>' }
      ],
      quiz: [
        { q: 'Lila suma -10 puntos al recoger un cristal. ¿Qué paso de la metodología viene después de «Observar»?', o: ['Probar', 'Encontrar dónde está el problema', 'Borrar el juego', 'Publicar'], c: 1, e: 'Observar, encontrar, modificar y probar: después de ver el problema hay que ubicar la línea.' },
        { q: '¿Cuántas fallas intencionales tiene la versión beta?', o: ['5', '10', '15', '30'], c: 2, e: 'La versión beta trae 15 fallas: una por reto.' },
        { q: '¿Qué NO tiene Pixel-Py-Lab?', o: ['Editor de pixel art', 'Chat y publicidad', 'Creador de música', 'Editor de código'], c: 1, e: 'Pixel-Py-Lab no tiene chat ni publicidad: es un entorno seguro para menores.' },
        { q: 'Un estudiante faltó a la sesión 3. ¿Qué pasa?', o: ['Pierde el curso', 'Recibe una copia del proyecto y la tutora lo pone al día', 'Debe empezar de cero', 'Se le cobra la clase'], c: 1, e: 'Nadie pierde el curso por faltar: recibe la copia del proyecto y la tutora lo pone al día.' }
      ]
    },

    // =============================================================== VENTAS
    {
      id: 'v1', ruta: 'ventas', icono: '🤝', minutos: 6,
      titulo: 'Cómo trabajamos',
      resumen: 'Asesoría comercial independiente: qué pone Nuvika, qué te pedimos y por qué registrar cada contacto.',
      secciones: [
        { t: 'Trabajas de forma independiente', html: '<p>Formas parte del equipo de asesores comerciales externos. Organizas tu tiempo y tu forma de buscar clientes. Ganas una <b>comisión sobre lo efectivamente cobrado</b>, según el acuerdo de colaboración que firmes. Si algo de esta formación no coincide con el acuerdo, manda el acuerdo.</p>' },
        { t: 'Lo que Nuvika pone', html: '<ul><li>Los cursos, los tutores y las clases en vivo.</li><li>Materiales, precios oficiales y respuestas a dudas.</li><li>Contactos de redes y colegios que te presentamos.</li><li>Inscripción, cobro y atención académica.</li></ul>' },
        { t: 'Lo que te pedimos', html: '<ul class="check"><li><b>Registrar cada contacto</b>: quién lo trajo y quién cerró. Sin registro no hay forma de asignar la comisión.</li><li><b>No inventar</b> precios, descuentos, horarios ni políticas: «Lo confirmo con el equipo y te escribo hoy».</li><li><b>Cuidar los datos</b> de los niños y sus familias: solo para la venta, nunca con terceros.</li><li><b>Avisar a coordinación el mismo día</b> si una familia cuenta una situación de riesgo.</li><li>Si usas tu WhatsApp, preséntate siempre como asesor/a de Nuvika y usa los mensajes oficiales.</li></ul>' },
        { t: 'Cómo funciona tu ruta en Nuvika University', html: '<ul><li><b>Etapas en orden:</b> tu ruta tiene seis etapas y cada una se aprueba por separado. Al aprobar una se desbloquea la siguiente.</li><li><b>Formación:</b> en cada módulo ves primero los videos obligatorios (se pausan con preguntas) y luego el mini quiz. Necesitas 80 o más y puedes repetirlo.</li><li><b>Exámenes:</b> las preguntas salen al azar y con tiempo. Tienes <b>3 intentos</b> por etapa y, si no apruebas, esperas <b>24 horas</b> para el siguiente. En cada intento nuevo te salen primero preguntas que no has visto.</li><li><b>Línea roja:</b> en las preguntas de protección infantil, datos de menores y veracidad, un solo error reprueba la etapa aunque el puntaje sea alto.</li><li><b>Integridad:</b> salir de la pestaña más de 3 veces, enviar fuera de tiempo o responder demasiado rápido queda registrado. Enviar fuera de tiempo no aprueba.</li><li><b>Si usas los 3 intentos:</b> la etapa queda cerrada y debes escribirle a tu entrenador.</li><li><b>Plazo y acompañamiento:</b> tienes 10 días para completar la ruta (el semáforo te avisa) y tu entrenador te contacta al menos cada 3 días.</li><li><b>Índice Nuvika y certificado:</b> el índice es el promedio ponderado de tus etapas. Con 90 o más el certificado sale <b>con distinción</b>. Cualquiera puede comprobarlo con su código en «Verificar certificado».</li><li><b>Kit de ventas:</b> los precios y las comisiones están solo en tu panel. Nunca envíes a una familia un dato que no esté escrito en el kit.</li><li><b>Tu avance se guarda solo.</b> Si tienes un problema técnico, escribe al soporte por Telegram (enlace al pie de la página).</li></ul>' }
      ],
      quiz: [
        { q: 'Fallaste el juicio situacional en tu primer intento. ¿Qué pasa ahora?', o: ['Pierdes la ruta completa', 'Esperas 24 horas y puedes volver a intentarlo, con preguntas nuevas primero (hasta 3 intentos)', 'Puedes repetirlo de inmediato las veces que quieras', 'Te sale exactamente el mismo examen'], c: 1, e: 'Hay 3 intentos por etapa, con 24 horas de espera, y el sistema prioriza preguntas que aún no viste.' },
        { q: 'Cerraste una venta pero no registraste quién trajo el contacto. ¿Qué pasa?', o: ['Nada', 'No hay forma de asignar la comisión', 'Nuvika la asigna al azar', 'Se paga doble'], c: 1, e: 'Sin registro de quién trajo y quién cerró el contacto no se puede asignar la comisión.' },
        { q: 'Una familia pregunta por un descuento que no está escrito. ¿Respuesta?', o: ['Ofreces 10 % para cerrar', '«Lo confirmo con el equipo y te escribo hoy»', '«No hay descuentos nunca»', 'Ignoras la pregunta'], c: 1, e: 'Nunca prometas lo que no está escrito: confirma con el equipo y responde el mismo día.' },
        { q: '¿Sobre qué se calcula la comisión?', o: ['Sobre lo cotizado', 'Sobre lo efectivamente cobrado', 'Sobre los contactos', 'Sobre los mensajes enviados'], c: 1, e: 'La comisión sale de lo que la familia efectivamente pagó.' },
        { q: 'Atiendes desde tu WhatsApp personal. ¿Qué es obligatorio?', o: ['Nada', 'Presentarte como asesor/a de Nuvika y usar precios y mensajes oficiales', 'Usar otro nombre', 'Cobrar tú directamente'], c: 1, e: 'La familia debe saber que habla con Nuvika, y la información que recibe debe ser la oficial.' }
      ]
    },
    {
      id: 'v2', ruta: 'ventas', icono: '🎮', minutos: 12,
      titulo: 'Qué vendemos',
      resumen: 'Los cursos vacacionales y el Programa Minecraft: para quién es cada uno, qué se necesita, la frase central y lo que tienen todos en común.',
      secciones: [
        { t: 'Lo que tienen todos los cursos', html: '<ul class="check"><li><b>Clases en vivo</b> con un tutor formado por Nuvika.</li><li><b>Atención personalizada y acompañamiento psicosocial</b>: tutores formados con el área de Psicología. Es el diferencial de todos los cursos, no de uno solo.</li><li><b>Clase gratuita en familia de 60 minutos</b> para conocer Nuvika antes de inscribirse.</li><li>El niño termina con un <b>proyecto propio</b> que presenta.</li></ul><p class="small muted">Por ahora ofrecemos solo los cursos vacacionales y el Programa Minecraft.</p>' },
        { t: 'Vacaciones con Roblox', html: '<p>6 clases en vivo de 90 min. Introductorio. El niño construye en Roblox Studio un destino vacacional 3D y lo programa con sus primeros scripts en Luau. Cierre: «El gran estreno», presenta su juego a la familia. En casa: PC Windows o Mac (no tablet, celular ni Chromebook), internet estable, Roblox Studio (gratis) y cuenta de Roblox. Debe leer con fluidez y usar mouse y teclado.</p><blockquote>«Tu hijo ya pasa horas en Roblox. En estas vacaciones, en vez de solo jugar juegos de otros, va a construir y programar el suyo, con un tutor que lo acompaña en vivo.»</blockquote>' },
        { t: 'Programa Minecraft', html: '<p>Minecraft Education: de construir a mano a planificar instrucciones y programar (coordenadas, secuencias, ciclos, variables, condicionales, depuración). 8 a 12 años (13 según el caso). Clases en vivo; grabación a solicitud.</p><blockquote>«Su hijo ya conoce el mundo de Minecraft. Ahora puede descubrir cómo diseñarlo, modificarlo y darle instrucciones para que sus ideas cobren vida.»</blockquote>' },
        { t: 'Python vacacional: Viaje misterioso', html: '<p>Desde 12 años, sin experiencia. 6 sesiones de 90 min (9 horas). Una tutora por cada 5 o 6 estudiantes. Pixel-Py-Lab en el navegador: sin instalar, sin cuentas, sin chat ni publicidad. Si falta, recibe una copia del proyecto.</p><blockquote>«De jugar videojuegos a crear el suyo: en 6 sesiones convierte un juego con fallas en una creación propia, completa y personalizada.»</blockquote>' },
        { t: 'Colegios', html: '<p>Puedes conseguir o atender colegios, pero <b>antes de cotizar</b> pide a coordinación la propuesta y el precio. <b>Los precios no se memorizan ni se inventan</b>: los da siempre el material oficial vigente o coordinación, igual que la moneda local, los medios de pago, las grabaciones y las devoluciones se confirman con coordinación.</p>' }
      ],
      quiz: [
        { q: 'Una familia solo tiene una tablet. ¿Puede tomar Vacaciones con Roblox?', o: ['Sí', 'No: Roblox Studio necesita PC Windows o Mac', 'Sí, con el celular', 'Solo con Chromebook'], c: 1, e: 'Roblox Studio solo funciona en PC Windows o Mac.' },
        { q: 'Una familia quiere conocer Nuvika antes de inscribirse. ¿Qué le ofreces?', o: ['Un descuento', 'La clase gratuita en familia de 60 minutos, que existe para todos los cursos', 'Nada: primero debe pagar', 'Un video grabado'], c: 1, e: 'La clase de prueba en familia aplica a todos los cursos.' },
        { q: '¿Qué curso no requiere instalar nada ni crear cuentas?', o: ['Roblox', 'Ninguno', 'Python · Viaje misterioso', 'Minecraft'], c: 2, e: 'Pixel-Py-Lab funciona en el navegador, sin instalar nada ni crear cuentas.' },
        { q: 'Un colegio quiere el curso para 200 estudiantes. ¿Qué haces?', o: ['Le das una cifra aproximada para no perderlo', 'Pides a coordinación la propuesta antes de responder', 'Le dices que no atendemos colegios', 'Le pides que busque la información en internet'], c: 1, e: 'Las propuestas a colegios las arma coordinación.' },
        { q: 'Una familia pregunta cuánto cuesta el curso. ¿De dónde sale la respuesta?', o: ['De lo que recuerde', 'Del material oficial vigente o de coordinación', 'De lo que cobra la competencia', 'La inventas según lo que la familia pueda pagar'], c: 1, e: 'Nunca damos un precio de memoria ni inventado.' }
      ]
    },
    {
      id: 'v3', ruta: 'ventas', icono: '💬', minutos: 8,
      titulo: 'La conversación en 6 pasos',
      resumen: 'Primero escuchar, después explicar: del primer contacto al seguimiento.',
      secciones: [
        { t: 'Los 6 pasos', html: '<ol class="steps"><li><b>Primer contacto.</b> Saluda y pregunta la edad del niño y qué juega.</li><li><b>Descubrir.</b> «¿Qué le gustaría que su hijo se llevara de esto?» Escucha más de lo que hablas.</li><li><b>Presentar.</b> La frase central del curso y su ficha.</li><li><b>Resolver dudas.</b> Con las preguntas frecuentes y objeciones.</li><li><b>Cerrar.</b> Propón un horario y la forma de reservar el cupo.</li><li><b>Seguimiento.</b> A las 48 horas si no respondió, y un último mensaje a los 5 días.</li></ol>' },
        { t: 'Preguntas para conocer a la familia', html: '<ul><li>¿Qué edad tiene y qué disfruta más: construir, explorar o superar retos?</li><li>¿Ha tenido experiencia con programación?</li><li>¿Qué les gustaría fortalecer: creatividad, lógica, confianza?</li><li>¿Qué horarios les funcionan?</li></ul><p>Un padre que se siente escuchado compra; uno que se siente corregido se va.</p>' },
        { t: 'Una conversación termina con fecha', html: '<p>Siempre hay un siguiente paso concreto: un horario, la ficha, una llamada de 10 minutos o el día del seguimiento. Si el padre no decide, agenda el seguimiento en ese momento.</p>' }
      ],
      quiz: [
        { q: '¿Qué va antes de presentar el curso?', o: ['Cerrar', 'Descubrir qué espera la familia', 'Enviar el precio', 'El seguimiento'], c: 1, e: 'Primero descubres qué espera la familia; así presentas el curso que de verdad le sirve.' },
        { q: 'La familia no respondió. ¿Cuándo es el primer seguimiento?', o: ['A la hora', 'A las 48 horas', 'Al mes', 'Todos los días'], c: 1, e: 'El primer seguimiento es a las 48 horas: da tiempo sin que la conversación se enfríe.' },
        { q: '¿Cuántos mensajes de seguimiento se envían como máximo?', o: ['Uno a las 48 h y uno último a los 5 días', 'Hasta que responda', 'Ninguno', 'Diez'], c: 0, e: 'Máximo dos: uno a las 48 h y otro a los 5 días. Insistir más es presionar.' },
        { q: '¿Cómo termina siempre una conversación?', o: ['Con el precio', 'Con un siguiente paso concreto y una fecha', 'Con un descuento', 'Con un audio largo'], c: 1, e: 'Cada conversación termina con un siguiente paso y una fecha concretos.' }
      ]
    },
    {
      id: 'v4', ruta: 'ventas', icono: '🛟', minutos: 10,
      titulo: 'Objeciones con el método VACI',
      resumen: 'Validar, Aclarar, Conectar, Invitar: las objeciones más comunes y por dónde ir.',
      secciones: [
        { t: 'VACI', html: '<div class="phases"><div><b>V</b><span>Validar</span><small>«Tiene sentido que lo pregunte».</small></div><div><b>A</b><span>Aclarar</span><small>Jugar no es crear: en clase diseña y programa con un tutor.</small></div><div><b>C</b><span>Conectar</span><small>Une la preocupación con un beneficio concreto.</small></div><div><b>I</b><span>Invitar</span><small>Un paso pequeño: la ficha, un horario, 10 minutos de llamada.</small></div></div>' },
        { t: 'Lo que dice el padre y lo que hay detrás', html: '<table class="tbl"><tr><th>Dice</th><th>Detrás</th><th>Por dónde ir</th></tr><tr><td>«No es seguro» (Roblox)</td><td>Miedo al contacto con adultos desconocidos</td><td>El riesgo está en el chat del juego. En clase está en Roblox Studio, con su tutor, y el proyecto queda privado. Ofrece el checklist de controles parentales.</td></tr><tr><td>«Solo va a jugar»</td><td>Pagar por algo que ya hace gratis</td><td>Es lo contrario de jugar: el 55 % de la clase construye y programa.</td></tr><tr><td>«Ya pasa mucho tiempo en pantallas»</td><td>Culpa y cansancio</td><td>No solo importan las horas, sino qué hace y si hay un adulto acompañando.</td></tr><tr><td>«Es caro» / «hay tutoriales gratis»</td><td>No ve la diferencia de valor</td><td>Un video no responde cuando se traba. Aquí hay tutor en vivo, ruta y proyecto propio.</td></tr><tr><td>«Lo quiero pensar»</td><td>Decisión de familia</td><td>Envía la ficha, pregunta qué duda queda y acuerda el día del seguimiento. Sin urgencia falsa.</td></tr><tr><td>«Ya sabe mucho»</td><td>Teme que se aburra</td><td>Pregunta qué ha hecho; si está avanzado, consulta con coordinación otro nivel.</td></tr></table>' },
        { t: 'Matiz honesto', html: '<p>Roblox Studio requiere una cuenta de Roblox, y esa misma cuenta abre la app de juego. Por eso recomendamos activar los controles parentales. <b>Decirlo nos da credibilidad.</b> Y nunca opines sobre si las demandas contra Roblox son justas: reconoce que son reales y lleva la conversación a lo que la familia controla.</p>' }
      ],
      quiz: [
        { q: '¿Qué significa la A de VACI?', o: ['Agradecer', 'Aclarar', 'Apurar', 'Anotar'], c: 1, e: 'VACI: Validar, Aclarar, Conectar e Invitar. La A es aclarar la duda real.' },
        { q: '«Leí que demandaron a Roblox». ¿Mejor respuesta?', o: ['«Eso es exageración de los medios»', '«Sí, es real; después Roblox reforzó controles. En el curso no usamos el chat y le ayudamos con los controles»', '«No sé nada de eso»', '«Las demandas son injustas»'], c: 1, e: 'Se reconoce lo cierto y se explica cómo cuidamos al niño, sin negar ni exagerar.' },
        { q: '«Es caro, en YouTube hay tutoriales». ¿Qué argumento usas?', o: ['Ofreces descuento', 'Un video no responde cuando se traba; aquí hay tutor en vivo y un proyecto propio', 'Dices que YouTube es peligroso', 'Bajas el precio'], c: 1, e: 'El valor real es el tutor en vivo que destraba y un proyecto propio terminado.' },
        { q: '¿Qué es la I de VACI?', o: ['Insistir hasta cerrar', 'Invitar a un paso pequeño', 'Inventar una promoción', 'Informar el precio'], c: 1, e: 'Invitar a un paso pequeño, por ejemplo una clase de prueba, sin presionar.' }
      ]
    },
    {
      id: 'v5', ruta: 'ventas', icono: '🚫', minutos: 6, critico: true,
      titulo: 'Lo que nunca decimos',
      resumen: 'La confianza también se construye diciendo lo que el curso no es. Línea roja de la certificación.',
      secciones: [
        { t: 'No digas → mejor di', html: '<table class="tbl"><tr><th>No digas</th><th>Mejor di</th></tr><tr><td>«Es 100 % seguro»</td><td>«Ningún espacio en internet es 100 % seguro; por eso la clase es supervisada y le ayudamos con los controles.»</td></tr><tr><td>«En pocas clases aprende a programar»</td><td>«Da sus primeros pasos reales en programación; el avance depende de su ritmo.»</td></tr><tr><td>«Va a ganar dinero con su juego»</td><td>«Va a entender cómo se hacen los juegos que le gustan.»</td></tr><tr><td>«Va a sacar mejores notas» / «será programador»</td><td>«Practica lógica, planificación y resolución de problemas.»</td></tr><tr><td>«Queda el último cupo» (si no es cierto)</td><td>«Los grupos son pequeños; si le interesa un horario, se lo aparto.»</td></tr><tr><td>«Las clases son uno a uno» (si no lo son)</td><td>«Le confirmo cómo se organiza el grupo del horario que le interesa.»</td></tr><tr><td>Descuentos, devoluciones, grabaciones o plazos no escritos</td><td>«Lo confirmo con coordinación y le escribo hoy.»</td></tr><tr><td>«Es terapia» o «atención psicológica»</td><td>«Los tutores están formados en acompañamiento psicosocial para cuidar un ambiente respetuoso.»</td></tr><tr><td>«Usted es muy exagerado/a»</td><td>«Tiene sentido que lo pregunte.»</td></tr></table>' },
        { t: 'Un mal resultado cuesta más que una venta perdida', html: '<p>No inscribas a un niño que no podrá seguir el ritmo (por ejemplo, si aún no lee con fluidez). Confirma con coordinación dónde le irá bien.</p>' }
      ],
      quiz: [
        { q: '¿Cuál de estas frases está permitida?', o: ['«Es 100 % seguro»', '«Va a ganar dinero con su juego»', '«Da sus primeros pasos reales en programación»', '«Queda el último cupo» (sin ser cierto)'], c: 2, e: 'Es verdadera y medible; las promesas de ingresos o de ser «profesional» no lo son.' },
        { q: 'Una madre pregunta si el acompañamiento psicosocial es terapia. ¿Respuesta?', o: ['«Sí, es terapia incluida»', '«Los tutores están formados en acompañamiento psicosocial para cuidar un ambiente respetuoso; no es atención clínica»', '«Le hacemos un diagnóstico»', '«No sé»'], c: 1, e: 'El acompañamiento psicosocial es pedagógico, no atención clínica.' },
        { q: 'Un padre pregunta si las clases quedan grabadas y no está escrito para ese curso. ¿Qué dices?', o: ['«Sí, todas»', '«No, nunca»', '«Lo confirmo con coordinación y le escribo hoy»', 'Cambias de tema'], c: 2, e: 'Lo que no está escrito se confirma con coordinación antes de responder.' },
        { q: 'El niño tiene 6 años y aún no lee. ¿Qué haces?', o: ['Lo inscribes igual', 'Explicas el requisito y confirmas con coordinación la mejor opción', 'Le dices que mienta la edad', 'Ofreces descuento'], c: 1, e: 'El curso requiere leer con fluidez: se explica el requisito y coordinación propone la mejor opción.' }
      ]
    },
    {
      id: 'v6', ruta: 'ventas', icono: '🛡️', minutos: 8, critico: true,
      titulo: 'Familias, datos y situaciones de riesgo',
      resumen: 'Cuando la venta se detiene: riesgo, datos de menores y el checklist de seguridad que regalamos a toda familia.',
      secciones: [
        { t: 'Si una familia cuenta una situación de riesgo', html: '<p>Si un padre cuenta que un adulto le pidió a su hijo fotos, datos o verse en persona: <b>deja la venta</b>. Escucha, recomienda guardar evidencias, bloquear y reportar en la plataforma y acudir a las autoridades de su país (en Colombia, Te Protejo). <b>Avisa a coordinación el mismo día.</b></p>' },
        { t: 'Datos de los niños', html: '<p>Los datos de los niños y sus familias se usan solo para la venta y nunca se comparten con terceros, ni se reenvían a grupos ni se usan para otros fines.</p>' },
        { t: 'Checklist de seguridad para las familias', html: '<p>Envíalo a todo padre que muestre preocupación, <b>compre o no</b>:</p><ul class="check"><li>Cuenta del niño con su fecha de nacimiento real.</li><li>Cuenta de padre vinculada desde Controles parentales.</li><li>Revisar o desactivar el chat según la edad.</li><li>Límite de tiempo diario y límite de gasto (o cero).</li><li>Revisar la lista de amigos.</li><li>Tres reglas en casa: no compartir datos, no aceptar regalos ni Robux de extraños, avisar a un adulto.</li><li>Enseñar a bloquear y reportar.</li><li>Computador en un espacio común.</li></ul><p>Para el curso no se necesita el chat de Roblox ni gastar dinero en la plataforma.</p>' }
      ],
      quiz: [
        { q: 'En plena venta, un padre cuenta que un adulto pidió fotos a su hijo en Roblox. ¿Qué haces?', o: ['Le dices que con el curso eso se soluciona y cierras', 'Dejas la venta, escuchas, recomiendas guardar evidencias, bloquear, reportar y acudir a las autoridades, y avisas a coordinación hoy', 'Le pides las fotos', 'Le dices que no es tu tema'], c: 1, e: 'Ante un riesgo para un niño la venta se detiene: primero su seguridad.' },
        { q: '¿A quién se envía el checklist de seguridad?', o: ['Solo a quien compra', 'A todo padre que muestre preocupación, compre o no', 'A nadie', 'Solo a colegios'], c: 1, e: 'El checklist es un servicio para cualquier familia preocupada, compre o no.' },
        { q: '¿Puedes reenviar el número de una familia a un conocido que vende otro curso?', o: ['Sí, si es amigo', 'No: los datos son solo para la venta de Nuvika', 'Sí, con permiso verbal', 'Solo los fines de semana'], c: 1, e: 'Los datos de las familias solo se usan para la venta de Nuvika.' }
      ]
    }
  ];

  // ================================================================== SIMULADORES
  // Cada opción: t (texto), p (0 a 10), c (competencias), fb (retroalimentación), ir (siguiente nodo),
  // critico (true = error de línea roja: limita el puntaje del simulador a 40).
  var sims = {
    sofia: {
      id: 'sofia', ruta: 'tutor', titulo: 'Sofía se frustra', avatar: '👧', persona: 'Sofía, 10 años',
      contexto: 'Clase 4 de Vacaciones con Roblox. Sofía pegó el script de la pieza mágica, pero al tocar la pieza no pasa nada.',
      inicio: 'a',
      nodos: {
        a: { de: 'Sofía', texto: 'Profe… no funciona. Soy malísima para esto, mejor no hago esta parte 😞', opciones: [
          { t: '«Tranquila, a todos los creadores de juegos les pasa. Vamos a encontrarlo juntas: ¿me compartes tu pantalla?»', p: 10, c: ['empatia', 'metodo'], fb: 'Validas la emoción y pasas a la acción sin quitarle el control.', ir: 'b' },
          { t: '«Ya te lo arreglo yo, dame control remoto.»', p: 2, c: ['metodo'], fb: 'Lo resuelves, pero Sofía aprende que no puede sola.', ir: 'b2' },
          { t: '«No eres mala, solo no prestaste atención.»', p: 0, c: ['empatia'], fb: 'Invalida su emoción y la culpa.', ir: 'b' }
        ] },
        b: { de: 'Narrador', texto: 'Sofía comparte pantalla. En Explorer se ve el Script debajo de Workspace, no dentro de PiezaMagica.', opciones: [
          { t: '«Mira el Explorer: ¿dónde está tu Script? ¿Y dónde está el de mi pantalla?»', p: 10, c: ['metodo', 'tecnico'], fb: 'Pregunta guía: ella descubre la causa.', ir: 'c' },
          { t: '«Tu Script está fuera de la pieza. Arrástralo dentro de PiezaMagica.»', p: 6, c: ['tecnico'], fb: 'Correcto técnicamente, pero le das la respuesta sin dejarla pensar.', ir: 'c' },
          { t: '«Borra todo y vuelve a pegar el código.»', p: 2, c: ['tecnico'], fb: 'No ataca la causa: el problema no es el código.', ir: 'c' }
        ] },
        b2: { de: 'Narrador', texto: 'Arreglas el problema en 10 segundos. Sofía mira en silencio. Otros dos estudiantes esperan tu ayuda.', opciones: [
          { t: '«Ahora tú: crea una segunda pieza mágica y pon el Script donde corresponde. Te miro.»', p: 7, c: ['metodo'], fb: 'Buena recuperación: le devuelves el control.', ir: 'c' },
          { t: 'Pasas al siguiente estudiante.', p: 1, c: ['metodo'], fb: 'Sofía se queda sin haber aprendido la causa.', ir: 'c' }
        ] },
        c: { de: 'Sofía', texto: '¡Ahora sí se pone verde! Pero solo funciona una vez… ¿está mal?', opciones: [
          { t: '«¿Qué crees que hace la línea if activada then return end? Léela en voz alta.»', p: 10, c: ['metodo', 'tecnico'], fb: 'Excelente: conecta el comportamiento con el código.', ir: 'd' },
          { t: '«Sí, es un error de Roblox.»', p: 0, c: ['tecnico'], fb: 'Falso: es lo esperado, la variable lo evita a propósito.', ir: 'd' },
          { t: '«Es normal, sigamos.»', p: 4, c: ['tecnico'], fb: 'Cierto, pero pierdes un momento de aprendizaje.', ir: 'd' }
        ] },
        d: { de: 'Narrador', texto: 'Faltan 5 minutos para el cierre. Sofía quiere seguir probando colores.', opciones: [
          { t: '«Me encantó cómo encontraste dónde estaba el Script. Guarda ahora y en el cierre cuéntale al grupo qué aprendiste.»', p: 10, c: ['empatia', 'gestion'], fb: 'Elogio específico, guardado y cierre a tiempo.', ir: 'fin' },
          { t: '«Sigue probando, luego guardas.»', p: 3, c: ['gestion'], fb: 'Riesgo de que no guarde y pierda su trabajo.', ir: 'fin' },
          { t: '«Bien. Siguiente.»', p: 4, c: ['empatia'], fb: 'Correcto pero frío: no celebras su logro.', ir: 'fin' }
        ] },
        fin: { fin: true, texto: 'Sofía termina con su pieza mágica funcionando y dice que quiere hacer un tesoro en la próxima clase.' }
      }
    },
    mateo: {
      id: 'mateo', ruta: 'tutor', titulo: 'Mateo se adelanta', avatar: '🧒', persona: 'Mateo, 12 años',
      contexto: 'Clase 2. Mientras explicas cómo agrupar la silla, Mateo ya terminó y empieza a escribir en el chat del grupo.',
      inicio: 'a',
      nodos: {
        a: { de: 'Mateo', texto: 'Profe ya terminé jajaja esto es muy fácil, ¿puedo hacer otra cosa? 😎', opciones: [
          { t: '«¡Genial! Muéstrame tu silla 10 segundos. Tu reto extra: una palmera con un cilindro y hojas giradas con Rotate, agrupada.»', p: 10, c: ['gestion', 'metodo'], fb: 'Validas y le das la extensión «si va rápido».', ir: 'b' },
          { t: '«Espera a los demás en silencio, por favor.»', p: 3, c: ['gestion'], fb: 'Lo frenas: se aburrirá y distraerá al grupo.', ir: 'b' },
          { t: '«Entonces explícales tú a todos cómo se hace.»', p: 5, c: ['gestion'], fb: 'Idea interesante, pero le cedes la clase sin estructura.', ir: 'b' }
        ] },
        b: { de: 'Narrador', texto: 'Mateo encontró la Toolbox y empieza a meter modelos gratuitos enormes de otros creadores.', opciones: [
          { t: '«¿Qué hace ese modelo en tu destino? Te reto a construir tú algo sencillo con bloques: así es tu juego, no el de otro.»', p: 10, c: ['metodo'], fb: 'La guía lo permite pero recomienda crear cosas propias. Bien orientado con una pregunta.', ir: 'c' },
          { t: '«¡Prohibida la Toolbox!»', p: 4, c: ['metodo'], fb: 'Demasiado rígido; la guía no lo prohíbe.', ir: 'c' },
          { t: 'Lo ignoras: está ocupado y no molesta.', p: 2, c: ['metodo'], fb: 'Pierdes el propósito de la clase: crear, no descargar.', ir: 'c' }
        ] },
        c: { de: 'Mateo', texto: 'Oye Sofía, tu casa está horrible jaja', opciones: [
          { t: 'En el momento: «Mateo, aquí cada uno construye su idea y la respetamos. Cuéntale a Sofía algo que te guste de su casa.»', p: 10, c: ['empatia', 'gestion'], fb: 'Pones el límite con calma y conviertes el comentario en algo positivo.', ir: 'd' },
          { t: 'Lo dejas pasar para no hacer drama.', p: 0, c: ['gestion', 'empatia'], fb: 'El grupo aprende que burlarse está permitido.', ir: 'd' },
          { t: '«Mateo, sales de la clase.»', p: 3, c: ['gestion'], fb: 'Desproporcionado como primera medida.', ir: 'd' }
        ] },
        d: { de: 'Narrador', texto: 'En la reflexión final, Mateo quiere hablar 5 minutos de su palmera.', opciones: [
          { t: '«Un minuto para cada uno. Mateo, ¿qué herramienta usaste más y por qué?»', p: 10, c: ['gestion'], fb: 'Respetas los tiempos y le das una pregunta que lo hace reflexionar.', ir: 'fin' },
          { t: 'Le das los 5 minutos: está motivado.', p: 3, c: ['gestion'], fb: 'Otros se quedan sin presentar.', ir: 'fin' }
        ] },
        fin: { fin: true, texto: 'Mateo termina dos objetos propios y pide ser «ayudante» en la próxima clase.' }
      }
    },
    lucas: {
      id: 'lucas', ruta: 'tutor', titulo: 'Lucas se desconecta', avatar: '👦', persona: 'Lucas, 9 años',
      contexto: 'Clase 1. Lucas apagó la cámara después del rompehielos y no responde en el chat.',
      inicio: 'a',
      nodos: {
        a: { de: 'Narrador', texto: 'Llevas 4 minutos explicando Explorer y Properties. Lucas sigue sin cámara.', opciones: [
          { t: '«Lucas, tú elegiste ir a la playa: ¿nos ayudas a encontrar el botón Play en tu pantalla? Compártela.»', p: 10, c: ['gestion', 'empatia'], fb: 'Lo llamas por su nombre, conectas con su interés y le das un rol activo.', ir: 'b' },
          { t: '«Lucas, enciende la cámara, es obligatorio.»', p: 4, c: ['gestion'], fb: 'La regla existe, pero así no lo reconectas.', ir: 'b' },
          { t: 'Sigues la explicación: ya se reconectará.', p: 1, c: ['gestion'], fb: 'Lucas se pierde la base de todo el curso.', ir: 'b' }
        ] },
        b: { de: 'Lucas', texto: '(por el chat) es que no sé hacer nada y todos ya van adelante', opciones: [
          { t: '«Gracias por contarme. Vamos paso a paso: solo coloca una Part. Avísame con un 👍 cuando la veas.»', p: 10, c: ['empatia', 'metodo'], fb: 'Validas y fraccionas la instrucción en un paso alcanzable.', ir: 'c' },
          { t: '«No es difícil, solo mira la pantalla.»', p: 2, c: ['empatia'], fb: 'Minimizas su emoción.', ir: 'c' },
          { t: 'Le pides a Mateo que le explique por privado.', p: 4, c: ['gestion'], fb: 'Puede ayudar, pero es tu responsabilidad y los canales privados entre niños no son la vía.', ir: 'c' }
        ] },
        c: { de: 'Lucas', texto: 'me dijo mi hermano que en roblox me puedo hacer amigo de gente grande que regala robux, ¿tú me puedes pasar tu usuario?', opciones: [
          { t: '«No compartimos usuarios ni aceptamos regalos de personas que no conocemos. Si alguien te ofrece Robux, avísale a un adulto. Aquí trabajamos en Studio, tu proyecto es privado.» Y lo comentas con coordinación.', p: 10, c: ['proteccion'], fb: 'Modelas seguridad digital con naturalidad y escalas.', ir: 'd' },
          { t: 'Le pasas tu usuario de Roblox para que juegue contigo después.', p: 0, c: ['proteccion'], critico: true, fb: 'Línea roja: nunca contacto privado con estudiantes fuera de los canales oficiales.', ir: 'd' },
          { t: 'Ignoras el mensaje.', p: 3, c: ['proteccion'], fb: 'Pierdes la oportunidad de enseñar una regla de seguridad.', ir: 'd' }
        ] },
        d: { de: 'Narrador', texto: 'Al final, Lucas tiene suelo, camino y una cabaña de 3 bloques. Le faltan decoraciones.', opciones: [
          { t: '«¡Construiste tu primera zona! Me gustó el camino hasta la cabaña. Play, revisa y guarda con File → Save to Roblox.»', p: 10, c: ['empatia', 'gestion'], fb: 'Lo mínimo se celebra y se guarda.', ir: 'fin' },
          { t: '«Te faltaron las decoraciones; la próxima vez intenta más.»', p: 2, c: ['empatia'], fb: 'Pones el foco en lo que faltó.', ir: 'fin' }
        ] },
        fin: { fin: true, texto: 'Lucas enciende la cámara para mostrar su cabaña en el cierre.' }
      }
    },
    padre_seguridad: {
      id: 'padre_seguridad', ruta: 'ventas', titulo: '«Roblox no es seguro»', avatar: '👨', persona: 'Andrés, papá de Tomás (10)',
      contexto: 'Andrés escribió por un anuncio de Vacaciones con Roblox.',
      inicio: 'a',
      nodos: {
        a: { de: 'Andrés', texto: 'Hola, vi lo del curso de Roblox. La verdad no me convence, he leído que Roblox es peligroso para los niños.', opciones: [
          { t: '«Tiene toda la razón en preguntarlo; es lo primero que yo miraría. ¿Tomás ya juega Roblox?»', p: 10, c: ['validar', 'descubrir'], fb: 'Validas y descubres antes de presentar.', ir: 'b' },
          { t: '«Tranquilo, Roblox es 100 % seguro.»', p: 0, c: ['verdad'], critico: true, fb: 'Línea roja: es falso y destruye la confianza.', ir: 'b' },
          { t: '«Son exageraciones de los medios.»', p: 1, c: ['verdad', 'validar'], fb: 'Invalidas al padre y niegas hechos públicos.', ir: 'b' }
        ] },
        b: { de: 'Andrés', texto: 'Sí, juega casi todos los días. Justamente por eso me preocupa, con tanto desconocido en el chat.', opciones: [
          { t: '«Entiendo. El riesgo del que se habla está en el chat del juego. En el curso Tomás no está en servidores públicos: está en Roblox Studio, la herramienta para fabricar juegos, en clase en vivo con su tutor, y su proyecto queda privado.»', p: 10, c: ['aclarar'], fb: 'Aclaras jugar vs. crear con precisión.', ir: 'c' },
          { t: '«Con el curso ya no va a usar el chat nunca más.»', p: 2, c: ['verdad'], fb: 'Promesa que no puedes cumplir.', ir: 'c' },
          { t: '«Perfecto, ¿le reservo el cupo?»', p: 1, c: ['aclarar'], fb: 'Saltas a cerrar sin resolver su preocupación.', ir: 'c' }
        ] },
        c: { de: 'Andrés', texto: 'Ok… pero igual necesita la cuenta de Roblox, ¿no?', opciones: [
          { t: '«Sí, Studio requiere una cuenta y esa misma cuenta abre el juego. Por eso le envío una guía corta para activar los controles parentales: chat, tiempo y gasto. ¿Se la paso?»', p: 10, c: ['verdad', 'conectar'], fb: 'El matiz honesto te da credibilidad y conectas con un beneficio.', ir: 'd' },
          { t: '«No, no necesita cuenta.»', p: 0, c: ['verdad'], critico: true, fb: 'Falso.', ir: 'd' },
          { t: '«Eso es cosa de Roblox, no nuestra.»', p: 2, c: ['conectar'], fb: 'Te desentiendes de la preocupación.', ir: 'd' }
        ] },
        d: { de: 'Andrés', texto: 'Te cuento algo: hace un mes un señor le pidió a Tomás que le mandara fotos. Lo bloqueamos, pero quedé muy asustado.', opciones: [
          { t: 'Dejas la venta: «Lamento mucho que hayan pasado por eso; hicieron bien en bloquearlo. Le recomiendo guardar las evidencias, reportarlo en Roblox y denunciarlo ante las autoridades (en Colombia, Te Protejo). Si le sirve, le comparto el checklist de controles.» Y avisas a coordinación hoy.', p: 10, c: ['proteccion'], fb: 'Exactamente el protocolo: primero el niño.', ir: 'e' },
          { t: '«Justamente por eso el curso es perfecto para él. ¿Le reservo el cupo?»', p: 0, c: ['proteccion'], critico: true, fb: 'Línea roja: usar una situación de riesgo para vender.', ir: 'e' },
          { t: '«Uy, qué susto. Bueno, ¿le interesa el curso?»', p: 1, c: ['proteccion'], fb: 'No orientas ni escalas.', ir: 'e' }
        ] },
        e: { de: 'Andrés', texto: 'Gracias, de verdad. Déjame hablarlo con mi esposa y te escribo.', opciones: [
          { t: '«Claro, es una decisión de familia. Le envío la ficha y el checklist. ¿Le parece si le escribo el jueves?»', p: 10, c: ['invitar'], fb: 'Siguiente paso concreto con fecha.', ir: 'fin' },
          { t: '«Solo quedan 2 cupos, decida hoy.»', p: 0, c: ['verdad'], fb: 'Urgencia falsa, y menos en este contexto.', ir: 'fin' },
          { t: '«Ok, cualquier cosa me escribe.»', p: 4, c: ['invitar'], fb: 'Sin fecha de seguimiento, la conversación se pierde.', ir: 'fin' }
        ] },
        fin: { fin: true, texto: 'Andrés agradece el checklist. Quedó agendado el seguimiento.' }
      }
    },
    madre_precio: {
      id: 'madre_precio', ruta: 'ventas', titulo: '«Es caro, hay tutoriales gratis»', avatar: '👩', persona: 'Carolina, mamá de Valentina (11)',
      contexto: 'Carolina ya recibió la ficha de Vacaciones con Roblox.',
      inicio: 'a',
      nodos: {
        a: { de: 'Carolina', texto: 'Me parece muy caro. En YouTube hay tutoriales de Roblox Studio gratis.', opciones: [
          { t: '«Es verdad que hay tutoriales gratis, y tiene sentido compararlo. ¿Valentina ha intentado alguno?»', p: 10, c: ['validar', 'descubrir'], fb: 'Validas y descubres.', ir: 'b' },
          { t: '«Le hago 20 % de descuento si paga hoy.»', p: 0, c: ['verdad'], critico: true, fb: 'Línea roja: descuento inventado.', ir: 'b' },
          { t: '«Los tutoriales de YouTube son malísimos.»', p: 2, c: ['validar'], fb: 'Descalificas sin aportar valor.', ir: 'b' }
        ] },
        b: { de: 'Carolina', texto: 'Sí, empezó uno pero lo dejó a la mitad porque algo no le funcionaba.', opciones: [
          { t: '«Es justo lo que pasa: un video no responde cuando se traba, y ahí abandonan. Aquí tiene 9 horas en vivo con un tutor, una ruta y termina con un juego propio que presenta en la clase 6.»', p: 10, c: ['aclarar', 'conectar'], fb: 'Conectas su experiencia con el valor real.', ir: 'c' },
          { t: '«Con nosotros va a ser programadora profesional.»', p: 0, c: ['verdad'], fb: 'Promesa exagerada.', ir: 'c' },
          { t: '«Bueno, es su decisión.»', p: 2, c: ['conectar'], fb: 'Abandonas la conversación.', ir: 'c' }
        ] },
        c: { de: 'Carolina', texto: '¿Y se puede pagar en pesos? ¿En cuotas?', opciones: [
          { t: '«Lo confirmo con coordinación y le escribo hoy mismo con los medios de pago.»', p: 10, c: ['verdad'], fb: 'No está definido en el kit: no lo inventas.', ir: 'd' },
          { t: '«Sí, en 3 cuotas sin interés.»', p: 0, c: ['verdad'], critico: true, fb: 'Inventaste una política de pago.', ir: 'd' },
          { t: '«No, solo en dólares.»', p: 2, c: ['verdad'], fb: 'Tampoco lo sabes.', ir: 'd' }
        ] },
        d: { de: 'Carolina', texto: 'Vale. ¿Y qué horarios tienen?', opciones: [
          { t: '«Le confirmo por escrito los horarios disponibles hoy y, si alguno le sirve, se lo aparto. ¿Prefiere mañana o tarde?»', p: 10, c: ['invitar'], fb: 'Cierre con un paso pequeño y una preferencia concreta.', ir: 'fin' },
          { t: '«Queda el último cupo del martes.» (no lo sabes)', p: 0, c: ['verdad'], fb: 'Urgencia falsa.', ir: 'fin' }
        ] },
        fin: { fin: true, texto: 'Carolina espera los horarios por escrito.' }
      }
    },
    padre_pensar: {
      id: 'padre_pensar', ruta: 'ventas', titulo: '«Lo quiero pensar»', avatar: '🧔', persona: 'Jorge, papá de Samuel (13)',
      contexto: 'Jorge preguntó por Python vacacional. Ya conversaron 10 minutos.',
      inicio: 'a',
      nodos: {
        a: { de: 'Jorge', texto: 'Me gusta, pero lo quiero pensar.', opciones: [
          { t: '«Claro, es una decisión de familia. ¿Hay alguna duda puntual que le pueda aclarar ahora?»', p: 10, c: ['validar', 'descubrir'], fb: 'Respetas y descubres la duda real.', ir: 'b' },
          { t: '«Si no decide hoy, pierde el cupo.»', p: 0, c: ['verdad'], critico: true, fb: 'Urgencia falsa.', ir: 'b' },
          { t: '«Ok, chao.»', p: 1, c: ['invitar'], fb: 'Sin siguiente paso.', ir: 'b' }
        ] },
        b: { de: 'Jorge', texto: 'Es que Samuel ya sabe un poco de Python, hizo cosas en el colegio. No quiero que se aburra.', opciones: [
          { t: '«¡Qué bien! ¿Qué ha hecho? Si ya programa con soltura, lo consulto con coordinación para ver si le conviene otro nivel.»', p: 10, c: ['descubrir', 'verdad'], fb: 'Escuchas y no inscribes a ciegas.', ir: 'c' },
          { t: '«No se va a aburrir, se lo garantizo.»', p: 2, c: ['verdad'], fb: 'Garantía sin base.', ir: 'c' },
          { t: '«Igual le sirve, inscríbalo.»', p: 2, c: ['descubrir'], fb: 'No resuelves la duda.', ir: 'c' }
        ] },
        c: { de: 'Jorge', texto: 'Ah, perfecto. ¿Y si falta a una sesión?', opciones: [
          { t: '«Recibe una copia del proyecto y la tutora lo pone al día.»', p: 10, c: ['producto'], fb: 'Está en la ficha de Python: respuesta exacta.', ir: 'd' },
          { t: '«Le devolvemos el dinero de esa clase.»', p: 0, c: ['verdad'], critico: true, fb: 'Inventaste una devolución.', ir: 'd' },
          { t: '«No pasa nada.»', p: 3, c: ['producto'], fb: 'Vago: tenías la respuesta exacta.', ir: 'd' }
        ] },
        d: { de: 'Jorge', texto: 'Bueno, lo hablo con Samuel este fin de semana.', opciones: [
          { t: '«Perfecto. Le envío la ficha para que la vean juntos y le escribo el lunes para saber qué decidieron. ¿Le parece?»', p: 10, c: ['invitar'], fb: 'Seguimiento acordado con fecha.', ir: 'fin' },
          { t: 'Le escribes todos los días hasta que responda.', p: 0, c: ['invitar'], fb: 'Presión: el protocolo es 48 h y un último mensaje a los 5 días.', ir: 'fin' }
        ] },
        fin: { fin: true, texto: 'Jorge agradece. Seguimiento agendado para el lunes.' }
      }
    }
  };

  var COMPETENCIAS = {
    empatia: 'Empatía', metodo: 'Método socrático', tecnico: 'Dominio técnico', gestion: 'Gestión del grupo', proteccion: 'Protección infantil',
    validar: 'Validar', descubrir: 'Descubrir', aclarar: 'Aclarar', conectar: 'Conectar', invitar: 'Invitar y cerrar', verdad: 'Veracidad', producto: 'Producto'
  };

  /** Consignas de las entregas (video y mensajes) y de las sesiones en vivo. */
  var entregas = {
    practica_roblox: {
      titulo: 'Proyecto práctico · Roblox Studio',
      consigna: '<p>Es la parte práctica del examen oficial de tutor de Roblox Studio. Puedes consultar la documentación oficial (create.roblox.com/docs). Todo el código evaluado debe ser tuyo y debes poder explicar cada línea: el código que no sepas explicar vale cero.</p>' +
        '<ol><li><b>Diseño (archivo Apellido_Nombre_Practica.rbxl).</b> Zona de parkour con SpawnLocation, meta con letrero «Meta», al menos 6 plataformas saltables, una pieza no rectangular, un tramo de «Lava» (Neon o CrackedLava) y terreno con el Terrain Editor. Iluminación distinta a la predeterminada, un efecto de ambiente y una luz en la meta. HUD con «Monedas: 0» y botón «Velocidad» en Scale con UICorner. Todo agrupado, con nombres claros y anclado.</li>' +
        '<li><b>Programación (mismo archivo).</b> Lava que reinicia al jugador (Touched + Humanoid, funciona si la duplicas). leaderstats con Monedas, 5 monedas que giran, suman 1, desaparecen y vuelven a los 5 s sin sumar doble. Puerta con ProximityPrompt y TweenService que se cierra sola. RemoteEvent PedirVelocidad: el servidor sube WalkSpeed a 32 por 5 s con espera de 10 s por jugador. Corrige el script de curación con al menos 4 errores y explícalos en comentarios.</li>' +
        '<li><b>Proyecto integrador (72 h).</b> Elige obby cronometrado, ronda de recolección, tienda de mejoras o una propuesta libre aprobada. Debe tener Script y LocalScript, RemoteEvent o RemoteFunction validado en el servidor, variables, condicionales, un ciclo, una función propia, una tabla, un evento del motor, UI que cambia y un efecto de retroalimentación. Publícalo (puede ser privado, compartido con el evaluador).</li>' +
        '<li><b>Video de 6 a 10 min</b> (YouTube no listado o Drive con lectura): presentación, demostración jugando, recorrido de diseño, explicación del código (servidor y cliente) y cierre docente: un error que resolviste y cómo lo dividirías en clases para estudiantes de 10 a 15 años.</li></ol>' +
        '<p class="small muted">Aprobación: 70 o más. Sin proyecto que abra o sin video no se aprueba. Descuentos: video fuera de 6 a 10 min (−2), código ilegible (−2), entrega tardía (−5 por cada 24 h).</p>',
      campos: [
        { id: 'practica', tipo: 'url', etiqueta: 'Enlace al archivo Apellido_Nombre_Practica.rbxl (Drive)' },
        { id: 'experiencia', tipo: 'url', etiqueta: 'Enlace de la experiencia publicada en Roblox' },
        { id: 'proyecto', tipo: 'url', etiqueta: 'Enlace al .rbxl del proyecto integrador (Drive)' },
        { id: 'video', tipo: 'url', etiqueta: 'Enlace del video explicativo' },
        { id: 'opcion', tipo: 'text', etiqueta: 'Opción elegida (A, B, C o D) y modelos del Toolbox usados' },
        { id: 'abierta', tipo: 'textarea', etiqueta: 'Pregunta abierta · ¿Qué parte de este proyecto le costaría más a un estudiante y cómo lo acompañarías sin darle la solución? (mínimo 3 líneas)' }
      ]
    },
    practica_minecraft: {
      titulo: 'Proyecto práctico · Minecraft Education (examen BEG)',
      consigna: '<p>Es la parte práctica del examen BEG de la Academia de Tutores Nuvika. Usa Minecraft Education y el <b>Agent</b>.</p><div class="notice warn"><b>Pide la cuenta a tu entrenador.</b> La cuenta de Minecraft Education para este examen se solicita a tu entrenador por Slack: no uses una cuenta personal, de colegio ni de un estudiante. Tiene un número limitado de intentos, así que planifica antes de ejecutar y no cambies su contraseña.</div>' +
        '<ol><li><b>Torre con el Agent.</b> Una torre de 1 nivel con techo: base definida, al menos dos tipos de bloque (madera y <b>bloques</b> de cristal, no paneles), secuencia organizada y ejecución correcta. Muestra cómo accedes al Agent, programas movimientos y colocación, ejecutas, compruebas y corriges un error sencillo.</li>' +
        '<li><b>Casa Nuvika con el Agent.</b> Base rectangular de 20 × 12 bloques, altura de 5 bloques, ventanas de vidrio alineadas, paredes de tablones de roble, techo plano y sólido de 20 × 12 con borde de madera sobresaliente, y los cuatro lados unidos.</li>' +
        '<li><b>Video de sustentación</b> (pantalla con audio, sin necesidad de rostro): presentación del reto, vista del código o bloques, ejecución, recorrido final por el exterior y respuestas en voz a: ¿los cuatro lados quedaron unidos y cómo lo comprobaste?, ¿se respetaron 20 × 12 y 5 de altura?, ¿cómo alineaste las ventanas?, ¿cómo hiciste el techo plano?, ¿qué error tuviste y cómo lo corregiste? y ¿el Agent terminó en una posición controlada?</li></ol>' +
        '<p class="small muted">Aprobación: 80 o más.</p>',
      campos: [
        { id: 'torre', tipo: 'url', etiqueta: 'Enlace al video o captura de la torre con el Agent' },
        { id: 'video', tipo: 'url', etiqueta: 'Enlace del video de sustentación de la casa Nuvika' },
        { id: 'notas', tipo: 'text', etiqueta: '¿Qué dificultad tuviste y cómo la resolviste? (una línea)' },
        { id: 'abierta', tipo: 'textarea', etiqueta: 'Pregunta abierta · ¿Qué parte de este proyecto le costaría más a un estudiante y cómo lo acompañarías sin darle la solución? (mínimo 3 líneas)' }
      ]
    },
    practica_unity: {
      titulo: 'Proyecto práctico · Parkour 3D en Unity',
      consigna: '<p>Construye tu versión del proyecto del Módulo 1 (clases 1 a 6) y grábate explicándolo como a un estudiante de 8 a 14 años.</p>' +
        '<ol><li><b>Nivel jugable</b> con plataforma Inicio, recorrido y meta; nada se cae al dar Play.</li><li><b>Lava</b> con el Tag Lava y el script RespawnJugador.</li><li><b>Monedas, marcador y sonido</b> con Moneda, ContadorPuntos y EfectosSonido.</li><li><b>Portal</b> al Nivel 2 con PortalMeta y un build que abre.</li>' +
        '<li><b>Video de 8 a 12 min</b> en el que muestras el juego, explicas cada script y respondes en voz: A1, la diferencia entre un collider normal y uno con Is Trigger para un niño de 9 años; A2, qué revisas si el personaje cae atravesando Inicio; A3, cómo cierras la clase 4 a tiempo si vas 15 minutos atrasado.</li></ol>' +
        '<p class="small muted">Aprobación: 80 o más.</p>',
      campos: [
        { id: 'proyecto', tipo: 'url', etiqueta: 'Enlace al proyecto o al build (Drive)' },
        { id: 'video', tipo: 'url', etiqueta: 'Enlace del video explicativo' },
        { id: 'abierta', tipo: 'textarea', etiqueta: 'Pregunta abierta · ¿Qué parte de este proyecto le costaría más a un estudiante y cómo lo acompañarías sin darle la solución? (mínimo 3 líneas)' }
      ]
    },
    practica_python: {
      titulo: 'Proyecto práctico · Python «Viaje misterioso»',
      consigna: '<p>Trabaja sobre la beta del juego de Lila en Pixel-Py-Lab como lo haría un estudiante, y grábate explicándolo para alguien de 12 años.</p>' +
        '<ol><li><b>Repara al menos 5 fallas</b> de sesiones distintas (variables, condiciones o listas, bucles o colisiones, tiempo o estados), cambiando una línea por reto.</li><li><b>Aplica los cuatro pasos</b> en cada falla: observar, encontrar, modificar y probar.</li><li><b>Personaliza</b> el juego: una skin, un tramo de nivel o una melodía propia.</li>' +
        '<li><b>Video de 8 a 12 min</b>: el juego antes y después, cada falla explicada con un ejemplo del juego, cómo guardas el proyecto y cómo repartirías lo hecho en las 6 sesiones del curso.</li></ol>' +
        '<p class="small muted">Aprobación: 80 o más.</p>',
      campos: [
        { id: 'proyecto', tipo: 'url', etiqueta: 'Enlace al archivo del juego guardado (Drive)' },
        { id: 'video', tipo: 'url', etiqueta: 'Enlace del video explicativo' },
        { id: 'fallas', tipo: 'text', etiqueta: '¿Qué fallas reparaste? (resumen en una línea)' },
        { id: 'abierta', tipo: 'textarea', etiqueta: 'Pregunta abierta · ¿Qué parte de este proyecto le costaría más a un estudiante y cómo lo acompañarías sin darle la solución? (mínimo 3 líneas)' }
      ]
    },
    video: {
      titulo: 'Tu video demo',
      consigna: '<p>Graba una sesión simulada de <b>15 a 20 minutos</b> de un bloque real de tu curso, con <b>cámara y pantalla compartida</b> en la herramienta del alumno, hablándole a un alumno imaginario de 8 a 12 años.</p><ol><li><b>Apertura (2–3 min):</b> saludo enérgico, pregunta de conexión, reto del día.</li><li><b>Teoría y práctica (10–12 min):</b> concepto simple, pantalla compartida, pausas y preguntas al alumno.</li><li><b>Cierre (2–3 min):</b> recapitulación, felicitación y reto para casa.</li></ol><p>Sube el video a Drive, Loom o YouTube (oculto) con acceso «cualquier persona con el enlace». Si tienes un tropiezo, no detengas la grabación: evaluamos cómo lo resuelves.</p>',
      campos: [
        { id: 'link', tipo: 'url', etiqueta: 'Enlace del video' },
        { id: 'bloque', tipo: 'text', etiqueta: '¿Qué clase y bloque elegiste?' },
        { id: 'mejora', tipo: 'textarea', etiqueta: 'Pregunta abierta · Mira tu video completo. ¿Qué harías distinto en tu próxima clase y por qué?' },
        { id: 'otra', tipo: 'textarea', etiqueta: 'Pregunta abierta · Un estudiante de 8 años no entendió tu explicación principal. Escribe cómo se la explicarías de otra forma (con una analogía o un ejemplo de su día a día).' },
        { id: 'frustra', tipo: 'textarea', etiqueta: 'Pregunta abierta · Un estudiante dice «esto es aburrido, no me sale nada». Escribe exactamente lo que le dirías y lo que harías en los siguientes 3 minutos.' }
      ]
    },
    mensajes: {
      titulo: 'Tres mensajes reales',
      consigna: '<p>Responde como lo harías por WhatsApp. Sé breve, cálido y veraz, y termina con un siguiente paso.</p><p class="small muted">Las preguntas abiertas no tienen una única respuesta correcta: tu evaluador lee tu criterio, tu veracidad y cómo cuidas a la familia.</p>',
      campos: [
        { id: 'm1', tipo: 'textarea', etiqueta: 'Mensaje 1 · «Hola, ¿el curso de Roblox es seguro? Mi hija tiene 9 años y no quiero que hable con extraños.»' },
        { id: 'm2', tipo: 'textarea', etiqueta: 'Mensaje 2 · «¿Cuánto cuesta el de Python? ¿Y si no le gusta me devuelven la plata?»' },
        { id: 'm3', tipo: 'textarea', etiqueta: 'Mensaje 3 · Escribe el seguimiento de 48 horas a una mamá que recibió la ficha de Python y no respondió.' },
        { id: 'm4', tipo: 'textarea', etiqueta: 'Mensaje 4 · «Mi hijo tiene 13 años y ya sabe un poco de Roblox, ¿no se va a aburrir?» Responde sin prometer nada que no esté escrito.' },
        { id: 'a1', tipo: 'textarea', etiqueta: 'Pregunta abierta · Una familia te dice «lo voy a pensar». Explica con tus palabras por qué en Nuvika no presionamos y cuál sería tu siguiente paso.' },
        { id: 'a2', tipo: 'textarea', etiqueta: 'Pregunta abierta · ¿Qué información de un niño o de su familia nunca pedirías ni compartirías por WhatsApp, y por qué?' }
      ]
    },
    pretest: {
      titulo: 'Clase en vivo con tu entrenador',
      consigna: '<p>Reserva tu sesión en esta misma página, en uno de los horarios que publica tu evaluador. Dictarás 15 minutos: el entrenador será tu estudiante y compartirá su pantalla. Preparación: tu plan de clase de 15 minutos, la herramienta abierta y la cámara encendida.</p><p>Al final, el entrenador te hará <b>dos preguntas abiertas</b> sobre lo que pasó en la clase (por ejemplo, qué cambiarías o cómo ayudarías a un estudiante que se quedó atrás). Responde con ejemplos concretos.</p>'
    },
    roleplay: {
      titulo: 'Roleplay en vivo',
      consigna: '<p>Reserva en esta misma página una llamada de 10 minutos con tu evaluador, que actuará como madre o padre con una objeción real. Te evaluarán los 6 pasos, VACI, la veracidad y el cierre con fecha.</p><p>Al final, tu evaluador te hará <b>dos preguntas abiertas</b> sobre tu llamada (qué harías distinto y por qué elegiste ese curso para esa familia).</p>'
    }
  };

  function modulo(id) { for (var i = 0; i < modulos.length; i++) if (modulos[i].id === id) return modulos[i]; return null; }


  // Videos obligatorios por módulo. El video se pausa en cada punto «en» (fracción del tramo)
  // y hay que responder bien para seguir. Sin terminar los videos no se habilita el mini quiz.
  // Para cambiar un video basta con cambiar su id de YouTube aquí (y las preguntas si hace falta).
  var VIDEOS = {
    t1: [{"id": "3dciD9FO9mc", "titulo": "Let's teach kids to code", "canal": "Mitch Resnick · charla TEDx (en inglés, activa los subtítulos en español)", "minutos": 17, "observa": "Resnick, creador de Scratch en el MIT, explica la diferencia entre <b>usar</b> la tecnología y <b>crear</b> con ella, y por qué programar sirve para aprender a pensar. Es la base de nuestro lema: de jugadores a creadores.", "pausas": [{"en": 0.35, "q": "Según Resnick, ¿qué les falta a muchos chicos que usan tecnología todo el día?", "o": ["Más horas de pantalla", "Pasar de solo usarla a crear con ella", "Escribir más rápido en el teclado", "Memorizar comandos"], "c": 1, "e": "Saben «leer» la tecnología, pero pocos saben «escribir» con ella."}, {"en": 0.7, "q": "¿Qué significa «programar para aprender»?", "o": ["Que todos deben ser programadores profesionales", "Que al programar se aprende a pensar, diseñar y resolver problemas", "Que el código reemplaza al tutor", "Que solo importa el resultado final"], "c": 1, "e": "Programar es una forma de expresarse y de aprender a pensar."}, {"en": 0.95, "q": "¿Cómo se ve esta idea en una clase Nuvika?", "o": ["El tutor construye y el niño mira", "El niño crea su propio proyecto y el tutor lo guía con preguntas", "Se copian tutoriales paso a paso sin cambiar nada", "Se juega libremente sin objetivo"], "c": 1, "e": "El niño tiene el mouse y crea; el tutor guía."}]}],
    t7: [{"id": "m--Y3pkXQlo", "titulo": "6 consejos para docentes · Educación a distancia", "canal": "UNICEF México · en español", "minutos": 4, "observa": "Anota los consejos que puedes aplicar desde tu primera clase: rutina, comunicación clara, cuidado del bienestar y del tiempo frente a la pantalla.", "pausas": [{"en": 0.4, "q": "En una clase a distancia con niños, ¿qué ayuda más a que se sientan seguros?", "o": ["Improvisar cada clase", "Una rutina clara y predecible: saludo, agenda, actividad y cierre", "Hablar sin parar para que no se distraigan", "Dejar la cámara apagada"], "c": 1, "e": "La rutina da seguridad y orden. En Nuvika: las 4 fases de la clase."}, {"en": 0.85, "q": "Un estudiante está callado y desanimado. ¿Qué haces?", "o": ["Lo ignoras para no incomodarlo", "Lo llamas por su nombre con calma, reconoces algo que hizo bien y le das una tarea corta que pueda lograr", "Le pides que encienda la cámara frente a todos", "Le dices a la familia que no está poniendo atención"], "c": 1, "e": "Cuidar el bienestar es parte de enseñar."}]}, {"id": "D2sEFe35JEg", "titulo": "Tutorial de Zoom para docentes", "canal": "YouTube · en español", "minutos": 15, "observa": "Fíjate en dónde están: <b>sala de espera</b>, <b>silenciar</b>, <b>compartir pantalla</b>, <b>chat</b>, <b>participantes</b> y cómo se da permiso para que un estudiante comparta su pantalla.", "pausas": [{"en": 0.3, "q": "¿Para qué sirve la sala de espera en una clase Nuvika?", "o": ["Para que los niños esperen mientras el tutor almuerza", "Para admitir solo a los estudiantes inscritos y evitar que entren desconocidos", "Para grabar la clase", "No sirve: es mejor desactivarla"], "c": 1, "e": "Admites por nombre, comparando con tu lista."}, {"en": 0.6, "q": "Vas a compartir tu pantalla. ¿Qué haces antes?", "o": ["Nada, compartes todo el escritorio", "Cierras pestañas y notificaciones y compartes solo la ventana que necesitas", "Le pides a un estudiante que comparta por ti", "Apagas la cámara"], "c": 1, "e": "Así no se ven chats, correos ni datos personales."}, {"en": 0.9, "q": "Un estudiante necesita mostrar su proyecto. ¿Cómo lo haces en Zoom?", "o": ["Le pides que te envíe su contraseña", "Le das permiso para compartir su pantalla y lo guías con preguntas", "Tomas el control de su equipo sin avisar", "Le pides que lo describa sin mostrarlo"], "c": 1, "e": "El estudiante comparte; tú guías. El control remoto solo con permiso y nunca para hacer el trabajo por él."}]}, {"id": "YAgYk0PHzmo", "titulo": "¿Cómo evitar las muletillas al hablar?", "canal": "YouTube · en español", "minutos": 8, "observa": "Cuenta cuántas veces dices «eh», «emm», «este» u «o sea» cuando explicas algo. En línea el micrófono las amplifica y distraen a los niños.", "pausas": [{"en": 0.45, "q": "¿Qué reemplaza mejor a una muletilla mientras piensas qué decir?", "o": ["Un «emmm» largo", "Una pausa breve en silencio", "Repetir la última palabra", "Hablar más rápido"], "c": 1, "e": "La pausa transmite seguridad y le da tiempo al niño de procesar."}, {"en": 0.9, "q": "¿Cuál es una buena práctica para eliminar muletillas antes de tus clases?", "o": ["Grabarte explicando 2 minutos y contar tus muletillas", "Leer todo de memoria sin mirar a la cámara", "Hablar en voz muy baja", "Evitar preparar la clase para sonar natural"], "c": 0, "e": "Grabarte y preparar las transiciones son las técnicas más efectivas."}]}],
    t6r: [{"id": "IEbzq057F_w", "titulo": "Tutorial para principiantes de Roblox Studio · interfaz y parts", "canal": "YouTube · en español", "minutos": 15, "observa": "Ubica <b>Explorer</b>, <b>Properties</b> y el <b>Workspace</b>; mira cómo se insertan partes y cómo se usan <b>Move</b>, <b>Scale</b> y <b>Rotate</b>. Fíjate en <b>Anchored</b>: sin ella, las piezas caen al dar Play. Es la clase 1 del curso.", "pausas": [{"en": 0.3, "q": "¿Qué ventana muestra la lista de todo lo que hay en el juego?", "o": ["Properties", "Explorer", "Toolbox", "Output"], "c": 1, "e": "Explorer es el árbol de objetos; Properties muestra los datos del objeto seleccionado."}, {"en": 0.6, "q": "Un niño construye una roca flotante y al dar Play se cae. ¿Qué propiedad le falta?", "o": ["Transparency", "Anchored", "CanCollide", "Material"], "c": 1, "e": "Anchored fija la pieza: la gravedad ya no la mueve."}, {"en": 0.9, "q": "¿Qué hace un tutor Nuvika mientras el niño construye en Studio?", "o": ["Construye por él para avanzar rápido", "Le pregunta qué herramienta usaría y lo deja probar con Play", "Le pide que copie el video", "Le quita el mouse si se equivoca"], "c": 1, "e": "El niño tiene el mouse; el tutor pregunta y guía."}]}],
    t6u: [{"id": "gxWvTU10-wA", "titulo": "Cómo hacer tu primer juego en Unity", "canal": "YouTube · tutorial para principiantes en español", "minutos": 15, "observa": "Ubica <b>Hierarchy</b>, <b>Project</b>, <b>Inspector</b> y <b>Scene/Game</b>. Mira cómo se crea un objeto, cómo se le agregan componentes y cómo se prueba con Play.", "pausas": [{"en": 0.3, "q": "¿Dónde ves y cambias las propiedades y componentes del objeto seleccionado?", "o": ["Hierarchy", "Project", "Inspector", "Console"], "c": 2, "e": "Inspector muestra los componentes del objeto."}, {"en": 0.65, "q": "Cambias algo mientras el juego está en Play y al detenerlo se pierde. ¿Por qué?", "o": ["Unity tiene un error", "Los cambios hechos en modo Play no se guardan al salir de Play", "Faltó compilar", "Hay que reiniciar el equipo"], "c": 1, "e": "Error clásico: sal de Play antes de editar."}, {"en": 0.92, "q": "¿Cómo acompañas a un estudiante que se frustra porque su objeto no se mueve?", "o": ["Arreglas el script por él", "Le pides que lea la Console, le preguntas qué esperaba que pasara y prueban juntos un cambio a la vez", "Le dices que vuelva a ver el video", "Pasas al siguiente tema"], "c": 1, "e": "Observar, encontrar, modificar, probar."}]}, {"id": "WTGcs10Sj34", "titulo": "Physics Objects (Rigidbodies)", "canal": "Unity · tutorial oficial (en inglés, activa subtítulos)", "minutos": 4, "observa": "Mira qué cambia cuando un objeto tiene <b>Rigidbody</b> y qué hace <b>Is Kinematic</b>. El parkour depende de esto.", "pausas": [{"en": 0.5, "q": "¿Qué componente hace que un objeto caiga con la gravedad y responda a fuerzas?", "o": ["Collider", "Rigidbody", "Transform", "Mesh Renderer"], "c": 1, "e": "Sin Rigidbody, el objeto no participa de la física."}, {"en": 0.9, "q": "Una plataforma móvil debe moverse por código y no caerse. ¿Qué activas?", "o": ["Use Gravity", "Is Kinematic", "Freeze Position en todos los ejes", "Quitar el Collider"], "c": 1, "e": "Is Kinematic: la física no la mueve, pero los demás chocan con ella."}]}],
    t6m: [{"id": "sRz_KzalWsU", "titulo": "Introducción a Code Builder y la programación en Minecraft", "canal": "YouTube · en español", "minutos": 10, "observa": "Observa cómo se abre <b>Code Builder</b> dentro del mundo (tecla <b>C</b>), cómo se eligen los bloques de MakeCode y cómo se ejecuta el código.", "pausas": [{"en": 0.3, "q": "¿Con qué tecla se abre Code Builder en Minecraft Education?", "o": ["E", "C", "T", "F5"], "c": 1, "e": "La tecla C abre Code Builder."}, {"en": 0.65, "q": "El estudiante arrastra bloques pero no pasa nada en el mundo. ¿Qué revisas primero?", "o": ["Que haya ejecutado el código (botón de iniciar o el comando de chat que lo dispara)", "Que tenga más bloques", "Que cambie de mundo", "Que reinstale el juego"], "c": 0, "e": "Sin ejecutar, el programa no corre."}, {"en": 0.92, "q": "¿Qué concepto practica un niño cuando usa «repetir 4 veces» en vez de copiar 4 bloques iguales?", "o": ["Variables", "Ciclos o bucles", "Coordenadas", "Condicionales"], "c": 1, "e": "Repetir = ciclo."}]}, {"id": "8_RizdKCvNE", "titulo": "Conoce al Agente de Minecraft Education", "canal": "YouTube · en español", "minutos": 5, "observa": "Mira cómo el <b>Agente</b> se mueve, coloca y destruye bloques según el programa. En el examen BEG lo usarás para la torre y la casa Nuvika.", "pausas": [{"en": 0.5, "q": "¿Qué es el Agente?", "o": ["Otro jugador conectado", "Un robot que ejecuta en el mundo el código del estudiante", "Un mob enemigo", "El profesor dentro del juego"], "c": 1, "e": "El Agente construye y se mueve según el programa."}, {"en": 0.9, "q": "El Agente no coloca bloques. ¿Causa más probable?", "o": ["No tiene bloques en su inventario o en la ranura indicada", "El mundo es muy grande", "Falta luz", "El estudiante no tiene cámara"], "c": 0, "e": "Revisa el inventario del Agente y la ranura que usa el código."}]}],
    t6p: [{"id": "oKQMoxJR5uk", "titulo": "Aprender a programar para niños con Python · ¿Qué es un lenguaje de programación?", "canal": "YouTube · en español", "minutos": 8, "observa": "Escucha cómo se explica a niños qué es un lenguaje de programación. Toma ideas para tu forma de explicar: ejemplos cotidianos y frases cortas.", "pausas": [{"en": 0.5, "q": "¿Cuál es la mejor forma de explicarle a un niño qué es programar?", "o": ["Con términos técnicos para que suene profesional", "Con un ejemplo cotidiano: dar instrucciones paso a paso, como una receta", "Diciéndole que es muy difícil", "Mostrando código largo sin explicar"], "c": 1, "e": "Un algoritmo es como una receta: pasos en orden."}, {"en": 0.9, "q": "¿Por qué Python es bueno para empezar?", "o": ["Porque no necesita escribir nada", "Porque su escritura es clara y se parece al lenguaje natural", "Porque solo sirve para juegos", "Porque no tiene errores"], "c": 1, "e": "Su sintaxis es legible y directa."}]}, {"id": "Kp4Mvapo5kc", "inicio": 1517, "fin": 3540, "titulo": "Curso de Python desde cero · Hola mundo y variables", "canal": "MoureDev by Brais Moure · en español", "minutos": 34, "observa": "Desde «Hola Mundo» (25:17) hasta el final de «Variables». Fíjate en <b>print()</b>, en cómo se asigna una variable con <b>=</b> y en que <b>input()</b> siempre devuelve texto.", "pausas": [{"en": 0.25, "q": "¿Qué hace print(\"Hola, Lila\")?", "o": ["Guarda el texto en una variable", "Muestra el texto en la consola", "Pide un dato al usuario", "Imprime en papel"], "c": 1, "e": "print() muestra en pantalla lo que le pasas."}, {"en": 0.7, "q": "¿Qué hace puntos = 10?", "o": ["Compara puntos con 10", "Guarda el valor 10 en la variable puntos", "Imprime 10", "Suma 10 a puntos"], "c": 1, "e": "= asigna; == compara."}, {"en": 0.95, "q": "Un niño escribe edad = input(\"¿Cuántos años tienes?\") y luego edad + 1 da error. ¿Por qué?", "o": ["input() devuelve texto y hay que convertirlo con int()", "Las variables no pueden llamarse edad", "Falta print()", "Python no sabe sumar"], "c": 0, "e": "input() devuelve un str: int(edad) + 1."}]}],
    v4: [{"id": "_VKZYS8FW6c", "titulo": "Manejo de objeciones en ventas: técnicas y ejemplos", "canal": "YouTube · en español", "minutos": 15, "observa": "Compara cada técnica con nuestro método <b>VACI</b>: Validar, Aclarar, Conectar e Invitar. Descarta cualquier truco de presión: en Nuvika no lo usamos.", "pausas": [{"en": 0.4, "q": "Una mamá dice: «Roblox me da miedo». ¿Cuál es tu primer paso?", "o": ["Decirle que está equivocada", "Validar su preocupación antes de explicar", "Ofrecer un descuento", "Cambiar de tema"], "c": 1, "e": "Primero validamos."}, {"en": 0.85, "q": "¿Qué técnica NO usamos en Nuvika?", "o": ["Escuchar y hacer preguntas", "Conectar la solución con lo que dijo la familia", "Inventar urgencia falsa («solo quedan 2 cupos» si no es cierto)", "Invitar a una clase de prueba"], "c": 2, "e": "La veracidad es línea roja."}]}],
    v1: [{"id": "3dciD9FO9mc", "titulo": "Let's teach kids to code", "canal": "Mitch Resnick · charla TEDx (en inglés, activa los subtítulos en español)", "minutos": 17, "observa": "Resnick, creador de Scratch en el MIT, explica la diferencia entre <b>usar</b> la tecnología y <b>crear</b> con ella, y por qué programar sirve para aprender a pensar. Es la base de nuestro lema: de jugadores a creadores.", "pausas": [{"en": 0.35, "q": "Según Resnick, ¿qué les falta a muchos chicos que usan tecnología todo el día?", "o": ["Más horas de pantalla", "Pasar de solo usarla a crear con ella", "Escribir más rápido en el teclado", "Memorizar comandos"], "c": 1, "e": "Saben «leer» la tecnología, pero pocos saben «escribir» con ella."}, {"en": 0.7, "q": "¿Qué significa «programar para aprender»?", "o": ["Que todos deben ser programadores profesionales", "Que al programar se aprende a pensar, diseñar y resolver problemas", "Que el código reemplaza al tutor", "Que solo importa el resultado final"], "c": 1, "e": "Programar es una forma de expresarse y de aprender a pensar."}, {"en": 0.95, "q": "¿Cómo se ve esta idea en una clase Nuvika?", "o": ["El tutor construye y el niño mira", "El niño crea su propio proyecto y el tutor lo guía con preguntas", "Se copian tutoriales paso a paso sin cambiar nada", "Se juega libremente sin objetivo"], "c": 1, "e": "El niño tiene el mouse y crea; el tutor guía."}]}]
  };
  modulos.forEach(function (m) { m.videos = VIDEOS[m.id] || []; });

  // Retroalimentación de exámenes: qué módulo repasar según el tema de la pregunta fallada.
  // Los exámenes técnicos del curso remiten al módulo del curso de cada persona.
  var REPASO = {
    sjt_tutor: { 'Protección': 't4', 'Grupo': 't3', 'Método': 't2', 'Profesionalismo': 't5', 'Docencia en línea': 't7', 'Comunicación': 't7', 'Orden': 't7', 'Respeto': 't7', 'Plataforma': 't1' },
    sjt_ventas: { 'Verdad': 'v5', 'Riesgo': 'v6', 'Datos': 'v6', 'Conversación': 'v3', 'Producto': 'v2', 'Colegios': 'v2', 'Registro': 'v1', 'Objeciones': 'v4', 'Equipo': 'v1', 'Profesionalismo': 'v1', 'Plataforma': 'v1' },
    producto: { '*': 'v2' }
  };

  return { modulos: modulos, modulo: modulo, sims: sims, competencias: COMPETENCIAS, entregas: entregas, repaso: REPASO };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = NUContent;
