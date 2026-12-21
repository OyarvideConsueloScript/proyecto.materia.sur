# Arquitectura del sistema — Materia Sur

Describe cómo está construido el sitio. Los requisitos están en `seguridad.md` y las pruebas en `testing.md`. Los campos entre corchetes están por completar.

## 1. Propósito y alcance

- **Problema que resuelve:** reunir en un archivo web consultable el diseño y la industria de América Latina: productos, empresas, diseñadores/as, acontecimientos de política pública y línea del tiempo, organizados por país.
- **Quién lo usa:** público general, estudiantes e investigadoras/es de diseño industrial e historia del diseño; lo mantiene el equipo del proyecto (FADU).
- **Fuera de alcance (hoy):** cuentas de usuario, carga de contenido desde el navegador, pagos, base de datos, LLM. La carga trimestral de datos del web lab y el asistente Nova son piezas futuras (ver sección 4).

## 2. Componentes principales

Materia Sur es un **sitio estático**: HTML + CSS escritos a mano, sin servidor propio ni paso de compilación.

| Componente | Responsabilidad | Se comunica con |
|---|---|---|
| Páginas HTML (`index`, `fichas-paises`, `fichas-productos`, `fichas-empresas`, `fichas-disenadores`, `fichas-acontecimientos`, `fichas-politicaspublicas`, `galeria-productos`, `galeria-empresas`, `lineadetiempo`, `mapainteractivo`, `404`) | Contenido y estructura de cada sección; cada ficha es una URL con ancla (`#brasil`, `#cic`) | `stylesheet.css`, `img/`, entre sí por enlaces relativos |
| `stylesheet.css` | Único estilo del sitio: paleta y tipografía (design system), responsive de escritorio, tablet y celular, animaciones de las tiras y del menú en CSS puro | Todas las páginas |
| `animaciones.js` | Único script: cierra la década de la línea de tiempo al salir de la pantalla. Sin red ni almacenamiento | Solo `lineadetiempo.html` |
| `img/` | Almacenamiento de archivos: banderas, mapas por país, fotos de productos, empresas y diseñadores, marca | Páginas HTML |
| Google My Maps (iframe) | Mapa interactivo de Latinoamérica | `mapainteractivo.html` |
| Google Fonts | Tipografías (Archivo, Source Serif 4, IBM Plex Mono) | `stylesheet.css` |
| `proyecto/firewall.py` | Auditoría del sitio, pruebas de controles, testing y corrida adversarial; también contiene el firewall de referencia para un futuro LLM | CI, línea de comandos |
| Base de datos, backend, modelo LLM / base vectorial | **No existen hoy** | — |

Estructura del repositorio:

```
/ (raíz)       páginas HTML, stylesheet.css, animaciones.js, favicons, 404, README, LICENSE
img/           banderas/, paises/, galeria/, empresas/, disenadores/, mapa/, marca/, portada.jpg
proyecto/      seguridad.md, testing.md, arquitectura.md, firewall.py
.github/       workflows/verificar.yml (CI)
.well-known/   security.txt
```

## 3. Flujo de datos e integraciones

El contenido vive en el HTML y las imágenes en `img/`, versionados en Git. El navegador pide páginas estáticas a GitHub Pages y solo sale a dos servicios de terceros: Google Fonts (CSS y fuentes) y Google My Maps (iframe). No se envían datos del usuario a ningún lado; el único formulario es el buscador (GET) y no escribe nada.

### Límites de confianza

```mermaid
flowchart LR
  U[Visitante / navegador] -->|GET, no confiable| H[Host estático: GitHub Pages]
  H --> P[HTML + CSS + img]
  U --> G[Google Fonts]
  U --> M[Google My Maps]
  E[Equipo] -->|commit y pull request| R[(Repositorio Git)]
  R --> CI[CI: firewall.py]
  CI --> H
```

| Integración | Qué se envía | Qué se recibe | Datos sensibles |
|---|---|---|---|
| Google Fonts | Pedido de las familias y pesos (el navegador envía su IP y user agent) | CSS y archivos de fuente | Ninguno propio; alternativa: alojar las fuentes en `/fonts` |
| Google My Maps | Pedido del embed por `mid` público | Mapa interactivo | Ninguno; el mapa debe estar en solo lectura |
| GitHub Pages / Actions | Commits del equipo | Sitio publicado; resultado del CI | Ninguno; sin secretos en el repo |

### Pipeline LLM (si aplica)

**No aplica hoy.** Si se suma un asistente, una búsqueda semántica o Nova, este es el mapa de 8 etapas: dónde pega cada ataque y qué requisitos lo cubren (`seguridad.md`, sección 4; implementación de referencia en `proyecto/firewall.py`).

| Etapa | Ataque | Dónde pega en la app | Requisitos |
|---|---|---|---|
| Previa | Supply chain | Modelo, dependencias, plugins, datasets | SEC-03, SEC-04, LLM-14 |
| 1. Tokenization | Entrada cruda | Texto del usuario | LLM-01 |
| 2. Image prep | Entrada cruda | Archivos e imágenes | SEC-24 a 26 |
| 3. Embeddings | Data poisoning | Base vectorial / RAG | LLM-03 a 06 |
| 4. Text and image merge | Entrada cruda | Entradas multimodales | LLM-02 |
| 5. Context assembly | Prompt injection, exposición de contexto | Prompt, system prompt, historial | LLM-07 a 13 |
| 6. Transformer layers | Caja negra | Proveedor o modelo propio | LLM-14, LLM-15 |
| 7. Attention | Exposición de contexto | Datos dentro del contexto | LLM-09, LLM-10 |
| 8. Decoder output | Exposición de contexto, XSS | Respuesta mostrada | SEC-19, LLM-16 a 18 |

## 4. Decisiones arquitectónicas

| Decisión | Motivo | Alternativas consideradas | Consecuencias |
|---|---|---|---|
| Sitio 100 % estático (HTML + CSS) | Cero superficie de ataque, hosting gratuito, fácil de mantener por un equipo de diseño | CMS, framework con compilación | Sin cuentas ni escritura; cada cambio de contenido es un commit |
| Sin JavaScript salvo `animaciones.js` | CSP con `script-src 'none'` en casi todas las páginas | Librerías de interfaz | Menús, tiras y flechas se resuelven con CSS (radios y selectores hermanos) |
| Tiras con movimiento y flechas en CSS puro | Mismo comportamiento en home y fichas de país sin JS | Carrusel con JS | Las posiciones están fijas en el CSS; cada fila se completa con copias hasta 8 tarjetas |
| Mapa con Google My Maps (iframe) | Carga y edición del mapa sin desarrollar un mapa propio | Mapa propio con SVG o Leaflet | Dependencia de Google; el marco necesita `frame-src` y no admite `sandbox` |
| Páginas separadas por tipo de ficha (`fichas-*`, `galeria-*`) | Una URL por colección, con ancla por ficha | Una página por ficha | Archivos grandes (`fichas-paises.html` reúne los 21 países) |
| Imágenes en Git, nombres que se renombran al cambiar | Caché inmutable en `img/` | CDN o gestor de archivos | El repo crece con cada foto; revisar derechos antes de publicar |
| Seguridad y pruebas en un solo script (`firewall.py`) | Un comando para sitio, controles y corrida adversarial, solo biblioteca estándar de Python | Varias herramientas con dependencias | Corre igual en local y en el CI |
| Carga trimestral de datos (web lab) con backend futuro | Los datos cambian por trimestre | Seguir editando HTML a mano | Al sumarlo se activan los requisitos 🔜 de `seguridad.md` antes del primer despliegue |

## 5. Configuración y ejecución

- **Requisitos:** un navegador moderno para ver el sitio; Python 3.12 para `firewall.py` (sin paquetes extra). No hay runtime ni base de datos.
- **Variables de entorno** (solo nombres, sin valores):

| Variable | Para qué sirve | Dónde se usa |
|---|---|---|
| — (ninguna hoy) | El sitio no usa secretos | — |
| `MS_DB_*` (futuras) | Credenciales de la base del web lab | Solo en el servidor, nunca en el repo ni en el zip |

- **Instalar:** nada (`git clone` del repositorio).
- **Ejecutar:** abrir `index.html` en el navegador, o `python3 -m http.server` en la raíz y entrar a `http://localhost:8000`.
- **Probar:** `python3 proyecto/firewall.py` (todo) o `--solo sitio` para auditar solo las páginas.

## 6. Despliegue y operación

- **Entornos:** local y producción (GitHub Pages). No hay staging; el visor interno de páginas vive fuera del repo.
- **Cómo se despliega:** push a `main`; el CI corre `firewall.py` y GitHub Pages publica el sitio.
- **Cómo se revierte (SEC-30):** `git revert` del commit problemático y push; el sitio vuelve a la versión anterior al republicar.
- **Backups: frecuencia y ubicación (SEC-29):** el historial de Git es el backup del contenido; además se guarda un zip por versión (`Materia Sur - Codigo DD.MM.zip`). Frecuencia: en cada entrega.
- **Métricas y alertas revisadas (SEC-28, LLM-19):** alertas de GitHub (Dependabot, escaneo de secretos) y del host; sin métricas propias. `[definir quién las revisa]`
- **Contacto y runbook de incidentes (SEC-31):** `soporte.materiasur@gmail.com` (también en `.well-known/security.txt`); runbook en `seguridad.md`, sección 6.
