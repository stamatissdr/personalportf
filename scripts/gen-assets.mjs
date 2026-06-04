// One-off asset generator: OG image + favicons, rendered from the real
// Fraunces outlines (converted to vector paths so no system font is needed).
//   node scripts/gen-assets.mjs
import * as fontkit from 'fontkit';
import sharp from 'sharp';
import { writeFileSync } from 'node:fs';

const PAPER = '#F2EDE3';
const INK = '#15110D';
const FOREST = '#1B4332';

const FILES = 'node_modules/@fontsource-variable/fraunces/files';
const normal = fontkit.openSync(`${FILES}/fraunces-latin-full-normal.woff2`);
const italic = fontkit.openSync(`${FILES}/fraunces-latin-full-italic.woff2`);

// Build an SVG path string (in font units, y-up) for a line of text.
function line(font, text) {
  const run = font.layout(text);
  let x = 0;
  let d = '';
  run.glyphs.forEach((g, i) => {
    d += g.path.translate(x, 0).toSVG() + ' ';
    x += run.positions[i].xAdvance;
  });
  return { d, advance: x };
}

// Place a line at a baseline, scaled to `size` px. Returns <path> + width px.
function placed(font, text, size, x0, baseline, fill) {
  const { d, advance } = line(font, text);
  const s = size / font.unitsPerEm;
  return {
    svg: `<path d="${d}" fill="${fill}" transform="translate(${x0},${baseline}) scale(${s},${-s})"/>`,
    width: advance * s,
  };
}

// ─── OG image: 1200×630 ──────────────────────────────────────────
const stamatis = placed(normal, 'Stamatis', 150, 94, 300, INK);
const sidiras = placed(normal, 'Sidiras', 150, 94, 429, INK);
const developer = placed(italic, '/ Developer', 64, 94, 545, FOREST);

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${PAPER}"/>
  <rect x="94" y="470" width="230" height="6" fill="${FOREST}"/>
  ${stamatis.svg}
  ${sidiras.svg}
  ${developer.svg}
</svg>`;

await sharp(Buffer.from(og)).png().toFile('public/og.png');
console.log('public/og.png written');

// ─── Favicon: paper bg, forest italic "S", centered ──────────────
function centeredGlyphSvg(font, char, box, pad, bg, fill) {
  const run = font.layout(char);
  const g = run.glyphs[0];
  const b = g.bbox; // font units, y-up
  const gw = b.maxX - b.minX;
  const gh = b.maxY - b.minY;
  const s = (box - 2 * pad) / Math.max(gw, gh);
  // center the glyph's bbox in the box
  const x0 = (box - gw * s) / 2 - b.minX * s;
  const baseline = (box + gh * s) / 2 + b.minY * s;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${box}" height="${box}" viewBox="0 0 ${box} ${box}">
  <rect width="${box}" height="${box}" fill="${bg}"/>
  <path d="${g.path.toSVG()}" fill="${fill}" transform="translate(${x0},${baseline}) scale(${s},${-s})"/>
</svg>`;
}

const faviconSvg = centeredGlyphSvg(italic, 'S', 100, 16, PAPER, FOREST);
writeFileSync('public/favicon.svg', faviconSvg + '\n');
console.log('public/favicon.svg written');

// ─── .ico fallback: 32×32 PNG wrapped in an ICO container ────────
const ico32 = await sharp(Buffer.from(centeredGlyphSvg(italic, 'S', 32, 5, PAPER, FOREST)))
  .png()
  .toBuffer();

function pngToIco(png, size) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(1, 4); // image count
  const dir = Buffer.alloc(16);
  dir.writeUInt8(size, 0); // width
  dir.writeUInt8(size, 1); // height
  dir.writeUInt8(0, 2); // palette
  dir.writeUInt8(0, 3); // reserved
  dir.writeUInt16LE(1, 4); // color planes
  dir.writeUInt16LE(32, 6); // bits per pixel
  dir.writeUInt32LE(png.length, 8); // data size
  dir.writeUInt32LE(22, 12); // data offset
  return Buffer.concat([header, dir, png]);
}

writeFileSync('public/favicon.ico', pngToIco(ico32, 32));
console.log('public/favicon.ico written');
