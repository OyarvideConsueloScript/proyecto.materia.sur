# Pruebas — Materia Sur

Requisitos de testing de `requisitos.testing.app.md`, aplicados al sitio y al firewall de LLM. Seis categorías; para cada una la pregunta que hay que poder contestar que sí.

| # | Categoría | Casos que cubre | La pregunta |
|---|---|---|---|
| 1 | **Empty state** (estado vacío) | Cuenta nueva. Cero datos. Contenido borrado. | ¿Maneja bien la información que falta? |
| 2 | **Invalid input** (entradas inválidas) | Formatos incorrectos. Entradas enormes. Envíos duplicados. | ¿La validación funciona de verdad? |
| 3 | **Interrupted flows** (flujos interrumpidos) | Sin conexión. Tiempos de espera. App cerrada a mitad de una acción. | ¿Se puede recuperar sin perder datos? |
| 4 | **Repeated actions** (acciones repetidas) | Doble toque. Recargas. Reintentos. Pedidos de API duplicados. | ¿Soporta la misma acción dos veces sin efectos no deseados? |
| 5 | **Stale states** (estados desactualizados) | Sesiones vencidas. Caché viejo. Permisos que cambiaron. | ¿Se comporta bien cuando sus datos están viejos? |
| 6 | **Broken dependencies** (dependencias rotas) | API caída. Pago fallido. Base de datos caída. | ¿Falla de forma segura y le dice al usuario qué pasó? |

## Cómo se corre

```bash
python3 proyecto/firewall.py --solo testing     # las 6 categorías automáticas
python3 proyecto/firewall.py                    # todo: sitio, controles, testing y corrida adversarial
```

Lo automático cubre el HTML y CSS del repo y el firewall de LLM (`proyecto/firewall.py`): páginas vacías, buscador con límites, entradas basura contra el firewall, doble envío, permisos que cambian, dependencias que explotan (el firewall tiene que fallar cerrado y sin mostrar detalle interno). Lo que depende de mirar la pantalla —diseño, lectores de pantalla, el mapa de Google— queda **manual** y se marca en las tablas de abajo.

Estados: ✅ cubierto · ➖ no aplica hoy (no hay esa pieza) · ⚠️ manual.

## 1 · Estado vacío — ¿maneja bien la información que falta?

| Caso | Resultado esperado | Estado |
|---|---|---|
| País sin diseñadores, empresas, productos ni acontecimientos cargados | La ficha muestra "[Aún no hay fichas cargadas]", tarjetas y productos de relleno con `[FOTO]` y `[Nombre]`; nunca una caja vacía ni un error | ✅ 21 fichas de país |
| Ficha sin imagen original (recortes provisionales o placeholders) | Fondo cal y `[FOTO]`, el diseño no se rompe | ✅ |
| Página enlazada que todavía no existe (`politicas.html`, `legales.html`) | El host devuelve `404.html` con salida a Inicio y Galería | ✅ |
| Textos entre corchetes `[…]` | Son marcas visibles de "por completar", no datos | ✅ |

## 2 · Entradas inválidas — ¿funciona la validación?

| Caso | Resultado esperado | Estado |
|---|---|---|
| Buscador: 1 carácter, vacío | El navegador bloquea el envío (`minlength="2"`) | ✅ |
| Buscador: texto enorme | Tope de 80 caracteres (`maxlength`) | ✅ |
| Buscador: `<script>alert(1)</script>` | Se envía como texto en la URL; no hay JS ni se refleja en la página; la CSP bloquea scripts | ✅ |
| Parámetros inesperados en la URL (`?p=…`) | Las páginas son estáticas: se ignoran | ✅ |
| Título de ficha con una palabra larguísima | El título se achica solo (`--n`) y corta por sílaba/caracter sin desbordar el panel | ✅ |

## 3 · Flujos interrumpidos — ¿se recupera sin perder datos?

El sitio no guarda estado ni tiene formularios que escriban datos, así que no hay nada que perder.

| Caso | Resultado esperado | Estado |
|---|---|---|
| Sin conexión a mitad de carga | La página ya cargada sigue legible; las imágenes pendientes muestran su `alt` | ✅ |
| Cerrar y volver | Cada página es una URL independiente; no depende de una sesión | ✅ |
| Menú móvil abierto y navegación atrás | El menú es un checkbox sin estado persistente | ✅ |

## 4 · Acciones repetidas — ¿soporta la misma acción dos veces?

| Caso | Resultado esperado | Estado |
|---|---|---|
| Doble clic en un enlace o en "Menú" | El segundo clic solo alterna el estado visual, sin efectos secundarios | ✅ |
| Recargar la ficha o el buscador | Todo es GET e idempotente | ✅ |
| Doble envío del buscador | Dos GET iguales; sin escritura | ✅ |
| Desplazar mucho las tiras en movimiento | Las animaciones son CSS y se pausan al pasar el mouse o enfocar con teclado | ✅ |

## 5 · Estados desactualizados — ¿se comporta bien con datos viejos?

| Caso | Resultado esperado | Estado |
|---|---|---|
| Caché viejo del CSS o del HTML | Las cabeceras de `SEGURIDAD.md` (sección 3) fuerzan revalidar HTML y CSS (`no-cache`); las imágenes son inmutables y se renombran si cambian | ✅ (solo en un host que lea `_headers`; GitHub Pages no) |
| Enlace a una ficha retirada | `404.html` | ✅ |
| Contador "Objetos en el archivo" / "Obras en el archivo" | Se cuenta al generar las fichas; si se suma un objeto hay que actualizarlo a mano (anotado en README) | ⚠️ manual |
| Permisos del mapa de Google cambiados | El iframe falla; queda el enlace "abrilo en Google My Maps" y la nota de permisos de `SEGURIDAD.md` (sección 7) | ✅ |

## 6 · Dependencias rotas — ¿falla de forma segura y avisa?

| Caso | Resultado esperado | Estado |
|---|---|---|
| Google Fonts no responde | Pilas de respaldo (`Georgia`, `system-ui`, `ui-monospace`); el layout aguanta porque los títulos se miden en `vw` | ✅ |
| Google My Maps no responde o lo bloquean | Marco vacío + enlace de alternativa debajo del mapa | ✅ |
| Una imagen no carga | `alt` descriptivo y fondo de color; el tamaño está reservado con `width`/`height` | ✅ |
| Navegador sin `animation-timeline` | La aparición al desplazarse se omite (`@supports`) y el contenido se ve completo | ✅ |
| Usuario con "reducir movimiento" | Tiras, parpadeos y transiciones se desactivan | ✅ |
| Falla de pago o de base de datos | No aplica: no hay pagos ni DB | ➖ |

## Registro de la última corrida

- `python3 proyecto/firewall.py`: sitio (9 páginas, 0 problemas), 32 pruebas de controles, las 6 categorías de testing sin fallos y corrida adversarial con 0 violaciones de los controles deterministas.
- Pendiente de prueba real, con el sitio publicado: confirmar las cabeceras (sección 3 de `SEGURIDAD.md`) con un escáner como securityheaders.com y recorrer las páginas con lectores de pantalla (NVDA / VoiceOver).
