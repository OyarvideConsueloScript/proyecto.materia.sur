# Materia Sur

**Diseño, historia y cultura material en América Latina.**

Materia Sur es un proyecto de investigación de cátedra (FADU) que reúne las industrias que Latinoamérica ya tiene y que casi nunca se ven, y las pone en un mapa histórico, social, cultural y político. Pensamos el diseño desde los productos que usamos a diario y que construyen nuestra forma de ser y habitar la región.

El trabajo es secuencial, entre estudiantes y docentes: primero se relevan, país por país, instituciones y cámaras sectoriales desde 1950; después se documenta cada producto en su propia ficha; por último se ubica cada producto en su contexto (territorio, época, economía, producción y cultura).

Este repositorio contiene la **versión 16.12 del sitio web** (paleta nueva y fichas de países, productos, empresas y diseñadores).

---

## Stack

- **HTML + CSS puros.** Sin frameworks ni build. Único script: `animaciones.js`, archivo central del movimiento que necesita JavaScript (hoy solo lo carga `lineadetiempo.html`, CSP `script-src 'self'`), que cierra cada década al salir de la pantalla.
- Una **sola hoja de estilo** (`stylesheet.css`) que llaman todas las páginas.
- Las tiras en movimiento (galería, décadas, países, políticas públicas, diseñadores, empresas) son animaciones CSS.
- El menú móvil y el buscador se resuelven con `input[type=checkbox]` + `label` y `details/summary`.
- Tipografías desde Google Fonts: Archivo, Source Serif 4 e IBM Plex Mono.
- El mapa interactivo es un embed de Google My Maps dentro de `mapainteractivo.html`.

## Cómo verlo

No hay nada que instalar. Abrí `index.html` en el navegador o levantá un servidor estático:

```bash
python3 -m http.server 8000
# http://localhost:8000
```

## Estructura

```
/
├── index.html                 Home
├── galeria.html               Galería de productos
├── lineadetiempo.html         Línea de tiempo (1930–2020)
├── mapainteractivo.html       Mapa interactivo (embed de Google My Maps)
├── 404.html                   Página de error genérica
├── proyecto/                  Todo lo que no es una página: SEGURIDAD.md (checklist, cabeceras, controles LLM, SBOM, runbook), PRUEBAS.md (las 6 categorías de testing) y firewall.py (auditoría del sitio + firewall de LLM + corrida adversarial, un solo comando)
├── .github/                   CI: corre firewall.py en cada push y PR
├── fichas-paises.html         Las 21 fichas de país en un solo archivo (una subpágina por país: fichas-paises.html#chile)
├── fichas-productos.html      Las 10 fichas de producto
├── fichaempresas.html       Las 4 fichas de empresa
├── fichas-disenadores.html    Las 4 fichas de diseñador
├── animaciones.js             Animaciones con JavaScript, en un solo archivo (equivalente de stylesheet.css para el movimiento)
├── stylesheet.css             Única hoja de estilo
└── img/
    ├── banderas/              Banderas SVG de los 21 países
    ├── disenadores/           Retratos y obras de las fichas de diseñadores
    ├── empresas/              Fotos de la tira de Empresas y de las fichas de empresa
    ├── galeria/               Fotos de productos
    ├── paises/                Mapas SVG por país (Natural Earth, dominio público) y fotos de portada
    ├── mapa/                  Ilustración del mapa (base y activo)
    └── portada.jpg            Ilustración en tres tintas de la portada
```

## Secciones del home

| Sección | Color | Qué hace |
|---|---|---|
| Portada | — | Ilustración en tres tintas con título y bajada como texto real |
| Galería | maíz | Tira de productos; cada foto abre su ficha |
| Línea de tiempo | mar | Tira de décadas, de 1930 a 2020; cada una abre la línea en ese punto (`lineadetiempo.html#1950`) |
| Mapa interactivo | ladrillo | Botón con la ilustración del mapa: 182 sitios en 10 países |
| Países | ladrillo | Tira con los 21 países de Latinoamérica, en orden alfabético; cada uno abre su ficha (`fichas-paises.html#<país>`) |
| Políticas públicas | mandarina | Tira de "portadas de diario" con bandera, país, año, titular y bajada |
| Diseñadores | granate | Tira de nombres en movimiento; cada nombre abre su ficha |
| Empresas | lavanda | Tira de fotos de empresas, todas en 4:3; cada foto abre su ficha |
| Manifiesto | pasto | Texto del proyecto (borrador, a reemplazar por el de la cátedra) |
| Contacto / pie | noche, cubo mandarina | Mail, información legal y copyright |

## Sistema de diseño

Toda la paleta vive en el bloque `00` de `stylesheet.css`. **Para cambiar un color se cambia ahí y nada más**: ninguna otra regla tiene un hex suelto.

| Nombre | Hex | Uso |
|---|---|---|
| `--noche` | `#24140D` | Pie y panel del título en las fichas |
| `--barro` | `#3A2216` | Fondo general; activo en países, décadas y diseñadores |
| `--cal` | `#F4EBDC` | Letras; fondo claro |
| `--ladrillo` | `#953A21` | Países y mapa (la imagen de la paleta corta el texto: confirmar) |
| `--lavanda` | `#624ABA` | Empresas (color nuevo) |
| `--maiz` | `#F2B439` | Galería y fichas de producto; acento de hover y foco |
| `--mandarina` | `#F26D39` | Contacto y políticas públicas |
| `--granate` | `#A3173E` | Diseñadores y fichas de diseñador |
| `--mar` | `#1758A3` | Línea de tiempo |
| `--pasto` | `#1F5B42` | Manifiesto y panel "Citas y lecturas" |

El color `--arena` (`#BA774A`) se retiró de la paleta.

Criterios:

- **Accesibilidad:** contrastes verificados contra WCAG AA (texto normal ≥ 4,5; texto grande y gráficos ≥ 3). Los pares que no llegan están marcados en el CSS y se usan solo en texto grande en negrita o en gráficos.
- **Estados (hover, activo, foco):** el color elegido va **al 100 %**, sin tintas, mezclas ni versiones al 50 %.
- **Barra superior:** siempre en barro con letras en cal, sin estado activo de página; solo cambia de color al tocar.
- **Encabezados de sector:** siempre sobre barro con el título en cal; el cubo toma el color del sector. Solo el Manifiesto va sobre cal con título en pasto.
- Incluye enlace "Ir al contenido" (`skip-link`), textos alternativos en las imágenes y `aria-hidden` / `tabindex="-1"` en los grupos duplicados de las tiras.

## Cómo sumar contenido

**Un diseñador, país, década, política o empresa en una tira.** Las tiras se duplican para que el movimiento no deje huecos. Hay que agregar el ítem en **todos los grupos de la tira, en el mismo lugar**:

- Países, galería, políticas y empresas: 2 grupos.
- Décadas y diseñadores: 4 grupos (para que no queden huecos en pantallas anchas).
- Países: respetar el orden alfabético.

## Fichas: cuatro tipos, una sola lógica

Las fichas de producto, empresa y diseñador (y, con variaciones, la de país) comparten estructura y cambian solo el color del sector (`.ficha--producto` maíz, `.ficha--empresa` lavanda, `.ficha--disenador` granate). Cuatro bandas:

1. **Portada**: panel noche con título y datos en mono (38 %) + mosaico de imágenes (62 %).
2. **Cita destacada** en el color del sector.
3. **Citas y lecturas**: panel pasto con barras del color del sector (cita, "En Materia Sur", "Para consultar").
4. **Cuerpo** sobre barro (Historia o Trayectoria, datos, registro).

El título se achica solo si la palabra más larga no entra: el HTML lleva `style="--n:<letras de la palabra más larga>"`. El mosaico tiene variantes según la cantidad de imágenes (`--unica`, `--dos`, `--tres`, `--cuatro-a` para empresas, `--cuatro-b` para diseñadores); con fotos verticales o casi cuadradas se agrega `--contiene`. Los textos entre corchetes `[…]` son placeholders por completar.

**Ficha de país** (`.ficha--pais`, ladrillo). Portada con mapa del país en maíz, nombre, habitantes e idioma y tres fotos; columna izquierda con Citas y lecturas (pasto) y listados desplegables de Empresas (lavanda) y Diseñadores/as (granate); columna derecha con Estado actual, Datos relevantes, Diseñadores y empresas emblemáticos, Productos emblemáticos, Acontecimientos (portadas de diario; salen de las políticas del home) y Noticias por década (círculos que abren `lineadetiempo.html#<década>`). Las 21 fichas se generan igual; Brasil, México, Cuba y Argentina ya tienen enlaces reales a diseñadores, empresas y productos. Para sumar una relación, editar el listado, la tarjeta o el producto correspondiente en esa ficha.

**Un producto nuevo.**

1. Subir la foto a `img/galeria/<nombre-del-producto>.jpg` (o `.webp`).
2. En `fichas-productos.html`, duplicar un `<article class="ficha ficha--producto">` completo (el de `porset-chaise` es el más simple) y cambiar su `id` y `data-slug` por el nombre del producto. Su URL es `fichas-productos.html#<nombre-del-producto>`.
3. Agregarlo en `galeria.html` y, si va en la tira, en el home (en los dos grupos).
4. Enlazarlo desde la ficha del diseñador y de la empresa.

**Un diseñador, una empresa o un país nuevos.** Duplicar un `<article>` dentro de `fichas-disenadores.html`, `fichaempresas.html` o `fichas-paises.html` y cambiar su `id` y `data-slug`; para el diseñador, sumar su nombre en los 4 grupos de la tira `section.disenadores` del home. Cada archivo muestra una sola ficha a la vez (la del ancla de la URL, o la primera si no hay ancla); no hace falta tocar CSS.

**Convención de nombres:** minúsculas, sin tildes, palabras separadas con guion.

## Estado

**Hecho**

- Home con paleta y orden nuevos (versión 16.12).
- Galería y 10 fichas de producto en la lógica visual nueva.
- 4 fichas de empresa (Unilabor, CIC, YPF, SIAM Di Tella) y 4 de diseñador (Clara Porset, Geraldo de Barros, Joaquim Tenreiro, Lina Bo Bardi).
- 21 fichas de país, con mapa por país.
- 404, CSP, CI, `proyecto/SEGURIDAD.md`, `proyecto/PRUEBAS.md` y `proyecto/firewall.py`.
- Animaciones del sitio anterior conservadas (tiras, parpadeo, aparición al desplazarse, transiciones) y extendidas a las fichas.
- Línea de tiempo.
- Mapa interactivo (embed) e ilustración del mapa con 182 sitios en 10 países.

**Pendiente (los enlaces ya están puestos, las páginas todavía no existen)**

- `politicas.html?p=…`: ficha de cada política pública.
- `legales.html`: información legal.
- Anclas `id="1930"` … `id="2020"` en `lineadetiempo.html` para que cada década abra en su punto.

**A reemplazar o completar**

- Las fotos de `img/paises/brasil-0*.jpg` (recortes de la maqueta) y las de los demás países (hoy `[FOTO]`).
- Las imágenes de `img/empresas/unilabor-0*.jpg`, `img/disenadores/clara-porset-*.jpg` y `img/galeria/porset-chaise.jpg` son recortes provisionales de las maquetas: sustituir por los originales (con créditos).
- Todos los textos entre corchetes `[…]` de las fichas nuevas (fechas, citas, contexto).
- Código de la Porset Chaise: MS-0010 (la maqueta decía MS-0001, que ya es la Cadeira de Três Pés).

**A verificar con la cátedra**

- Titulares, años y textos de las 10 políticas públicas (hoy son contenido de referencia).
- Nombres de las empresas (salen de los nombres de archivo de las fotos).
- Texto final del Manifiesto (hoy es un borrador).
- Decisión sobre voltear el mapa para que el norte quede arriba: hay que regenerar la ilustración.
- Marco legal: derechos de imagen, contenido original y marco institucional.

## Contexto institucional

Proyecto de la Facultad de Arquitectura, Diseño y Urbanismo (FADU), que arranca en el ciclo académico 2027 con trabajo de pasantes.

## Contacto

soporte.materiasur@gmail.com

## Licencia y derechos

© 2026 Materia Sur. Todos los derechos reservados.

Las imágenes de productos, empresas y archivo pertenecen a sus autores y fuentes. Todavía no hay licencia definida para el código ni para el contenido: queda pendiente junto con el marco legal.


## Ícono de la solapa y marca
- `favicon.svg` (vectorial, el que usan los navegadores actuales), `favicon.ico` (16/32/48 px), y `apple-touch-icon.png` (180). Todas las páginas los enlazan en el `<head>`.
- El ícono es el diseño de Consuelo (monograma «MS» sobre el dibujo del mapa, fondo barro). `favicon.svg` lleva la textura incrustada (≈220 KB); `favicon.ico` y los PNG se generaron desde ese mismo SVG.
- `img/marca/`: los tres logos completos (barro, barro con mapa, pasto) para usar en tamaños grandes.
