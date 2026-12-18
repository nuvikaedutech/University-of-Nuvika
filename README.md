# Nuvika University 2.0

Plataforma de formación, evaluación y **certificación verificable** para tutores y asesores
comerciales de Nuvika. Sitio estático (GitHub Pages) + servidor en Google Apps Script.

## Rutas

| Tutor certificado | Asesor comercial certificado |
|---|---|
| 1. Formación esencial (6 módulos con quiz) · mín. 80 | 1. Formación comercial (6 módulos) · mín. 80 |
| 2. Juicio situacional (10 preguntas, 20 min) · mín. 75 | 2. Examen de producto (20 preguntas, 25 min) · mín. 80 |
| 3. Examen técnico del curso (20 preguntas, 30 min) · mín. 80 | 3. Juicio situacional (10 preguntas, 20 min) · mín. 75 |
| 4. Simulador de clase (3 casos ramificados) · mín. 75 | 4. Simulador de objeciones (3 familias) · mín. 75 |
| 5. Video demo de 15 a 20 min (rúbrica 4×25) · mín. 80 | 5. Mensajes escritos (rúbrica) · mín. 80 |
| 6. Clase en vivo con entrenador (rúbrica de 8 criterios) · mín. 80 | 6. Roleplay en vivo (rúbrica) · mín. 80 |

Cursos del tutor: Vacaciones con Roblox, Parkour 3D en Unity, Minecraft Education y Python «Viaje misterioso».

## Por qué el certificado vale

- **Etapas no compensables:** cada una se aprueba por separado y en orden.
- **Claves en el servidor:** el navegador nunca recibe las respuestas; cada intento arma
  preguntas y opciones al azar desde un banco privado.
- **Línea roja:** las preguntas de protección infantil, datos de menores y veracidad con
  las familias reprueban la etapa si se fallan, aunque el puntaje sea alto.
- **Integridad:** cronómetro del servidor, intento que se retoma al recargar, salidas de
  pestaña, envíos fuera de tiempo o sospechosamente rápidos quedan registrados.
- **3 intentos por etapa** y 24 h de espera tras reprobar un examen.
- **Evidencia humana:** video y prueba en vivo calificados por staff con rúbricas oficiales.
- **Índice Nuvika** (promedio ponderado), nivel «Con distinción» desde 90 y
  **código verificable** público (`?v=NUV-T-2026-XXXXXX`) que se puede revocar.

## Enlaces

| Enlace | Para quién |
|---|---|
| `/` | Portada |
| `?t=<token>` | Ruta personal del candidato |
| `?e=<token>` | Panel del entrenador o reclutador |
| `?v=<código>` | Verificación pública de un certificado |
| `?c=<código>` | Certificado imprimible (PDF desde el navegador) |

Los enlaces del sistema anterior (`?t=`/`?e=` de 32 caracteres y `?r=`) se redirigen a
`legacy/`, que conserva el portal anterior intacto.

## Modo demostración

Si `assets/js/config.js` no tiene `API_URL`, todo corre en el navegador con datos ficticios
y preguntas de muestra: `?t=demo-tutor`, `?t=demo-ventas`, `?e=demo-staff`.

## Producción

El servidor (Apps Script) y los bancos con respuestas **no están en este repositorio**:
se entregan aparte con su guía `LEEME.md`. Al publicar el servidor, pega su URL `/exec`
en `assets/js/config.js`.

## Estructura

```
index.html              entrada
assets/js/config.js     URL del servidor
assets/js/core.js       reglas de certificación (compartido con el servidor)
assets/js/content.js    módulos, simuladores y consignas (compartido)
assets/js/engine.js     motor (compartido)
assets/js/demo-bank.js  preguntas de muestra (públicas)
assets/js/api.js        conexión: servidor o demo local
assets/js/app.js        interfaz
assets/css/app.css      diseño
legacy/                 portal anterior
```
