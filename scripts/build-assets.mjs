// Regenera los assets derivados a partir de los másters de src/assets/.
// Correr con `pnpm assets` cada vez que cambie una foto de origen.
//
// Nota: los másters de fotografía todavía son WebP con pérdida. Cuando lleguen
// los originales sin pérdida del fotógrafo, reemplazarlos y volver a correr
// esto: los derivados salen de una sola compresión en vez de dos.
import { readFile, stat, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const SRC = 'src/assets';

/** Recorte 3:2 de la recepción para la sección Clínica.
 *  El desplazamiento del 15% deja fuera el basurero y el piso vacío de la
 *  mitad inferior, y conserva el sofá, el espejo y la orquídea. */
async function recepcionWide() {
  const file = `${SRC}/recepcion.webp`;
  const { width, height } = await sharp(file).metadata();
  const cropHeight = Math.round(width / 1.5);
  const top = Math.round((height - cropHeight) * 0.15);
  const out = `${SRC}/recepcion-wide.webp`;
  await sharp(file)
    .extract({ left: 0, top, width, height: cropHeight })
    .webp({ quality: 95 })
    .toFile(out);
  return out;
}

/** Limpia los antes/después y los normaliza a 7:3.
 *
 *  Los ocho archivos vienen de recortar otra cosa y arrastran el borde de
 *  aquel marco: esquinas redondeadas quemadas en el pixel, una barra negra,
 *  un filo turquesa y, en coronas-antes, un arco blanco de ~150 px.
 *
 *  El recorte se aplica IGUAL a los dos miembros de cada par. Si se recortara
 *  cada imagen por su cuenta, el antes y el después quedarían aún más
 *  desalineados entre sí y el barrido del slider leería como dos fotos
 *  distintas en vez de una transformación.
 *
 *  Normalizar a 7:3 no recorta nada que se viera: el contenedor ya es
 *  `aspect-[7/3]` con `object-cover`, así que el navegador venía descartando
 *  esos mismos pixeles después de descargarlos.
 *
 *  No se toca el color. Corregir el balance de blancos de un "después"
 *  clínico a ojo, sin una referencia neutra en la toma, sería fabricar un
 *  resultado, no corregir la captura. */
const CASE_TRIMS = {
  // [izquierda, arriba, derecha, abajo] en pixeles del máster
  carillas_dentales: [28, 28, 28, 28],
  coronas_dentales: [160, 28, 28, 28],
  ortodoncia_carillas: [28, 28, 28, 28],
  protesis_dentales: [28, 28, 28, 28],
};
const TARGET_RATIO = 7 / 3;

async function casos() {
  const out = [];
  for (const [slug, [l, t, r, b]] of Object.entries(CASE_TRIMS)) {
    for (const variant of ['antes', 'despues']) {
      const file = `${SRC}/casos/${slug}-${variant}.webp`;
      const { width, height } = await sharp(file).metadata();
      const trimmedW = width - l - r;
      const trimmedH = height - t - b;

      // Ajustar al 7:3 recortando el sobrante por el centro.
      let cropW = trimmedW;
      let cropH = trimmedH;
      if (trimmedW / trimmedH > TARGET_RATIO) cropW = Math.round(trimmedH * TARGET_RATIO);
      else cropH = Math.round(trimmedW / TARGET_RATIO);

      const dest = `${SRC}/${slug}-${variant}.webp`;
      await sharp(file)
        .extract({
          left: l + Math.round((trimmedW - cropW) / 2),
          top: t + Math.round((trimmedH - cropH) / 2),
          width: cropW,
          height: cropH,
        })
        .webp({ quality: 95 })
        .toFile(dest);
      out.push(dest);
    }
  }
  return out;
}

/** Vectoriza la marca del diente.
 *
 *  `logo-02.png` es un dibujo de líneas guardado como raster, con el diente
 *  ocupando solo el 15% del lienzo (98x105 dentro de 213x320) y descentrado:
 *  128 px de margen abajo contra 87 arriba. Con `height={44}` en el header la
 *  marca terminaba dibujada de 14 px. Al recortar al trazo y vectorizar, la
 *  marca ocupa la altura que se le pide y deja de generar ocho variantes
 *  raster (una por cada altura x densidad que pedía cada componente).
 *
 *  El PNG se conserva como máster del trazo. */
const SUPERSAMPLE = 8;   // se umbraliza sobre una versión ampliada, para suavizar
const SIMPLIFY = 2.2;    // tolerancia Douglas-Peucker, en pixeles supermuestreados

function douglasPeucker(points, tolerance) {
  if (points.length < 3) return points;
  const dist2 = (p, a, b) => {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = dx * dx + dy * dy;
    if (!len) return (p[0] - a[0]) ** 2 + (p[1] - a[1]) ** 2;
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len));
    return (p[0] - (a[0] + t * dx)) ** 2 + (p[1] - (a[1] + t * dy)) ** 2;
  };
  const keep = new Uint8Array(points.length);
  keep[0] = keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [i, j] = stack.pop();
    let best = -1;
    let bestDist = tolerance * tolerance;
    for (let k = i + 1; k < j; k++) {
      const d = dist2(points[k], points[i], points[j]);
      if (d > bestDist) { bestDist = d; best = k; }
    }
    if (best > 0) { keep[best] = 1; stack.push([i, best], [best, j]); }
  }
  return points.filter((_, i) => keep[i]);
}

async function logoSvg() {
  const file = `${SRC}/logo-02.png`;

  // Caja del trazo dentro del lienzo
  const { data: alpha, info } = await sharp(file).ensureAlpha().extractChannel('alpha')
    .raw().toBuffer({ resolveWithObject: true });
  let minX = info.width, minY = info.height, maxX = -1, maxY = -1;
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      if (alpha[y * info.width + x] > 8) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  const boxW = maxX - minX + 1;
  const boxH = maxY - minY + 1;
  const w = boxW * SUPERSAMPLE;
  const h = boxH * SUPERSAMPLE;

  const { data: big } = await sharp(file).ensureAlpha()
    .extract({ left: minX, top: minY, width: boxW, height: boxH })
    .resize({ width: w, height: h, kernel: 'lanczos3' })
    .extractChannel('alpha').raw().toBuffer({ resolveWithObject: true });
  const isInk = (x, y) => x >= 0 && y >= 0 && x < w && y < h && big[y * w + x] >= 128;

  // Aristas dirigidas del contorno, con el interior siempre a la derecha
  const edges = new Map();
  const push = (from, to) => {
    const k = `${from[0]},${from[1]}`;
    if (!edges.has(k)) edges.set(k, []);
    edges.get(k).push(to);
  };
  let pending = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!isInk(x, y)) continue;
      if (!isInk(x, y - 1)) { push([x, y], [x + 1, y]); pending++; }
      if (!isInk(x, y + 1)) { push([x + 1, y + 1], [x, y + 1]); pending++; }
      if (!isInk(x - 1, y)) { push([x, y + 1], [x, y]); pending++; }
      if (!isInk(x + 1, y)) { push([x + 1, y], [x + 1, y + 1]); pending++; }
    }
  }

  // Encadenar las aristas en bucles cerrados
  const loops = [];
  while (pending > 0) {
    let startKey = null;
    for (const [k, list] of edges) if (list.length) { startKey = k; break; }
    const start = startKey.split(',').map(Number);
    const loop = [start];
    let cur = start;
    while (true) {
      const list = edges.get(`${cur[0]},${cur[1]}`);
      if (!list || !list.length) break;
      const next = list.shift();
      pending--;
      if (next[0] === start[0] && next[1] === start[1]) break;
      loop.push(next);
      cur = next;
    }
    if (loop.length > 6) loops.push(loop);
  }

  const round = (n) => Math.round(n * 100) / 100;
  const d = loops.map((loop) => 'M' + douglasPeucker(loop, SIMPLIFY)
    .map(([x, y]) => `${round(x / SUPERSAMPLE)} ${round(y / SUPERSAMPLE)}`).join('L') + 'Z').join('');

  const dest = `${SRC}/logo.svg`;
  await writeFile(dest,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${boxW} ${boxH}" fill="currentColor" fill-rule="evenodd"><path d="${d}"/></svg>\n`);
  return dest;
}

/** Tarjeta que se ve al compartir el enlace (Open Graph / Twitter).
 *
 *  Antes se recortaba la foto de recepción a 1200x630 con `position: 'attention'`.
 *  Eso tenía tres problemas: la fuente mide 1086 px de ancho y Astro no escala
 *  hacia arriba, así que la tarjeta salía en 1086x630 mientras los meta tags
 *  declaraban 1200x630; el recorte por entropía se movía solo si cambiaba la
 *  foto; y la vista previa era una sala de espera vacía, sin la Dra. ni la
 *  marca, en una página cuyo gancho es que la valoración la hace ella.
 *
 *  Aquí nada se escala hacia arriba: el recorte de la Dra. se REDUCE para
 *  entrar en los 630 px de alto y la marca es vectorial.
 *
 *  Requiere las tipografías de la marca instaladas en el sistema (Fraunces e
 *  Instrument Sans, ambas OFL, las mismas que sirve `astro:assets`). Sin ellas
 *  el texto cae en una genérica: revisar la salida antes de commitear.
 *
 *  Es un punto de partida funcional, no una pieza de diseño: si hay una
 *  tarjeta diseñada, reemplazar el PNG y borrar esta función. */
const OG = { width: 1200, height: 630, background: '#f3eee5', ink: '#2f3320', inkSoft: '#5c6047' };
const OG_COPY = {
  es: { role: 'Cirujana dentista · Cartago, Costa Rica', claim: 'Tu sonrisa, cuidada con calma', name: 'Dra. Emmanuela Mata' },
  en: { role: 'Dental Surgeon · Cartago, Costa Rica', claim: 'Your smile, cared for calmly', name: 'Dr. Emmanuela Mata' },
};

async function ogCards() {
  const logoPath = (await readFile(`${SRC}/logo.svg`, 'utf8')).match(/ d="([^"]+)"/)[1];
  const { width: W, height: H, background, ink, inkSoft } = OG;

  const figureHeight = 720;
  const figureTop = 30;
  const figureGap = 24;
  const portrait = await sharp(`${SRC}/foto_principal.webp`).metadata();
  const figureWidth = Math.round(figureHeight * portrait.width / portrait.height);
  const scaled = await sharp(`${SRC}/foto_principal.webp`).resize({ height: figureHeight }).png().toBuffer();
  const figure = await sharp(scaled)
    .extract({ left: 0, top: figureTop, width: figureWidth, height: Math.min(H, figureHeight - figureTop) })
    .png().toBuffer();

  const written = [];
  for (const [locale, copy] of Object.entries(OG_COPY)) {
    const overlay = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
      <g transform="translate(80 92) scale(0.74)" fill="${ink}" fill-rule="evenodd"><path d="${logoPath}"/></g>
      <text x="80" y="322" font-family="Fraunces" font-weight="300" font-size="56" fill="${ink}">${copy.name}</text>
      <text x="80" y="372" font-family="Instrument Sans" font-weight="400" font-size="26" fill="${inkSoft}">${copy.role}</text>
      <text x="80" y="456" font-family="Instrument Sans" font-weight="500" font-size="29" fill="${ink}">${copy.claim}</text>
    </svg>`);
    const dest = `${SRC}/og-${locale}.webp`;
    await sharp({ create: { width: W, height: H, channels: 3, background } })
      .composite([
        { input: figure, left: W - figureWidth - figureGap, top: 0 },
        { input: overlay, left: 0, top: 0 },
      ])
      // Sin pérdida: la tarjeta lleva texto vectorial, y de aquí sale un solo
      // JPEG. WebP sin pérdida pesa la mitad que PNG con la misma fidelidad.
      .webp({ lossless: true })
      .toFile(dest);
    written.push(dest);
  }
  return written;
}

/** Juego de iconos, todos derivados de `logo.svg` para que no se separen.
 *
 *  `icon.svg` es el favicon vectorial que faltaba: nítido a cualquier
 *  densidad. Los PNG de 192 y 512 y el manifest son lo que Android pide para
 *  poder instalar el sitio.
 *
 *  El `maskable` lleva más aire porque Android recorta el icono a un círculo
 *  del 80% del lienzo: con el margen normal, el diente perdería las raíces. */
const ICON_BG = '#9da574';
const ICON_FG = '#fffaf6';

function iconSvg(size, markRatio) {
  return async (logoPath, boxW, boxH) => {
    const markH = size * markRatio;
    const markW = markH * boxW / boxH;
    const scale = markH / boxH;
    const x = (size - markW) / 2;
    const y = (size - markH) / 2;
    return Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">` +
      `<rect width="${size}" height="${size}" fill="${ICON_BG}"/>` +
      `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${scale.toFixed(4)})" fill="${ICON_FG}" fill-rule="evenodd">` +
      `<path d="${logoPath}"/></g></svg>`,
    );
  };
}

async function icons() {
  const logo = await readFile(`${SRC}/logo.svg`, 'utf8');
  const logoPath = logo.match(/ d="([^"]+)"/)[1];
  const [, boxW, boxH] = logo.match(/viewBox="0 0 (\d+) (\d+)"/).map(Number);

  const written = [];
  // Favicon vectorial
  const svg = await iconSvg(64, 0.62)(logoPath, boxW, boxH);
  await writeFile('public/icon.svg', svg.toString() + '\n');
  written.push('public/icon.svg');

  // PNG para Android y para Apple
  const raster = [
    ['public/icon-192.png', 192, 0.62],
    ['public/icon-512.png', 512, 0.62],
    ['public/icon-maskable-512.png', 512, 0.44],
    ['public/apple-touch-icon.png', 180, 0.62],
  ];
  for (const [dest, size, ratio] of raster) {
    const buf = await iconSvg(size, ratio)(logoPath, boxW, boxH);
    await sharp(buf, { density: 600 }).resize({ width: size, height: size, fit: 'fill' })
      .png({ compressionLevel: 9 }).toFile(dest);
    written.push(dest);
  }
  return written;
}

const written = [await recepcionWide(), ...(await casos()), await logoSvg(), ...(await ogCards()), ...(await icons())];
for (const f of written) {
  const { width, height } = await sharp(f).metadata();
  const { size } = await stat(f);
  console.log(`${f}  ${width}x${height}  ${(size / 1024).toFixed(1)} kB`);
}
