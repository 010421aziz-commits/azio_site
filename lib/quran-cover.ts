// Обложка мусхафа с именами Аллаха: тёмно-зелёная кожа, кремовые ячейки, золотое тиснение.
const W = 1024;
const H = 1460;

type Ctx = CanvasRenderingContext2D;
// panel — тёмные поля между ячейками, cream — ячейки, ink — золотые буквы на кремовом.
export type CoverPalette = { base: string; panel: string; cream: string; gold: string; ink: string };

const TAU = Math.PI * 2;

// Первое из 99 имён, «Аллах», стоит в строке над сеткой, остальные 98 — в ячейках.
export const HEADER = 'هُوَ اللَّهُ الَّذِي لَا إِلَٰهَ إِلَّا هُوَ';
// Порядок по риваяту ат-Тирмизи, справа налево; каждая строка — ряд обложки.
// «Зуль-Джаляли валь-Икрам» длинное и занимает две соседние ячейки.
export const NAMES = [
  ['الرَّحْمَٰنُ', 'الرَّحِيمُ', 'الْمَلِكُ', 'الْقُدُّوسُ', 'السَّلَامُ', 'الْمُؤْمِنُ', 'الْمُهَيْمِنُ', 'الْعَزِيزُ', 'الْجَبَّارُ'],
  ['الْمُتَكَبِّرُ', 'الْخَالِقُ', 'الْبَارِئُ', 'الْمُصَوِّرُ', 'الْغَفَّارُ', 'الْقَهَّارُ', 'الْوَهَّابُ', 'الرَّزَّاقُ', 'الْفَتَّاحُ'],
  ['الْعَلِيمُ', 'الْقَابِضُ', 'الْبَاسِطُ', 'الْخَافِضُ', 'الرَّافِعُ', 'الْمُعِزُّ', 'الْمُذِلُّ', 'السَّمِيعُ', 'الْبَصِيرُ'],
  ['الْحَكَمُ', 'الْعَدْلُ', 'اللَّطِيفُ', 'الْخَبِيرُ', 'الْحَلِيمُ', 'الْعَظِيمُ', 'الْغَفُورُ', 'الشَّكُورُ', 'الْعَلِيُّ'],
  ['الْكَبِيرُ', 'الْحَفِيظُ', 'الْمُقِيتُ', '', '', '', 'الْحَسِيبُ', 'الْجَلِيلُ', 'الْكَرِيمُ'],
  ['الرَّقِيبُ', 'الْمُجِيبُ', '', '', '', '', '', 'الْوَاسِعُ', 'الْحَكِيمُ'],
  ['الْوَدُودُ', 'الْمَجِيدُ', '', '', '', '', '', 'الْبَاعِثُ', 'الشَّهِيدُ'],
  ['الْحَقُّ', 'الْوَكِيلُ', '', '', '', '', '', 'الْقَوِيُّ', 'الْمَتِينُ'],
  ['الْوَلِيُّ', 'الْحَمِيدُ', 'الْمُحْصِي', '', '', '', 'الْمُبْدِئُ', 'الْمُعِيدُ', 'الْمُحْيِي'],
  ['الْمُمِيتُ', 'الْحَيُّ', 'الْقَيُّومُ', 'الْوَاجِدُ', 'الْمَاجِدُ', 'الْوَاحِدُ', 'الصَّمَدُ', 'الْقَادِرُ', 'الْمُقْتَدِرُ'],
  ['الْمُقَدِّمُ', 'الْمُؤَخِّرُ', 'الْأَوَّلُ', 'الْآخِرُ', 'الظَّاهِرُ', 'الْبَاطِنُ', 'الْوَالِي', 'الْمُتَعَالِي', 'الْبَرُّ'],
  ['التَّوَّابُ', 'الْمُنْتَقِمُ', 'الْعَفُوُّ', 'الرَّؤُوفُ', 'مَالِكُ الْمُلْكِ', 'ذُو الْجَلَالِ', 'وَالْإِكْرَامِ', 'الْمُقْسِطُ', 'الْجَامِعُ'],
  ['الْغَنِيُّ', 'الْمُغْنِي', 'الْمَانِعُ', 'الضَّارُّ', 'النَّافِعُ', 'النُّورُ', 'الْهَادِي', 'الْبَدِيعُ', 'الْبَاقِي'],
  ['', '', '', 'الْوَارِثُ', 'الرَّشِيدُ', 'الصَّبُورُ', '', '', ''],
];

// Без огласовок на второй строке: фатха над «каф» прижималась к «ра» первой строки и читалась как кясра.
const TITLE = ['القُرآن', 'الكريم'];

const COLUMNS = 9;
const GRID = { left: 62, top: 172, right: W - 62, bottom: H - 62 };
const STEP_X = (GRID.right - GRID.left) / COLUMNS;
const STEP_Y = (GRID.bottom - GRID.top) / NAMES.length;
const CUT_X = 27;
const CUT_Y = 21;

function dot(ctx: Ctx, x: number, y: number, radius: number) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  ctx.fill();
}

// Ячейка: прямоугольник со срезанными углами, между четырьмя соседними остаётся ромб.
function cell(ctx: Ctx, x: number, y: number, inset: number, wide = STEP_X) {
  const [w, h] = [wide / 2 - inset, STEP_Y / 2 - inset];
  const [cx, cy] = [CUT_X - inset * 0.35, CUT_Y - inset * 0.35];
  ctx.beginPath();
  for (const [px, py] of [[-w + cx, -h], [w - cx, -h], [w, -h + cy], [w, h - cy], [w - cx, h], [-w + cx, h], [-w, h - cy], [-w, -h + cy]]) ctx.lineTo(x + px, y + py);
  ctx.closePath();
}

function diamond(ctx: Ctx, x: number, y: number, rx: number, ry: number) {
  ctx.beginPath();
  ctx.moveTo(x, y - ry);
  ctx.lineTo(x + rx, y);
  ctx.lineTo(x, y + ry);
  ctx.lineTo(x - rx, y);
  ctx.closePath();
}

// Изогнутый лист, растёт вправо от начала координат.
function leaf(ctx: Ctx, length: number) {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(length * 0.1, -length * 0.42, length * 0.62, -length * 0.46, length, -length * 0.12);
  ctx.bezierCurveTo(length * 0.68, -length * 0.16, length * 0.42, length * 0.16, 0, 0);
  ctx.fill();
}

// Завитки в узорной ячейке: бутон в середине и по паре лоз с каждой стороны.
function arabesque(ctx: Ctx, x: number, y: number, size: number, palette: CoverPalette) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = ctx.fillStyle = palette.gold;
  ctx.lineWidth = size * 0.075;
  for (const sx of [1, -1]) for (const sy of [1, -1]) {
    ctx.save();
    ctx.scale(sx, sy);
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const angle = Math.PI + t * TAU * 0.95;
      const r = size * 0.27 * (1 - 0.62 * t);
      ctx.lineTo(size * 0.38 + r * Math.cos(angle), -size * 0.24 + r * Math.sin(angle));
    }
    ctx.stroke();
    dot(ctx, size * 0.42, -size * 0.24, size * 0.075);
    ctx.save();
    ctx.translate(size * 0.6, -size * 0.36);
    ctx.rotate(-0.5);
    leaf(ctx, size * 0.32);
    ctx.restore();
    ctx.save();
    ctx.translate(0, -size * 0.08);
    ctx.rotate(-1.25);
    leaf(ctx, size * 0.5);
    ctx.restore();
    ctx.restore();
  }
  ctx.fillStyle = palette.cream;
  diamond(ctx, 0, 0, size * 0.13, size * 0.17); ctx.fill();
  ctx.restore();
}

function ornamentCell(ctx: Ctx, x: number, y: number, palette: CoverPalette) {
  ctx.fillStyle = palette.gold;
  cell(ctx, x, y, 2.5); ctx.fill();
  ctx.fillStyle = palette.panel;
  cell(ctx, x, y, 6); ctx.fill();
  arabesque(ctx, x, y, 40, palette);
}

// Вписывает слово вместе с огласовками в рамку и ставит ровно по её центру.
function fitText(ctx: Ctx, text: string, x: number, y: number, width: number, height: number, size: number, font: string) {
  ctx.font = `700 ${size}px ${font}`;
  const ink = ctx.measureText(text);
  const [left, right, up, down] = [ink.actualBoundingBoxLeft, ink.actualBoundingBoxRight, ink.actualBoundingBoxAscent, ink.actualBoundingBoxDescent];
  const scale = Math.min(1, width / (left + right), height / (up + down));
  ctx.font = `700 ${size * scale}px ${font}`;
  ctx.fillText(text, x + ((left - right) / 2) * scale, y + ((up - down) / 2) * scale);
}

function names(ctx: Ctx, palette: CoverPalette, font: string) {
  NAMES.forEach((row, r) => row.forEach((name, c) => {
    // Первый столбец справа.
    const x = GRID.right - (c + 0.5) * STEP_X;
    const y = GRID.top + (r + 0.5) * STEP_Y;
    if (!name) { ornamentCell(ctx, x, y, palette); return; }
    ctx.fillStyle = palette.gold;
    cell(ctx, x, y, 2.5); ctx.fill();
    ctx.fillStyle = palette.cream;
    cell(ctx, x, y, 6.5); ctx.fill();
    ctx.strokeStyle = palette.gold;
    ctx.lineWidth = 1.2;
    cell(ctx, x, y, 10); ctx.stroke();
    ctx.fillStyle = palette.ink;
    fitText(ctx, name, x, y, STEP_X - 26, STEP_Y - 28, 40, font);
  }));
}

// Золотая вязь в ромбах между ячейками.
function lattice(ctx: Ctx, palette: CoverPalette) {
  for (let r = 0; r <= NAMES.length; r++) for (let c = 0; c <= COLUMNS; c++) {
    const [x, y] = [GRID.left + c * STEP_X, GRID.top + r * STEP_Y];
    ctx.strokeStyle = ctx.fillStyle = palette.gold;
    ctx.lineWidth = 2;
    diamond(ctx, x, y, 19, 14.5); ctx.stroke();
    diamond(ctx, x, y, 9.5, 7.5); ctx.fill();
    ctx.fillStyle = palette.panel;
    dot(ctx, x, y, 2.6);
  }
}

function header(ctx: Ctx, palette: CoverPalette, font: string) {
  const y = 112;
  const half = STEP_Y / 2;
  ctx.strokeStyle = palette.gold;
  ctx.lineWidth = 3;
  ctx.strokeRect(GRID.left, y - half - 4, GRID.right - GRID.left, STEP_Y + 8);
  for (const c of [0, 1, 7, 8]) ornamentCell(ctx, GRID.left + (c + 0.5) * STEP_X, y, palette);
  const wide = STEP_X * 5;
  ctx.fillStyle = palette.gold;
  cell(ctx, W / 2, y, 2.5, wide); ctx.fill();
  ctx.fillStyle = palette.panel;
  cell(ctx, W / 2, y, 6, wide); ctx.fill();
  ctx.fillStyle = palette.gold;
  fitText(ctx, HEADER, W / 2, y, wide - 60, STEP_Y - 16, 70, font);
}

// Восьмиугольник с вогнутыми сторонами.
function shield(ctx: Ctx, radius: number) {
  ctx.beginPath();
  for (let i = 0; i <= 8; i++) {
    const angle = (i / 8) * TAU + TAU / 16;
    const [x, y] = [radius * Math.cos(angle), radius * Math.sin(angle)];
    if (!i) { ctx.moveTo(x, y); continue; }
    const middle = angle - TAU / 16;
    ctx.quadraticCurveTo(radius * 0.84 * Math.cos(middle), radius * 0.84 * Math.sin(middle), x, y);
  }
  ctx.closePath();
}

function medallion(ctx: Ctx, palette: CoverPalette, font: string) {
  ctx.save();
  ctx.translate(W / 2, GRID.top + 6.5 * STEP_Y);
  const layers: [number, string][] = [[196, palette.panel], [190, palette.gold], [181, palette.panel], [174, palette.gold], [169, palette.cream]];
  for (const [radius, colour] of layers) { ctx.fillStyle = colour; shield(ctx, radius); ctx.fill(); }
  ctx.strokeStyle = palette.gold;
  ctx.lineWidth = 2;
  shield(ctx, 158); ctx.stroke();
  ctx.fillStyle = palette.ink;
  fitText(ctx, TITLE[0], 0, -64, 236, 138, 160, font);
  fitText(ctx, TITLE[1], 0, 76, 236, 118, 160, font);
  ctx.restore();
}

export function drawCover(ctx: Ctx, palette: CoverPalette, font: string) {
  ctx.fillStyle = palette.base;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = palette.gold;
  for (const [inset, line] of [[40, 2.5], [48, 5]]) {
    ctx.lineWidth = line;
    ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
  }
  ctx.fillStyle = palette.panel;
  ctx.fillRect(51, 51, W - 102, H - 102);
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.save();
  ctx.beginPath();
  ctx.rect(51, GRID.top - 12, W - 102, H - 51 - GRID.top + 12);
  ctx.clip();
  lattice(ctx, palette);
  ctx.restore();
  names(ctx, palette, font);
  header(ctx, palette, font);
  medallion(ctx, palette, font);
}

export function drawSpine(ctx: Ctx, palette: CoverPalette, font: string) {
  ctx.fillStyle = palette.base;
  ctx.fillRect(0, 0, 256, H);
  ctx.fillStyle = palette.gold;
  for (const centre of [-0.62, -0.31, 0, 0.31, 0.62]) {
    const y = H / 2 - (centre * H) / 2;
    for (const [shift, line] of [[-26, 5], [-16, 2], [14, 2], [21, 5]]) ctx.fillRect(40, y + shift, 176, line);
  }
  for (const y of [56, 68, H - 74, H - 60]) ctx.fillRect(40, y, 176, 4);
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  [-0.78, -0.465, -0.155, 0.155, 0.465, 0.78].forEach((centre) => {
    ctx.save();
    ctx.translate(128, H / 2 - (centre * H) / 2);
    const title = centre === 0.465;
    const layers: [number, string][] = [[80, palette.gold], [74, palette.panel], [68, palette.gold], [64, title ? palette.cream : palette.panel]];
    for (const [radius, colour] of layers) { ctx.fillStyle = colour; shield(ctx, radius); ctx.fill(); }
    if (title) {
      ctx.fillStyle = palette.ink;
      fitText(ctx, TITLE[0], 0, -20, 80, 42, 50, font);
      fitText(ctx, TITLE[1], 0, 24, 80, 42, 50, font);
    } else arabesque(ctx, 0, 0, 58, palette);
    ctx.restore();
  });
}
