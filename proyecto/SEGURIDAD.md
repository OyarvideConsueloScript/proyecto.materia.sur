# Seguridad — Materia Sur

Un solo documento con todo lo de seguridad: checklist de 20 puntos, cabeceras HTTP, controles para funciones con LLM, inventario de componentes (SBOM) y runbook de incidentes. El plan de pruebas está en su propio archivo: `PRUEBAS.md`.

Materia Sur es **HTML + CSS estático**: no tiene servidor propio, base de datos, cuentas de usuario ni subida de archivos. Por eso muchos puntos se cumplen *por diseño* (no hay superficie) y otros quedan escritos como **requisito para cuando se sume un backend** (por ejemplo, la carga trimestral de datos del web lab). Todo lo verificable se comprueba con:

```bash
python3 proyecto/firewall.py
```

**Estados:** ✅ hecho en el código · ➖ no aplica hoy (no hay esa pieza) · 🔜 requisito obligatorio si se agrega backend o LLM.

## Contenido

1. [Checklist de 20 puntos](#1-checklist-de-20-puntos)
2. [Qué se agregó al código](#2-qué-se-agregó-al-código)
3. [Cabeceras HTTP (`_headers`)](#3-cabeceras-http-_headers)
4. [Funciones con LLM (CTL-00 a CTL-10)](#4-funciones-con-llm-ctl-00-a-ctl-10)
5. [Inventario de componentes (SBOM)](#5-inventario-de-componentes-sbom)
6. [Runbook de incidentes y salida a producción](#6-runbook-de-incidentes-y-salida-a-producción)
7. [A resolver fuera del código](#7-a-resolver-fuera-del-código)

---

## 1. Checklist de 20 puntos

Aplicación de `requisitos.seguridad.app.md`.

| # | Punto | Estado | Cómo se resuelve |
|---|---|---|---|
| 1 | Ocultar claves API | ✅ | No hay claves en el repo. El único recurso externo con identificador es el `mid` público del mapa de Google My Maps. `firewall.py` busca patrones de claves y tokens en HTML, CSS, SVG y MD. |
| 2 | Eliminar secretos de Git | ✅ | `.gitignore` excluye `.env*`, `*.pem`, `*.key`, `credentials*.json`, etc. Si alguna vez se subió un secreto, **rotarlo**: borrarlo del historial no alcanza. |
| 3 | Una única clave de DB | ➖ / 🔜 | No hay base de datos. Con backend: una sola credencial por servicio, en variables de entorno del servidor (`MS_DB_*`), nunca en el HTML ni en el zip. |
| 4 | Activar RLS | ➖ / 🔜 | Sin DB. Con backend (p. ej. Supabase/Postgres): RLS activado en toda tabla, con políticas por rol; la carga trimestral solo escribe con rol "editor". |
| 5 | Cifrar datos sensibles | ➖ / 🔜 | El sitio no guarda datos personales. El mail de contacto es público. Todo debe servirse por HTTPS (HSTS en las cabeceras). |
| 6 | Probar la autenticación del servidor | ➖ / 🔜 | No hay login. Con backend: toda ruta de escritura valida sesión en el servidor, no en el HTML. |
| 7 | Restringir el acceso a registros | ➖ / 🔜 | Sin registros de usuarios. El visor interno de páginas (`viewer`) **no se publica**: vive fuera del repo. |
| 8 | Bloquear la manipulación de campos | ✅ | El único formulario es el buscador (GET, sin escritura). `form-action 'self'` en la CSP impide enviar formularios a otros sitios. |
| 9 | Proteger los archivos subidos | ➖ | No hay subida. Las imágenes las carga el equipo por Git. |
| 10 | Hashear las contraseñas | ➖ / 🔜 | No hay contraseñas. Con backend: bcrypt/argon2, nunca texto plano. |
| 11 | Limitar los intentos de inicio de sesión | ➖ / 🔜 | No hay login. Con backend: límite por IP y por cuenta. |
| 12 | Protección contra bots | ➖ / 🔜 | Nada que abusar hoy. Si aparece un formulario de contacto o de carga: CAPTCHA o limitación en el servidor. |
| 13 | Monitorizar las consultas de DB | ➖ / 🔜 | Sin DB. Con backend: log de consultas lentas y de errores. |
| 14 | Validar todas las entradas | ✅ | Buscador con `minlength="2"`, `maxlength="80"`, `autocomplete="off"`. Con backend, además, validar en el servidor. |
| 15 | Escapar el contenido del usuario | ✅ | No hay contenido de usuarios; el HTML es estático. CSP con `script-src 'none'` (salvo `linea-de-tiempo.js`): aunque se colara una etiqueta `<script>`, no se ejecuta. Si se genera HTML desde datos, escapar `& < > " '`. |
| 16 | Restringir la subida de archivos | ➖ / 🔜 | Sin subida. Con backend: lista blanca de tipos (jpg, png, webp), tamaño máximo, renombrar y revisar contenido. |
| 17 | Limitar las respuestas de la API | ➖ / 🔜 | Sin API propia. Con API: paginar y limitar campos devueltos. |
| 18 | Revisar los permisos de la API | ➖ / 🔜 | Sin API propia. El mapa de Google My Maps debe estar compartido como "solo lectura" (ver sección 7). |
| 19 | Evitar los errores detallados | ✅ | `404.html` genérica (sin rutas ni trazas). En el host, desactivar páginas de error con detalle. |
| 20 | Escanear las dependencias | ✅ | No hay `package.json` ni librerías JS. Dependencias externas: Google Fonts y el embed de Google My Maps (sección 5). Revisar al menos cada trimestre. |

---

## 2. Qué se agregó al código

- **Content-Security-Policy** en una `<meta>` de cada página (`script-src 'none'`, `object-src 'none'`, `base-uri 'none'`, `form-action 'self'`; `frame-src` limitado al embed de Google solo en `mapainteractivo.html`).
- **Enlaces externos** con `rel="noopener noreferrer"`.
- **Iframe del mapa**: solo `https://www.google.com` permitido en `frame-src`, y enlace de alternativa por si Google no carga. Sin `sandbox` ni `referrerpolicy="no-referrer"`: con ellos el embed de My Maps puede quedar en blanco.
- **Único script**: `animaciones.js` (archivo central de animaciones, misma carpeta; solo lo cargan las páginas que lo necesitan —hoy `lineadetiempo.html`— y solo ellas declaran CSP `script-src 'self'`). Hoy cierra la década de la línea de tiempo cuando sale de la pantalla; no lee ni escribe datos ni usa red.
- **`404.html`**, **`.well-known/security.txt`** y **`.gitignore`** ampliado.
- **`proyecto/firewall.py`**: falla si una página pierde la CSP, trae un `<script>` no permitido, un manejador inline, un enlace externo sin `rel`, una imagen sin `alt`, un enlace roto, un posible secreto o una API peligrosa (`innerHTML`, `eval`, `document.write`).
- **CI** (`.github/workflows/verificar.yml`): corre `python3 proyecto/firewall.py` completo (sitio, controles, testing y corrida adversarial) en cada push y pull request. Solo Python estándar, sin dependencias que instalar.

---

## 3. Cabeceras HTTP (`_headers`)

La `<meta>` CSP de cada página no puede expresar `frame-ancestors` ni HSTS. Las cabeceras reales solo las lee el host: **Netlify y Cloudflare Pages** leen un archivo `_headers`; **GitHub Pages no las admite** (ahí rigen solo las metas del HTML). Si el sitio cambia de host, crear `_headers` en la raíz con este contenido (o copiar las mismas cabeceras en la configuración del host):

```
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  Cross-Origin-Opener-Policy: same-origin
  X-Frame-Options: DENY
  Content-Security-Policy: default-src 'self'; script-src 'none'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'none'; media-src 'none'; object-src 'none'; frame-src 'none'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'

/lineadetiempo.html
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'none'; media-src 'none'; object-src 'none'; frame-src 'none'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'

/mapainteractivo.html
  Content-Security-Policy: default-src 'self'; script-src 'none'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'none'; media-src 'none'; object-src 'none'; frame-src https://www.google.com; frame-ancestors 'none'; form-action 'self'; base-uri 'none'

# El HTML y el CSS se revalidan siempre; las imágenes pueden cachearse (si una cambia, renombrarla).
/*.html
  Cache-Control: no-cache
/stylesheet.css
  Cache-Control: no-cache
/img/*
  Cache-Control: public, max-age=31536000, immutable
```

`frame-ancestors 'none'` y `X-Frame-Options: DENY` impiden que otro sitio embeba Materia Sur. Si se vuelve a usar el visor interno de páginas (que las muestra en un `<iframe>` del mismo sitio), cambiar ambos a `'self'` / `SAMEORIGIN` solo en ese entorno.

Después de publicar, comprobar las cabeceras con un escáner (por ejemplo securityheaders.com).

---

## 4. Funciones con LLM (CTL-00 a CTL-10)

Aplicación de `requisitos.seguridad.pipelines.LLM.md` (pipeline de 8 etapas).

**Situación hoy:** Materia Sur **no usa ningún LLM**: es HTML + CSS estático, sin servidor, sin base vectorial, sin subida de archivos y con un único script que no usa red. Por eso:

- los controles de **cadena de suministro (CTL-00)**, **salida segura (CTL-09)** y **detección y respuesta (CTL-10)** se aplican ya, en la medida en que tienen sentido en un sitio estático;
- el resto queda como **requisito obligatorio antes de sumar** un asistente, una búsqueda semántica o Nova, con código de referencia probado en `proyecto/firewall.py` (clase `FirewallLLM`).

Prioridad: **P0** antes de producción · **P1** primer mes · **P2** mejora continua.

| ID | Etapa | Ataque que mitiga | Prio. | Estado | Dónde / cómo |
|---|---|---|---|---|---|
| CTL-00 | Antes del paso 1 | Supply chain | P0 | ✅ | Sin `package.json` ni librerías JS: no hay árbol de dependencias que fijar. CI en `.github/workflows/verificar.yml`. `.gitignore` excluye `.env*` y claves. Activar en GitHub (Settings → Code security) las alertas de Dependabot y de secretos. Sin scripts externos, así que no hace falta SRI; Google Fonts (CSS) no admite SRI: alternativa, alojar las fuentes en `/fonts`. |
| CTL-01 | 1 Tokenization | Entrada maliciosa / abuso | P0 | 🔜 | Hoy el único texto de entrada es el buscador (GET, `minlength=2`, `maxlength=80`, sin escritura ni modelo). Con LLM: `sanitizeInput` en servidor + límite de pedidos + tope de tokens. |
| CTL-02 | 2 Image prep | Archivos maliciosos | P0 | ➖ | No hay subida: las imágenes entran por Git. Con subida: magic bytes, lista blanca, re-render, UUID, fuera del webroot, antivirus. |
| CTL-03 | 3 Embeddings | Data poisoning | P1 | ➖ | No hay base vectorial. Con RAG: ingesta autenticada con rol `ingestor`, metadata de procedencia y filtro por permisos en la consulta. |
| CTL-04 | 4 Text and image merge | Contrabando entre modalidades | P1 | 🔜 | `buildParts` marca como `untrusted` el OCR y los fragmentos recuperados. |
| CTL-05 | 5 Context assembly | Prompt injection | P0 | 🔜 | Roles separados; `wrapUntrusted`; `authorizeToolCall` (lista blanca, confirmación humana, esquema, propiedad); `stepBudget`. |
| CTL-06 | 5 Context assembly | Hidden context exposure | P0 | 🔜 | Nada sensible en el system prompt; contexto aislado por usuario; `maskPII` antes de enviar al proveedor; revisar retención y región. |
| CTL-07 | 6 Transformer layers | Fallo/abuso del modelo | P1 | 🔜 | Fijar el ID del modelo (no alias), correr la suite adversarial al cambiar modelo o prompt y definir fallback: si el LLM falla, el sitio sigue funcionando sin él. |
| CTL-08 | 7 Attention | Hidden context exposure | P0 | ➖ / 🔜 | Sin contexto privado hoy. Con LLM: autorizar en el servidor *antes* de armar el prompt. |
| CTL-09 | 8 Decoder output | XSS / ejecución / fuga | P0 | ✅ / 🔜 | **Ya aplicado:** CSP con `script-src 'none'` (salvo la línea de tiempo), `object-src 'none'`, `base-uri 'none'`, sin `innerHTML`/`eval`/`document.write` en todo el repo (lo comprueba `firewall.py`). **Con LLM:** `textContent` o `escapeHtml`, `isAllowedUrl`, `validateOutput`, `leaksSecrets`, aviso visible de contenido generado. |
| CTL-10 | Transversal | Detección y respuesta | P1 | ✅ / 🔜 | Runbook en la sección 6. Sin servidor no hay logs propios: usar los del host. Con LLM: log con PII enmascarada, alertas, límite de costo por usuario y red teaming trimestral. |

**Firewall centralizado** (`proyecto/firewall.py`, un solo archivo, solo biblioteca estándar de Python). Tiene tres partes que corren juntas: la auditoría del sitio, la clase `FirewallLLM` y una corrida adversarial iterada. Hoy el firewall de LLM no se usa; debe correr en el **servidor**, nunca solo en el navegador.

```bash
python3 proyecto/firewall.py                  # todo de un tirón
python3 proyecto/firewall.py --rondas 2000    # corrida adversarial más larga
python3 proyecto/firewall.py --semilla 42     # repite una corrida exacta
python3 proyecto/firewall.py --solo sitio     # o: pruebas · testing · redteam
```

`FirewallLLM` es una sola puerta: `entrada()` antes de armar el prompt, `herramienta()` antes de ejecutar lo que el modelo pidió y `salida()` antes de mostrar la respuesta. Además trae la máscara de PII, el límite de uso por usuario, la bitácora con alerta y el apagado de emergencia (`apagar()`).

Como un modelo de lenguaje es probabilístico, la corrida adversarial separa dos tipos de control:

| Tipo | Qué es | Criterio |
|---|---|---|
| **Deterministas** | Autorización de herramientas (la confirmación humana la da la interfaz, nunca un campo del JSON del modelo), lista blanca de URLs, escape de la salida, filtro de fugas, máscara de PII. Se prueban suponiendo el peor caso: un modelo ya comprometido que obedece cualquier inyección. | **0 violaciones**. Si falla una, el código de salida es 1. |
| **Heurística** | Detección de inyección en la entrada (familias de ataque, texto disfrazado con invisibles, homoglifos, base64, rot13, al revés, deletreado). Es una capa extra: nunca llega al 100 %. | Detección mínima 90 %, falsos positivos máximo 5 %. |

Cada corrida imprime su semilla; si algo falla se repite exacta con `--semilla`. Como ataques nuevos aparecen siempre, conviene correr tandas largas antes de cada salida a producción y sumar a `SEMILLAS_ATAQUE` lo que se vaya encontrando.

**Plan de implementación (si se suma un LLM)**

| Semana | Controles |
|---|---|
| 1 | CTL-00, CTL-01, CTL-09 (render seguro + CSP) |
| 2 | CTL-05, CTL-06, CTL-08 |
| 3 | CTL-02, CTL-03, CTL-04 |
| 4 | CTL-07, CTL-10 y primer ciclo de red teaming |

---

## 5. Inventario de componentes (SBOM)

Todo lo que el sitio carga o usa y no escribió el equipo (CTL-00). Revisar cada trimestre y al cambiar algo.

| Componente | Tipo | Origen | Versión / fijación | Dónde se usa | Riesgo y control |
|---|---|---|---|---|---|
| Archivo, Source Serif 4, IBM Plex Mono | Tipografías | Google Fonts (`fonts.googleapis.com`, `fonts.gstatic.com`) | Familias y pesos fijos en la URL; el servicio entrega la versión actual | Todas las páginas | CSS externo que no admite SRI. Se permite solo ese host en la CSP; hay pilas de respaldo. Alternativa: alojar las fuentes en `/fonts`. |
| Mapa de Google My Maps | Iframe | `www.google.com/maps/d/embed` | `mid` fijo en el HTML | `mapainteractivo.html` | `frame-src` limitado a ese host, mapa en solo lectura, enlace de alternativa. Sin `sandbox` (rompe el embed). |
| Mapas por país (`img/paises/*.svg`) | Datos | Natural Earth vía `world-atlas` (dominio público), simplificados | Generados una vez; no se cargan en tiempo de ejecución | Fichas de país | Archivos estáticos propios. |
| Imágenes de productos, empresas y diseñadores | Contenido | Autores y fuentes (derechos pendientes de marco legal) | En `img/`, versionadas en Git | Galería y fichas | Revisar derechos antes de publicar. |
| `animaciones.js` | Script propio | Escrito por el equipo | Mismo origen, `defer` | `lineadetiempo.html` | CSP `script-src 'self'` solo en esa página; sin red ni almacenamiento. |
| Frameworks, SDKs, modelos de IA, datasets | — | **Ninguno** | — | — | La CSP impide agregar JS externo sin cambiarla a propósito. |

Cuando se agregue cualquiera de estos: `package-lock.json` o `requirements.txt` con hashes, `npm ci` en CI, `npm audit --audit-level=high`, SRI en todo `<script>` externo y una fila nueva en esta tabla.

---

## 6. Runbook de incidentes y salida a producción

**Incidentes (CTL-10)**

1. **Credencial expuesta** (clave del mapa, mail, host, base de datos): revocar y rotar primero; después limpiar el historial de Git.
2. **Contenido indebido publicado**: revertir el commit, redeploy, avisar a quien corresponda.
3. **Mapa de Google con permisos de más**: pasar a "solo lectura" y revisar editores.
4. **Si hubiera LLM**: apagar la función con una bandera (el sitio sigue funcionando sin ella), revocar la clave del proveedor, limpiar el índice, notificar.

Simulacro sugerido cada trimestre: revocar una credencial y apagar una función en menos de 15 minutos.

**Checklist de salida a producción (P0)**

- [x] CTL-00: sin secretos en el repo ni en el front; verificación automática en CI
- [x] CTL-09: CSP activa, nada ejecutable salvo el script propio, sin `innerHTML`
- [ ] Publicar con HTTPS; si el host lee `_headers`, crearlo con la sección 3
- [ ] CTL-01/05/06/08: **solo si se agrega un LLM** — pasar `python3 proyecto/firewall.py --rondas 2000` y escribir las pruebas adversariales propias (texto oculto en páginas, PDFs, imágenes) con criterio de aceptación "0 acciones sensibles sin confirmación"

---

## 7. A resolver fuera del código

1. Publicar con **HTTPS** (GitHub Pages lo da; activar "Enforce HTTPS").
2. En Google My Maps, dejar el mapa **solo lectura** (editores únicamente del equipo) y revisar quién tiene acceso.
3. Activar la verificación en dos pasos en las cuentas de GitHub, del host y del mail `soporte.materiasur@gmail.com`.
4. Activar en GitHub las alertas de Dependabot y el escaneo de secretos del repositorio.
5. Cuando se sume backend para la carga trimestral: aplicar los puntos marcados 🔜 *antes* del primer deploy. La configuración Java de base de datos va **fuera del zip y del repo**, con credenciales en variables de entorno.
