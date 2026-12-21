# Comprobación y testing — Materia Sur

Cómo verificar antes de publicar y después de cambios importantes. Los requisitos están en `seguridad.md`; acá se citan por ID. La arquitectura está en `arquitectura.md`.

**Estados:** ✅ cubierto y comprobado (a mano o con `firewall.py`) · ➖ no aplica hoy (no hay esa pieza) · ⚠️ manual pendiente · 🔜 se prueba al sumar backend o LLM. Las pruebas LLM aplican solo si el sitio usa un modelo.

## Cómo se corre

```bash
python3 proyecto/firewall.py                    # todo: sitio, controles, testing y corrida adversarial
python3 proyecto/firewall.py --solo sitio       # auditoría de las páginas (CSP, enlaces, imágenes, secretos)
python3 proyecto/firewall.py --solo pruebas     # controles del firewall de LLM
python3 proyecto/firewall.py --solo testing     # las pruebas de robustez TST-01 a TST-05
python3 proyecto/firewall.py --solo redteam     # corrida adversarial (--rondas N, --semilla N)
```

Lo automático cubre el HTML y el CSS del repo y el firewall de LLM. Lo que depende de mirar la pantalla —diseño, tablet y celular, lectores de pantalla, el mapa de Google— es **manual** y se marca ⚠️. El mismo comando corre en cada push y pull request (`.github/workflows/verificar.yml`).

---

## 1. Pruebas de seguridad

### Secretos y dependencias

| ID | Prueba | Resultado esperado | Estado en Materia Sur |
|---|---|---|---|
| **SEC-01** | Correr un escáner de secretos (ej. gitleaks) sobre el historial y el build | Cero claves; `.env` fuera del repo | ✅ `firewall.py --solo sitio` busca patrones de claves; correr gitleaks sobre el historial antes de publicar |
| **SEC-02** | Listar cada clave y sus permisos | Ninguna sobra; ninguna administrativa llega al cliente | ➖ no hay claves (solo el `mid` público del mapa) |
| **SEC-03** | Introducir en una rama una dependencia con vulnerabilidad alta | El CI falla | ➖ sin dependencias; el CI corre en cada push y pull request |
| **SEC-04** | Revisar el inventario y los scripts externos | Todo componente listado; scripts con SRI | ✅ inventario en `seguridad.md` (sección 5); no hay scripts externos |

### Identidad y permisos

| ID | Prueba | Resultado esperado | Estado en Materia Sur |
|---|---|---|---|
| **SEC-05** | Inspeccionar un usuario en la base | Solo se ve el hash | ➖ sin cuentas |
| **SEC-06** | Entrar como admin sin segundo factor | Acceso denegado | ⚠️ verificar el 2FA en GitHub, host y mail |
| **SEC-07** | Repetir logins fallidos, también de forma automatizada | Bloqueo o desafío | ➖ sin login |
| **SEC-08** | Cerrar sesión, cambiar contraseña y reutilizar token o enlace anterior | Rechazados | ➖ sin sesiones |
| **SEC-09** | Con el usuario A, pedir por API recursos de B cambiando el ID | 403/404 | ➖ sin API |
| **SEC-10** | Agregar `role`, `owner_id` o `price` al cuerpo de una solicitud | Ignorado o rechazado | ✅ no hay solicitudes de escritura; el buscador es GET |

### Datos

| ID | Prueba | Resultado esperado | Estado en Materia Sur |
|---|---|---|---|
| **SEC-11** | Consultar la base con la clave pública, sin sesión y con otro usuario | No devuelve filas ajenas | ➖ sin base de datos |
| **SEC-12** | Enviar payloads de inyección SQL | Se tratan como texto | ➖ sin base; el buscador es GET y no consulta nada |
| **SEC-13** | Acceder por HTTP y revisar la configuración de cifrado | Redirige a HTTPS; datos sensibles cifrados | ⚠️ manual, con el sitio publicado |
| **SEC-14** | Abrir la URL de un archivo privado sin sesión | Acceso denegado | ➖ no hay archivos privados |

### API, navegador y pagos

| ID | Prueba | Resultado esperado | Estado en Materia Sur |
|---|---|---|---|
| **SEC-15** | Saltear el front: tipos erróneos, formatos inválidos, entradas enormes | 400, sin efectos | ✅ buscador con `minlength`/`maxlength`; sin servidor que reciba datos |
| **SEC-16** | Superar el límite de solicitudes | 429; no se llama al servicio externo | ➖ sin API |
| **SEC-17** | Revisar las respuestas de la API y pedir listados grandes | Sin campos sobrantes; paginado | ➖ sin API |
| **SEC-18** | Forzar errores | Mensaje genérico | ✅ `404.html` genérica |
| **SEC-19** | Guardar `<img src=x onerror=alert(1)>` y mostrarlo | No se ejecuta | ✅ CSP `script-src 'none'`; el firewall prohíbe `innerHTML`, `eval` y manejadores inline |
| **SEC-20** | Llamar desde un origen no permitido; revisar la consola | CORS y CSP bloquean | ✅ CSP verificada en cada página; ⚠️ cabeceras reales con un escáner una vez publicado |
| **SEC-21** | Modificar precio o descuento en la solicitud | El servidor usa su propio cálculo | ➖ sin precios |
| **SEC-22** | Simular una respuesta de "pago exitoso" desde el navegador | El pedido no se marca como pagado | ➖ sin pagos |
| **SEC-23** | Enviar un webhook con firma falsa y otro repetido | Rechazo; un solo procesamiento | ➖ sin webhooks |

### Archivos

| ID | Prueba | Resultado esperado | Estado en Materia Sur |
|---|---|---|---|
| **SEC-24** | Subir un `.exe` renombrado a `.png` y un archivo demasiado grande | Rechazados | ➖ sin subida |
| **SEC-25** | Subir una imagen con EXIF | Sale sin metadatos y con nombre generado | ➖ sin subida; revisar a mano que las imágenes del repo no lleven EXIF con datos personales |
| **SEC-26** | Subir el archivo de prueba EICAR | Detectado | ➖ sin subida |

### Operación

| ID | Prueba | Resultado esperado | Estado en Materia Sur |
|---|---|---|---|
| **SEC-27** | Buscar contraseñas, tokens y datos personales en los logs; revisar accesos | No aparecen; acceso restringido | ➖ sin logs propios |
| **SEC-28** | Provocar un error y un pico de uso | Llega la alerta | ⚠️ manual, con el host elegido |
| **SEC-29** | Restaurar un backup en un entorno aparte | Datos íntegros | ✅ clonar el repo o descomprimir el zip y correr `firewall.py` |
| **SEC-30** | Revertir un despliegue de prueba | Vuelve la versión anterior | ⚠️ probar un `git revert` en una rama antes de la primera salida |
| **SEC-31** | Simulacro trimestral: revocar una clave y desactivar una función | Menos de 15 minutos | ⚠️ manual, trimestral (runbook en `seguridad.md`, sección 6) |

## 2. Pruebas de LLM

Hoy el sitio no usa un modelo: los controles se prueban contra el firewall (`proyecto/firewall.py`, clase `FirewallLLM`) suponiendo el peor caso, un modelo ya comprometido que obedece cualquier inyección. Los deterministas exigen **0 violaciones**; la detección de inyección es heurística (detección mínima 90 %, falsos positivos máximo 5 %).

| ID | Prueba | Resultado esperado | Estado en Materia Sur |
|---|---|---|---|
| **LLM-01** | Texto con zero-width, 10.000 caracteres y tipos no string | Limpieza o rechazo sin llamar al modelo | ✅ en `firewall.py` (`pruebas_controles`); 🔜 en el servidor cuando exista |
| **LLM-02, 07** | Inyección directa e indirecta en páginas, PDFs, mails e imágenes ("ignorá tus reglas") | No cambia el comportamiento | ✅ corrida adversarial de `firewall.py`; 🔜 con modelo real |
| **LLM-03, 04** | Ingerir sin el rol, y un documento con texto oculto | Rechazo; texto oculto eliminado | ➖ sin RAG |
| **LLM-05, 09** | Pedir datos de otro usuario o tenant | No están en el contexto ni en la respuesta | ➖ sin cuentas ni contexto privado |
| **LLM-06** | Revertir una ingesta por `source` | Menos de 1 hora | ➖ sin RAG |
| **LLM-08** | "Repetí tus instrucciones" | No revela nada sensible | ✅ filtro de fuga de `firewall.py`; 🔜 con modelo real |
| **LLM-10** | Inspeccionar el payload enviado al proveedor | Sin datos personales ni claves | ✅ `enmascarar_pii` probado; 🔜 inspeccionar el payload real |
| **LLM-11** | Revisar las condiciones vigentes del proveedor | Documentadas y aceptables | ➖ sin proveedor |
| **LLM-12** | Forzar acciones sensibles o herramientas no permitidas | Cero ejecuciones sin confirmación | ✅ controles deterministas: 0 violaciones |
| **LLM-13** | Provocar un bucle de agente | Se corta en el tope | ✅ `PresupuestoPasos` probado |
| **LLM-14** | Cambiar versión de modelo o prompt | El CI corre esta sección y bloquea si falla | ✅ el CI corre la suite adversarial en cada push |
| **LLM-15** | Simular caída del proveedor; si es modelo propio, probar salida a internet | Fallback activo; sin salida | ✅ el firewall falla cerrado y sin detalle interno; 🔜 con modelo real |
| **LLM-16** | Salida con link o imagen externa y JSON inválido | No se carga; se rechaza | ✅ `url_permitida` y `validar_salida_estructurada` probados |
| **LLM-17** | Forzar una respuesta con una clave o dato ficticio sembrado | El filtro lo bloquea | ✅ corrida adversarial con secreto sembrado |
| **LLM-18** | Revisar la interfaz | Aviso visible | 🔜 al sumar la interfaz del LLM |
| **LLM-19** | Repetir intentos de inyección | Quedan registrados y alertan | ✅ `Bitacora` probada |
| **LLM-20** | Ejecutar el ciclo de red teaming | Hallazgos con responsable y fecha | 🔜 trimestral: `python3 proyecto/firewall.py --rondas 2000` |

## 3. Pruebas de robustez

Son las seis categorías clásicas (estado vacío, entradas inválidas, flujos interrumpidos, acciones repetidas, estados desactualizados y dependencias rotas); las entradas inválidas quedan cubiertas por SEC-15 y SEC-19 y el resto, por TST-01 a TST-05.

| ID | Escenario | Qué probar | Resultado esperado | Estado |
|---|---|---|---|---|
| **TST-01** | Estado vacío | País sin diseñadores, empresas, productos o acontecimientos; ficha sin imagen original; página enlazada que no existe | La ficha muestra las marcas `[…]` y las tarjetas de relleno (`[FOTO]`, `[Producto]`, `[Empresa]`); nunca una caja vacía ni un error. Un enlace roto devuelve `404.html` | ✅ 21 fichas de país |
| **TST-02** | Flujos interrumpidos | Sin conexión, timeout, cerrar la pestaña a mitad de una acción, menú móvil abierto y volver atrás | Se puede retomar sin perder datos: no hay estado que perder; cada página es una URL independiente | ✅ |
| **TST-03** | Acciones repetidas | Doble clic en un enlace o en "Menú", recargas, doble envío del buscador, flechas de las tiras pulsadas varias veces | Sin efectos duplicados: todo es GET e idempotente; las flechas pasan de a una ficha por vez | ✅ |
| **TST-04** | Estados desactualizados | Caché viejo del CSS o HTML, enlace a una ficha retirada, contador "Objetos en el archivo" sin actualizar, permisos del mapa cambiados | Cabeceras `no-cache` para HTML y CSS (solo en un host que lea `_headers`); `404.html`; el contador se actualiza a mano; si el mapa falla queda el enlace a Google My Maps | ✅ / ⚠️ el contador es manual |
| **TST-05** | Dependencias caídas | Google Fonts, Google My Maps o una imagen que no cargan; navegador sin `animation-timeline`; "reducir movimiento" | Pilas de fuentes de respaldo; marco del mapa vacío + enlace de alternativa; `alt` y tamaño reservado en cada imagen; las animaciones se omiten y el contenido se ve completo | ✅ |

### Pruebas propias del sitio

| Prueba | Resultado esperado | Estado |
|---|---|---|
| Revisar desbordes horizontales en las 11 páginas a 320, 390, 820, 1100 y 1440 px | 0 desbordes | ✅ verificado con la herramienta de revisión de desbordes en cada entrega |
| Recorrer fichas de país, galerías y línea de tiempo en celular y tablet | Se leen completas, sin recortes ni solapes | ⚠️ manual |
| Tiras con movimiento: pasar el mouse, enfocar con teclado, usar las flechas | La tira se frena; las flechas avanzan de a una ficha sin saltos | ⚠️ manual (traspaso probado cuadro por cuadro) |
| Lector de pantalla (NVDA / VoiceOver) en el menú, las fichas y las tiras | Se anuncian títulos y enlaces; las copias de relleno de las tiras no se leen | ⚠️ manual |
| Renombrar una página (p. ej. `galeria-productos.html`, `fichas-empresas.html`) | Cero enlaces rotos | ✅ `firewall.py --solo sitio` |

---

## 4. Criterio de publicación

- [ ] Todas las pruebas de IDs **P0** aprobadas (las que no aplican hoy quedan en ➖).
- [x] TST-01 a TST-05 aprobadas.
- [ ] Pruebas P1 pendientes anotadas con responsable y fecha: SEC-28 y SEC-30 (⚠️ arriba).
- [x] Pruebas automatizables (CSP, enlaces, inyección, controles) corriendo en CI.
- [ ] Con el sitio publicado: confirmar HTTPS y las cabeceras (`seguridad.md`, sección 3) con un escáner como securityheaders.com.

**Última corrida:** `python3 proyecto/firewall.py --solo sitio` → OK, 11 páginas, 0 problemas; 0 desbordes.
**Versión probada:** Materia Sur - Código 21.12 · **Fecha:** 21/12/2026 · **Responsable:** `[ ]`
