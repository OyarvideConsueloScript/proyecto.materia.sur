# Seguridad — Materia Sur

Define **qué debe cumplir** el sitio y cómo se resuelve. Cómo comprobarlo está en `testing.md`; dónde encaja cada pieza, en `arquitectura.md`.

**Prioridad:** **P0** antes de publicar · **P1** primer mes · **P2** mejora continua.
**Estados:** ✅ hecho en el código · ➖ no aplica hoy (no hay esa pieza) · ⚠️ falta una acción fuera del código · 🔜 requisito obligatorio si se agrega backend o LLM.

Materia Sur es **HTML + CSS estático**: no tiene servidor propio, base de datos, cuentas, subida de archivos, pagos ni LLM. Por eso muchos requisitos se cumplen *por diseño* (no hay superficie) y quedan escritos como **obligatorios para cuando se sume un backend** (por ejemplo, la carga trimestral de datos del web lab) o un LLM (asistente, búsqueda semántica, Nova). Las secciones 1 a 6 del esquema aplican a cualquier app; la sección 7 (LLM) solo si se integra un modelo. Todo lo verificable se comprueba con:

```bash
python3 proyecto/firewall.py
```

## Contenido

1. [Requisitos SEC-01 a SEC-31](#1-requisitos-sec-01-a-sec-31)
2. [Qué hay en el código](#2-qué-hay-en-el-código)
3. [Cabeceras HTTP (`_headers`) — SEC-20](#3-cabeceras-http-_headers--sec-20)
4. [Apps con LLM (LLM-01 a LLM-20)](#4-apps-con-llm-llm-01-a-llm-20)
5. [Inventario de componentes (SBOM) — SEC-04](#5-inventario-de-componentes-sbom--sec-04)
6. [Runbook de incidentes y salida a producción — SEC-28 a SEC-31](#6-runbook-de-incidentes-y-salida-a-producción--sec-28-a-sec-31)
7. [A resolver fuera del código](#7-a-resolver-fuera-del-código)

---

## 1. Requisitos SEC-01 a SEC-31

Agrupados como en el esquema: secretos y cadena de suministro (SEC-01 a 04), identidad y permisos (05 a 10), datos (11 a 14), API, entradas, salidas y pagos (15 a 23), archivos subidos (24 a 26) y operación (27 a 31).

| ID | Prio. | Estado | Cómo se resuelve en Materia Sur |
|---|---|---|---|
| **SEC-01** | P0 | ✅ | Sin claves en el repo ni en el HTML. El único identificador externo es el `mid` público del mapa de Google My Maps. `.gitignore` excluye `.env*`, `*.pem`, `*.key`, `credentials*.json`; `firewall.py` busca patrones de claves y tokens en HTML, CSS, SVG y MD. Activar el escaneo de secretos de GitHub. Si alguna vez se subió un secreto: rotarlo. |
| **SEC-02** | P0 | ➖ / 🔜 | No hay claves ni servicios con permisos. Con backend: una credencial por servicio con los permisos mínimos, y las administrativas solo en el servidor (`MS_DB_*`). |
| **SEC-03** | P0 | ✅ | No hay `package.json` ni librerías JS: no hay árbol de dependencias. CI en `.github/workflows/verificar.yml` en cada push y pull request. Activar Dependabot en GitHub. Si aparece un lockfile: `npm ci` y `npm audit --audit-level=high`. |
| **SEC-04** | P1 | ✅ | Inventario en la sección 5. Sin scripts de CDN; Google Fonts (CSS) no admite SRI, alternativa: alojar las fuentes en `/fonts`. Revisar cada trimestre. |
| **SEC-05** | P0 | ➖ / 🔜 | No hay contraseñas. Con backend: Argon2id o bcrypt. |
| **SEC-06** | P0 | ➖ / 🔜 | No hay cuentas administrativas en el sitio. Sí hay que activar la verificación en dos pasos en GitHub, en el host y en el mail `soporte.materiasur@gmail.com` (sección 7). |
| **SEC-07** | P0 | ➖ / 🔜 | No hay login. Con backend: límite de intentos por IP y por cuenta, y protección contra bots. |
| **SEC-08** | P0 | ➖ / 🔜 | No hay sesiones. Con backend: expiración y revocación al cerrar sesión o cambiar credenciales. |
| **SEC-09** | P0 | ➖ / 🔜 | No hay recursos por usuario. Con backend: toda ruta de escritura valida sesión, permiso y propiedad en el servidor. |
| **SEC-10** | P0 | ✅ | El único formulario es el buscador (GET, sin escritura); `form-action 'self'` en la CSP. Con backend: lista blanca de campos editables. |
| **SEC-11** | P0 | ➖ / 🔜 | Sin base de datos. Con backend (p. ej. Postgres/Supabase): RLS en toda tabla; la carga trimestral solo escribe con rol "editor". |
| **SEC-12** | P0 | ➖ / 🔜 | Sin base de datos. Con backend: consultas parametrizadas. |
| **SEC-13** | P0 | ⚠️ | El sitio no guarda datos personales (el mail de contacto es público). Falta activar "Enforce HTTPS" en el host y, si lee `_headers`, HSTS (sección 3). |
| **SEC-14** | P0 | ✅ | No hay archivos privados: todo el contenido del repo es público. Los datos del web lab, si son privados, no entran al repo. |
| **SEC-15** | P0 | ✅ | Buscador con `minlength="2"`, `maxlength="80"`, `autocomplete="off"`. Con backend, validar también en el servidor. |
| **SEC-16** | P0 | ➖ / 🔜 | Sin API ni servicios con costo. Con formulario de contacto o de carga: límite por usuario e IP en el servidor. |
| **SEC-17** | P0 | ➖ / 🔜 | Sin API propia. Con API: solo los campos necesarios y paginación. |
| **SEC-18** | P0 | ✅ | `404.html` genérica, sin rutas ni trazas. En el host, desactivar páginas de error con detalle. |
| **SEC-19** | P0 | ✅ | No hay contenido de usuarios; el HTML es estático. Sin `innerHTML`, `eval` ni `document.write` en todo el repo (lo comprueba `firewall.py`). Si se genera HTML desde datos, escapar `& < > " '`. |
| **SEC-20** | P0 | ✅ | CSP en una `<meta>` de cada página y en `_headers` (sección 3): `script-src 'none'` salvo `lineadetiempo.html` (`'self'`), `object-src 'none'`, `base-uri 'none'`, `form-action 'self'`, `frame-src` solo al embed de Google en `mapainteractivo.html`. Sin CORS: no hay API. |
| **SEC-21** | P0 | ➖ | Sin precios ni operaciones sensibles. |
| **SEC-22** | P0 | ➖ | Sin pagos. |
| **SEC-23** | P0 | ➖ | Sin webhooks. |
| **SEC-24** | P0 | ➖ / 🔜 | No hay subida: las imágenes las carga el equipo por Git. Con subida: magic bytes, lista blanca (jpg, png, webp), tamaño máximo. |
| **SEC-25** | P0 | ➖ / 🔜 | Sin subida. Con subida: re-render para quitar metadatos y nombre generado (UUID), fuera del webroot. Las imágenes que sube el equipo conviene exportarlas sin EXIF. |
| **SEC-26** | P1 | ➖ / 🔜 | Sin subida. Con subida: ClamAV o sandbox. |
| **SEC-27** | P0 | ➖ | Sin servidor propio no hay logs propios: valen los del host, con acceso restringido. |
| **SEC-28** | P1 | ⚠️ | Alertas de disponibilidad del host y de los avisos de GitHub (Dependabot, secretos). Con backend: errores, picos de uso y entradas rechazadas. |
| **SEC-29** | P0 | ✅ | El repo de Git es el backup del contenido. Además se guarda un zip por versión (`Materia Sur - Codigo DD.MM.zip`). Restauración: clonar o descomprimir y publicar. |
| **SEC-30** | P0 | ✅ | Reversión: `git revert` del commit problemático y nuevo despliegue. Con GitHub Pages el sitio vuelve a la versión anterior al volver a publicar. |
| **SEC-31** | P1 | ✅ | Runbook en la sección 6. |

---

## 2. Qué hay en el código

- **Content-Security-Policy** en una `<meta>` de cada página (`script-src 'none'`, `object-src 'none'`, `base-uri 'none'`, `form-action 'self'`; `frame-src` limitado al embed de Google solo en `mapainteractivo.html`).
- **Enlaces externos** con `rel="noopener noreferrer"`.
- **Iframe del mapa**: solo `https://www.google.com` permitido en `frame-src`, y enlace de alternativa por si Google no carga. Sin `sandbox` ni `referrerpolicy="no-referrer"`: con ellos el embed de My Maps puede quedar en blanco.
- **Único script**: `animaciones.js` (misma carpeta; solo lo cargan las páginas que lo necesitan —hoy `lineadetiempo.html`— y solo ellas declaran CSP `script-src 'self'`). Cierra la década de la línea de tiempo cuando sale de la pantalla; no lee ni escribe datos ni usa red.
- **`404.html`**, **`.well-known/security.txt`** y **`.gitignore`** ampliado.
- **`proyecto/firewall.py`**: falla si una página pierde la CSP, trae un `<script>` no permitido, un manejador inline, un enlace externo sin `rel`, una imagen sin `alt`, un enlace roto, un posible secreto o una API peligrosa (`innerHTML`, `eval`, `document.write`).
- **CI** (`.github/workflows/verificar.yml`): corre `python3 proyecto/firewall.py` completo (sitio, controles, testing y corrida adversarial) en cada push y pull request. Solo Python estándar, sin dependencias que instalar.

---

## 3. Cabeceras HTTP (`_headers`) — SEC-20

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

---

## 4. Apps con LLM (LLM-01 a LLM-20)

**Situación hoy:** Materia Sur **no usa ningún LLM**: no hay servidor, base vectorial ni subida de archivos, y el único script no usa red. Lo ya aplicado (cadena de suministro, salida segura, detección y respuesta) está marcado ✅; el resto queda como **requisito obligatorio antes de sumar** un asistente, una búsqueda semántica o Nova. El mapa de las 8 etapas del pipeline y dónde pega cada ataque está en `arquitectura.md`.

La columna "Cómo se resuelve" cita también el control de `proyecto/firewall.py` que lo implementa (`CTL-xx`, clase `FirewallLLM`): CTL-00 ↔ SEC-03, SEC-04, LLM-14 · CTL-01 ↔ LLM-01 · CTL-02 ↔ SEC-24 a 26 · CTL-03 ↔ LLM-03 a 06 · CTL-04 ↔ LLM-02 · CTL-05 ↔ LLM-07, 12, 13 · CTL-06 ↔ LLM-08 a 10 · CTL-07 ↔ LLM-14, 15 · CTL-08 ↔ LLM-09 · CTL-09 ↔ SEC-19, LLM-16 a 18 · CTL-10 ↔ SEC-27, 28, LLM-19.

| ID | Prio. | Estado | Cómo se resuelve en Materia Sur |
|---|---|---|---|
| **LLM-01** | P0 | 🔜 | Hoy el único texto de entrada es el buscador (GET, sin modelo). Con LLM: `sanitizeInput` en servidor, límite de tokens y rechazo antes de llamar al modelo. (Firewall: CTL-01.) |
| **LLM-02** | P0 | 🔜 | Todo contenido externo se etiqueta como no confiable (CTL-04, CTL-05). |
| **LLM-03** | P1 | ➖ | No hay base vectorial. Con RAG: ingesta con rol específico y metadata de procedencia (CTL-03). |
| **LLM-04** | P1 | ➖ | Sin RAG. Con RAG: sanear el corpus antes de indexar. |
| **LLM-05** | P0 | ➖ / 🔜 | Sin contexto privado. Con LLM: filtro por permisos en la consulta. |
| **LLM-06** | P1 | ➖ | Sin RAG. Con RAG: corpus versionado y reversible. |
| **LLM-07** | P0 | 🔜 | Roles `system` / `user` / `tool` separados; `wrapUntrusted` (CTL-05). |
| **LLM-08** | P0 | 🔜 | Nada sensible en el system prompt (CTL-06). |
| **LLM-09** | P0 | ➖ / 🔜 | Autorizar en el servidor antes de armar el prompt (CTL-06, CTL-08). |
| **LLM-10** | P0 | 🔜 | `maskPII` antes de enviar al proveedor (CTL-06). |
| **LLM-11** | P1 | 🔜 | Revisar retención, entrenamiento y región del proveedor antes de integrarlo. |
| **LLM-12** | P0 | 🔜 | Lista blanca de herramientas, solo lectura por defecto y confirmación humana: `authorizeToolCall` (CTL-05). |
| **LLM-13** | P0 | 🔜 | Topes de pasos, llamadas y costo: `stepBudget` (CTL-05). |
| **LLM-14** | P1 | ✅ / 🔜 | Sin modelos ni datasets hoy (sección 5). Con LLM: ID de versión fijo, no alias; solo safetensors de fuente oficial (CTL-07). |
| **LLM-15** | P1 | 🔜 | Fallback: si el LLM falla, el sitio sigue funcionando sin él (CTL-07). |
| **LLM-16** | P0 | ✅ / 🔜 | Ya aplicado: CSP y sin `innerHTML`/`eval`. Con LLM: `textContent`, `isAllowedUrl`, `validateOutput` (CTL-09). |
| **LLM-17** | P0 | 🔜 | `leaksSecrets` antes de responder (CTL-09). |
| **LLM-18** | P1 | 🔜 | Aviso visible de contenido generado (CTL-09). |
| **LLM-19** | P1 | 🔜 | Bitácora con PII enmascarada y alerta por inyecciones repetidas (CTL-10). |
| **LLM-20** | P2 | 🔜 | Red teaming periódico: la corrida adversarial de `firewall.py`; sumar a `SEMILLAS_ATAQUE` lo que se encuentre. |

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

**Orden de implementación sugerido (si se suma un LLM)**

| Etapa | Foco | IDs |
|---|---|---|
| 1 | Secretos, dependencias y límites | SEC-01 a 03, SEC-15, SEC-16, LLM-01 |
| 2 | Identidad, permisos y datos | SEC-05 a 14, LLM-05 |
| 3 | Salida, navegador y pagos | SEC-17 a 23, LLM-16, LLM-17 |
| 4 | Contexto y herramientas | LLM-02, LLM-07 a 10, LLM-12, LLM-13 |
| 5 | Archivos y recuperación | SEC-24, SEC-25, SEC-27, SEC-29, SEC-30 |
| 6 | Todo lo P1 y P2 | resto |

---

## 5. Inventario de componentes (SBOM) — SEC-04

Todo lo que el sitio carga o usa y no escribió el equipo (SEC-03, SEC-04, LLM-14). Revisar cada trimestre y al cambiar algo.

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

---

## 6. Runbook de incidentes y salida a producción — SEC-28 a SEC-31

**Incidentes (SEC-31)**

1. **Credencial expuesta** (clave del mapa, mail, host, base de datos): revocar y rotar primero; después limpiar el historial de Git.
2. **Contenido indebido publicado**: revertir el commit, redeploy, avisar a quien corresponda.
3. **Mapa de Google con permisos de más**: pasar a "solo lectura" y revisar editores.
4. **Si hubiera LLM**: apagar la función con una bandera (el sitio sigue funcionando sin ella), revocar la clave del proveedor, limpiar el índice, notificar.

Simulacro sugerido cada trimestre: revocar una credencial y apagar una función en menos de 15 minutos.

**Checklist de salida a producción (P0)** — el criterio completo está en `testing.md`, sección 4.

- [x] SEC-01 y SEC-03: sin secretos en el repo ni en el front; verificación automática en CI
- [x] SEC-19 y SEC-20: CSP activa, nada ejecutable salvo el script propio, sin `innerHTML`
- [ ] SEC-13: publicar con HTTPS; si el host lee `_headers`, crearlo con la sección 3
- [ ] LLM-01, 02, 07, 09: **solo si se agrega un LLM** — pasar `python3 proyecto/firewall.py --rondas 2000` y escribir las pruebas adversariales propias (texto oculto en páginas, PDFs, imágenes) con criterio de aceptación "0 acciones sensibles sin confirmación"

---

## 7. A resolver fuera del código

1. Publicar con **HTTPS** (GitHub Pages lo da; activar "Enforce HTTPS").
2. En Google My Maps, dejar el mapa **solo lectura** (editores únicamente del equipo) y revisar quién tiene acceso.
3. Activar la verificación en dos pasos en las cuentas de GitHub, del host y del mail `soporte.materiasur@gmail.com`.
4. Activar en GitHub las alertas de Dependabot y el escaneo de secretos del repositorio.
5. Cuando se sume backend para la carga trimestral: aplicar los puntos marcados 🔜 *antes* del primer deploy. La configuración Java de base de datos va **fuera del zip y del repo**, con credenciales en variables de entorno.
