# Plan para mejorar las imágenes

> **Estado:** implementado todo lo que se resuelve con código (bloques 1 a 10).
> Quedan abiertos los dos puntos que dependen de fotografía nueva.
>
> | # | Bloque | Estado |
> |---|---|---|
> | 1 | Escalón de 704w en hero, clínica y About | hecho |
> | 2 | Tope de antes/después subido a la resolución nativa | hecho |
> | 3 | Logo vectorizado a SVG con viewBox ajustado | hecho |
> | 4 | Precarga limitada a casos vecinos y diferida a idle | hecho |
> | 5 | Recorte de recepción y de About movido al servidor | hecho |
> | 6 | Tarjeta OG propia de 1200x630, por idioma | hecho |
> | 7 | JSON-LD con recortes 1:1, 4:3 y 16:9 | hecho |
> | 8 | `icon.svg`, manifest e iconos 192/512/maskable | hecho |
> | 9 | Textos alternativos y semántica del logo | hecho |
> | 10 | AVIF en las tres fotos grandes | hecho |
> | 11 | Recuperar los másters sin pérdida | **pendiente: depende del fotógrafo** |
> | 12 | Re-fotografiar `carillas_dentales` y `coronas_dentales` | **pendiente: necesita sesión de fotos** |
>
> **Resultado medido** (teléfono de 390 px con DPR 2, ruta crítica):
> 336 kB → **75 kB con AVIF** (−78%), 137 kB en navegadores sin AVIF (−59%).
> El build en frío pasa de ~12 s a ~25 s por el costo de codificar AVIF.
>
> Los assets derivados se regeneran con `pnpm assets`
> (ver `scripts/build-assets.mjs`). Los másters de fotografía viven en
> `src/assets/` y `src/assets/casos/`; lo que está junto a ellos con el mismo
> nombre es derivado y se puede borrar y reconstruir.
>
> Lo que sigue abajo es el análisis original, que se conserva porque explica
> **por qué** de cada cambio y qué medición lo respalda.

---

Auditoría de los 14 archivos de imagen del sitio (12 en `src/assets/`, 2 en `public/`),
medida sobre un `pnpm build` real. Las cifras de peso salen de `dist/_astro/` y de
re-codificaciones hechas con el mismo `sharp` que usa Astro.

## Lo primero: el problema no es técnico

La entrega ya está por encima del promedio: `<Image>` de Astro en todos lados, `srcset`
responsive, WebP, `loading="eager"` + `fetchpriority="high"` en el LCP, `alt` traducido.
Comprimir más no arregla lo que de verdad está roto.

**Dos de los cuatro pares de antes/después argumentan en contra de la clínica.** Esa
sección es la prueba de la página y hoy resta credibilidad en la mitad de los casos.

| Caso | Estado | Qué pasa |
|---|---|---|
| `carillas_dentales` | **Reemplazar** | El "antes" se ve mejor que el "después". El antes tiene dientes claros, encía sana y foco nítido; el después está más oscuro, más amarillo, la encía se ve irritada y la foto está desenfocada. |
| `coronas_dentales` | **Reemplazar** | El "después" trae separador de mejillas de plástico blanco y el "antes" no. Cambia todo el contexto visual y el tono cálido hace que los dientes del después lean más amarillos. Un separador dental es justo lo contrario del "deja atrás el miedo al dentista" del hero. |
| `ortodoncia_carillas` | **Conservar, re-encuadrar** | La mejora sí se lee. Pero el después está más alejado que el antes y ambos traen barras negras arriba/abajo. |
| `protesis_dentales` | **Conservar, re-encuadrar** | La mejora sí se lee. La boca está a distinta escala y posición entre las dos tomas, así que al arrastrar el divisor los labios saltan. |

### Cómo se re-fotografía un par que sí funciona

El slider hace un barrido con `clip-path` entre dos capas. Si las dos fotos no coinciden
pixel a pixel, el barrido no lee como una transformación: lee como dos fotos distintas.

Protocolo mínimo para cada caso nuevo:

- Misma distancia focal y misma distancia al paciente (marcar el piso).
- Mismo balance de blancos fijo, **no automático**. Es lo que hoy hace que varios
  "después" se vean más amarillos que su "antes".
- Mismo estado de separador: o en las dos, o en ninguna. Preferible en ninguna para las
  fotos públicas.
- Mismo encuadre: labios completos, línea media centrada, plano oclusal horizontal.
- Exportar recortadas a **7:3 exacto** (el `aspect-[7/3]` del contenedor) para que
  `object-cover` no recorte distinto en cada caso.

### Defectos de recorte heredados

Los ocho archivos vienen de recortes de otra cosa y lo arrastran:

- `carillas_dentales-antes/-despues`: esquinas redondeadas oscuras quemadas en el pixel.
  Luego se meten en un contenedor `rounded-[32px]`, así que quedan dos redondeos distintos.
- `coronas_dentales-antes`: esquina blanca redondeada arriba a la izquierda.
- `ortodoncia_carillas-antes`: barra negra abajo.
- `protesis_dentales-antes`: franja turquesa abajo a la derecha.

Hay que reexportar desde el original sin esos bordes.

---

## Segundo: los másters están pre-comprimidos y Astro los vuelve a comprimir

Los archivos de `src/assets/` ya son WebP con pérdida. Astro los vuelve a codificar con
pérdida encima. Dos generaciones de artefactos, y en dos de tres casos el resultado **pesa
más que la fuente**:

| Archivo | Fuente | Salida de Astro al ancho nativo |
|---|---|---|
| `foto_principal.webp` | 64.4 kB | **70.3 kB** (+9%) |
| `recepcion.webp` | 63.0 kB | **67.2 kB** (+7%) |
| `main.webp` | 162.2 kB | 134.3 kB |

Bajar la calidad no lo arregla: `foto_principal` a q60 todavía da 60.1 kB, y ya con
artefactos sobre artefactos.

**Acción:** recuperar los másters sin pérdida (PNG o JPEG de máxima calidad del fotógrafo,
o el archivo del recorte con alfa) y ponerlos en `src/assets/`. Que Astro sea el único
compresor de la cadena. Sale más chico y más limpio a la vez.

---

## Tercero: recortar en el máster, no en el navegador

Dos imágenes se descargan enteras y el CSS bota la mitad.

### `recepcion.webp` → `Clinic.astro:13`

Retrato 1086×1448 metido en una caja `h-[380px]` de ~576 px de ancho (relación 1.52) con
`object-cover object-[50%_25%]`. **Se descarta cerca del 50% de los bytes.**

| | Hoy | Recortada a 3:2 en el máster |
|---|---|---|
| 576w | 29.6 kB | 16.9 kB |
| 1086w | 61.6 kB | 38.7 kB |

Además el encuadre actual tiene problemas de composición para una sección titulada "Un
espacio hecho para respirar tranquilo": la mitad inferior del cuadro es piso brillante
vacío, hay un basurero gris prominente a la derecha, un rótulo rojo de Colgate en la puerta
y el rótulo "Vida Dental" se lee al revés (está visto desde adentro). Vale la pena una toma
nueva en horizontal, o al menos un recorte que deje fuera el basurero y el rótulo.

### `main.webp` → `About.astro:13`

Retrato 1087×1447 mostrado con `aspect-[472/500] object-cover object-top`. Se bota ~30%.
Es **el archivo más pesado del sitio** (95.2 kB en la variante que sirve un móvil).
Recortarlo al 472:500 en el máster ahorra ~20% sin cambiar un pixel visible.

### Nota de contenido

`foto_principal.webp` y `main.webp` son prácticamente la misma foto: la misma persona, con
el mismo ambo verde oliva, sobre el mismo fondo blanco recortado. La página muestra dos
veces casi el mismo retrato. Conviene que la de "La Dra." sea distinta — en el consultorio,
en contexto de trabajo — y dejar el recorte limpio solo para el hero.

---

## Cuarto: falta un escalón en el `srcset` y por eso los móviles bajan la variante más grande

Un teléfono de 390 px con DPR 2 pide ~684 px de ancho real. Las escaleras actuales saltan
de 640 a la variante máxima, así que el navegador se salta a la más pesada:

| Imagen | Escalera actual | Lo que baja hoy | Con un escalón en 704w |
|---|---|---|---|
| Hero (`Hero.astro:55`) | 480, 540, 640, 1086 | 70 kB | **41 kB** |
| Clínica (`Clinic.astro:16`) | 576, 640, 1152¹ | 67 kB | **39 kB** |
| La Dra. (`About.astro:16`) | 472, 640, 944 | 95 kB | **63 kB** |

¹ El `1152` no existe: la fuente mide 1086 px, así que Astro lo recorta a 1086 en silencio.

**Ahorro: ~89 kB en el teléfono más común, editando tres arreglos de números.** Es la
corrección más barata de todo el plan.

En la otra dirección, el escritorio se queda corto:

- `About.astro:17` declara `sizes` de 548 px. En pantalla retina eso pide 1096 px y el
  candidato más grande es 944w → se ve blanda. Falta un escalón de 1087w.
- `BeforeAfter.astro:19` tope 896w para un contenedor de 896 px CSS. En cualquier laptop
  retina las fotos de prueba se muestran **a la mitad de la resolución del dispositivo**.
  Hay que subir a 1344 y 1520 (el ancho nativo de las fuentes).

---

## Quinto: el logo es un PNG con 85% de aire

`logo-02.png` mide 213×320, pero el diente ocupa solo **98×105 px — el 15% del área**.
Los márgenes transparentes son de 58 px a la izquierda, 57 a la derecha, 87 arriba y
**128 abajo**, así que la marca ni siquiera está centrada verticalmente.

Consecuencia medible, con `height={44}` en `Header.astro:27`:

> el diente se dibuja de **14 px de alto** dentro de una caja de 44 px, pegado 12 px del
> borde superior y 18 px del inferior.

Por eso el logo se ve chiquito y desalineado junto al menú. Lo mismo en `Hero.astro:63`
(40 px → ~13 px visibles), `Clinic.astro:23` (80 → ~26) y `Footer.astro:27` (56 → ~18).

Encima, cuatro componentes piden cuatro alturas distintas × 2 densidades, así que el build
emite **ocho variantes raster del mismo dibujo de líneas**, incluyendo un par de 53×80 y
54×80 que difieren en un pixel.

**Acción:** convertir la marca a SVG con el viewBox ajustado al trazo. Un archivo de ~1 kB,
nítido a cualquier tamaño, centrado de verdad, y `currentColor` si alguna vez se necesita en
otro tono. Desaparecen las ocho variantes y tres peticiones HTTP.

El `apple-touch-icon.png` ya tiene la proporción correcta (diente blanco sobre fondo salvia,
bien centrado): sirve de referencia para el encuadre del SVG.

---

## Sexto: la tarjeta que se ve al compartir por WhatsApp

WhatsApp es uno de los dos Canales de contacto de la página, así que la tarjeta importa.
`Layout.astro:29` la genera así:

```js
await getImage({ src: ogImage, width: 1200, height: 630, format: 'jpeg', position: 'attention' })
```

Tres problemas:

1. **Sale en 1086×630, no en 1200×630.** La fuente mide 1086 px de ancho y Astro no
   escala hacia arriba. Pero `Layout.astro:56-57` declara `og:image:width` 1200. Los meta
   tags mienten y el cliente reserva una caja con la proporción equivocada.
2. **`position: 'attention'`** es el recorte por entropía de sharp. Hoy cayó en un lugar
   aceptable, pero es una heurística: si alguien cambia la foto, el recorte se mueve solo.
   Mejor un recorte explícito o un archivo hecho a propósito.
3. **La tarjeta no muestra ni a la Dra. ni la marca.** Es una sala de espera vacía, con el
   rótulo rojo de Colgate y el letrero al revés en el tercio izquierdo. Para una página cuyo
   gancho es "tu valoración la hace la propia Dra. Emmanuela Mata", la vista previa debería
   mostrarla a ella, o al menos el logotipo y el nombre.

**Acción:** un `src/assets/og.webp` de 1200×630 hecho a propósito — retrato de la Dra. +
logotipo + nombre sobre fondo salvia — y quitar el `position: 'attention'`.

### Y el JSON-LD

`StructuredData.astro:15` usa `reception.src` crudo, sin pasar por `getImage`. Eso tiene dos
efectos:

- El build emite una **copia byte a byte del original** (`recepcion.DHgQQ6oW.webp`, 63 kB)
  solo para nombrarla en el JSON-LD, duplicando la variante de 1086 px que ya existe.
- Google recomienda para `image` un mínimo de 1200 px de ancho y proporciones 16:9, 4:3 o
  1:1. Ahí se le está pasando un retrato 3:4 de 1086 px.

**Acción:** pasar la imagen por `getImage` con un recorte 1:1 y 4:3, y declarar las dos.

---

## Séptimo: formatos modernos

Nadie sirve AVIF hoy. Medido con el `sharp` del proyecto, AVIF q50 contra WebP q80:

| | WebP | AVIF | Ahorro |
|---|---|---|---|
| `main` 944w | 95.2 kB | 37.6 kB | 60% |
| `recepcion` 1086w | 67.2 kB | 46.0 kB | 32% |
| `carillas-antes` 896w | 12.7 kB | 9.6 kB | 24% |

**El costo hay que decirlo:** codificar AVIF tarda entre 8 y 24 veces más que WebP
(2.9 s, 4.7 s y 0.9 s en esas tres pruebas). Con ~40 variantes son 40–80 s extra en cada
build, y `ci.yml` corre `pnpm build` en cada PR. La decisión es real, no automática.

Recomendación: cambiar a `<Picture formats={['avif','webp']}>` **solo en las tres fotos
grandes** (hero, la Dra., clínica), que es donde están los kilobytes. Dejar los antes/después
en WebP, donde el ahorro es de 3 kB por archivo y el costo de build se multiplica por ocho.

---

## Octavo: cargas innecesarias

`BeforeAfterSlider.tsx:37-46` precarga los ocho antes/después en cuanto la isla hidrata.
Son ~106 kB que compiten con la imagen que el visitante sí está viendo, y la que ve está
marcada `loading="lazy"` — se contradicen.

**Acción:** precargar solo el caso siguiente y el anterior. Deja ~79 kB fuera de la ruta
crítica y el cambio de caso sigue siendo instantáneo.

Aparte, `getImage` con `widths` genera una variante al ancho nativo como `src` de respaldo
para navegadores sin `srcset`. Son ocho archivos de 1520 px (~197 kB en `dist/`) que ningún
navegador actual llega a pedir. Se puede apuntar el `src` al candidato intermedio.

---

## Noveno: faltan piezas del juego de iconos

Hoy hay `favicon.ico` (16/32/48, bien construido) y `apple-touch-icon.png` (180×180, bien).
Falta:

- `icon.svg` — favicon vectorial, nítido en cualquier densidad y capaz de responder a modo
  oscuro. Sale gratis una vez que el logo sea SVG.
- `site.webmanifest` con iconos de 192 y 512 px, más una variante `maskable` para Android.
  Sin manifest no hay instalación en Android.

---

## Décimo: accesibilidad del texto alternativo

- `alt="Dra. Emmanuela Mata"` aparece **cuatro veces** por página: en la foto del hero
  (`es.ts:32`), en la de About (`es.ts:104`) y en el logo del header y del footer. Un lector
  de pantalla repite el mismo nombre cuatro veces sin distinguir qué es cada cosa.
- El criterio del logo es inconsistente: decorativo (`alt=""`) en `Hero.astro:63` y
  `Clinic.astro:23`, con texto en `Header.astro:27` y `Footer.astro:27`.
- El logo del header vive dentro de `<a href="#top">`. Se anuncia como un enlace llamado
  "Dra. Emmanuela Mata", que no dice a dónde lleva.
- Los antes/después solo dicen "Sonrisa antes del tratamiento — Carillas dentales". Quien no
  ve la imagen no se entera de qué cambió. Conviene una descripción por caso.

---

## Orden sugerido

Cada bloque se puede hacer y desplegar solo.

| # | Bloque | Impacto | Esfuerzo |
|---|---|---|---|
| 1 | Añadir el escalón de 704w en hero, clínica y About | −89 kB en móvil | Editar 3 líneas |
| 2 | Subir el tope de antes/después a 1344/1520w | Arregla la mitad de resolución en retina | Editar 1 línea |
| 3 | Logo a SVG con viewBox ajustado | Arregla los 14 px del header; −8 archivos | 1–2 h |
| 4 | Precargar solo casos adyacentes | −79 kB fuera de la ruta crítica | ~30 min |
| 5 | Recortar `recepcion` a 3:2 y `main` a 472:500 en el máster | −23 a −42 kB, mismos pixeles visibles | 1 h |
| 6 | `og.webp` propio de 1200×630 + quitar `attention` | La tarjeta de WhatsApp deja de mentir | 2 h (diseño) |
| 7 | JSON-LD por `getImage`, 1:1 y 4:3 | Quita la copia duplicada de 63 kB; cumple con Google | ~30 min |
| 8 | `icon.svg` + `site.webmanifest` | Instalable en Android | 1 h |
| 9 | Limpiar el `alt` repetido y el criterio del logo | Accesibilidad | ~30 min |
| 10 | `<Picture>` con AVIF en las tres fotos grandes | −30 a −60% en las más pesadas | 1 h + decidir el costo de CI |
| 11 | Recuperar los másters sin pérdida | Corta la doble compresión | Depende del fotógrafo |
| 12 | **Re-fotografiar `carillas_dentales` y `coronas_dentales`** | **Lo único que arregla la sección de prueba** | Sesión de fotos |

Los puntos 1, 2 y 4 son media tarde y se llevan el grueso del peso. El punto 12 es el que
de verdad importa y es el único que no se resuelve con código.

## Fuera de alcance, pero visto en el camino

- `Services.astro` no tiene ninguna imagen: el slider de servicios es solo texto.
- `Testimonials.astro` cita a Valeria Cordero sin foto ni rostro.
- No hay ninguna imagen del consultorio en sí, solo de la recepción. Quien tiene miedo al
  dentista quiere ver la sala donde lo van a atender.


---

## Decisiones tomadas durante la implementación

- **No se tocó el color de ningún antes/después.** Corregir a ojo el balance
  de blancos de un "después" clínico, sin una referencia neutra en la toma,
  sería fabricar un resultado en vez de corregir la captura. El desajuste de
  temperatura entre antes y después se arregla re-fotografiando (punto 12).

- **No se escribieron descripciones por caso en el `alt`.** Habría que
  afirmar qué mejoró en cada tratamiento, y en dos de los cuatro pares eso no
  se sostiene mirando las fotos. Esas descripciones van con las fotos nuevas.

- **Los recortes de artefactos se aplicaron por par, no por imagen.** Recortar
  cada foto por su cuenta habría dejado el antes y el después aún más
  desalineados entre sí.

- **La caja de la sección Clínica pasó de `h-[380px]` a `aspect-3/2`.** Con
  altura fija, ninguna proporción de recorte sirve a la vez para el móvil
  (caja vertical) y el escritorio (caja horizontal): el navegador terminaba
  estirando o descartando pixeles. Con proporción fija, el recorte del máster
  y la caja coinciden en todos los anchos. En escritorio la altura queda en
  384 px en vez de 380; en móvil la foto pasa de 380 px a ~228 px de alto.

- **El logo quedó en `currentColor` sobre `text-ink`.** Pasa de `#060606` a
  `#2f3320`, que es el color de texto del sitio. A ese tamaño la diferencia no
  se percibe y unifica la marca con la paleta. Si se prefiere negro puro, es
  cambiar `text-ink` en los cuatro componentes.

- **La tarjeta OG es funcional, no una pieza de diseño.** Usa la tipografía de
  la marca y la foto que ya existía. Si hay una tarjeta diseñada, se reemplaza
  el WebP y se borra `ogCards()` del script.
