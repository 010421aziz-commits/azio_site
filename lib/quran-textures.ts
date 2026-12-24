import * as THREE from 'three';
import { drawCover, drawSpine, type CoverPalette } from './quran-cover';
import { LEAVES, STOPS, type BookMaterials } from './quran-book';
import { PAGE_1, PAGE_2, PAGE_3, PAGE_4, PAGE_41, PAGE_42, PAGE_439, PAGE_440, PAGE_441, PAGE_442, PAGE_603, PAGE_604, type QuranPage } from './quran-text';

const W = 1024;
const H = 1460;

type Ctx = CanvasRenderingContext2D;
export type Fonts = { title: string; text: string; calligraphy: string };

// Постоянный «шум», чтобы кожа и бумага каждый раз были одинаковыми.
function random(seed: number) {
  let state = seed;
  return () => { state = (state * 16807) % 2147483647; return state / 2147483647; };
}

// Звезда хатам: два повёрнутых квадрата.
function khatam(ctx: Ctx, x: number, y: number, radius: number) {
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const angle = (i * Math.PI) / 8;
    const r = i % 2 ? radius * 0.765 : radius;
    ctx.lineTo(x + r * Math.cos(angle), y + r * Math.sin(angle));
  }
  ctx.closePath();
}

function petals(ctx: Ctx, x: number, y: number, inner: number, outer: number, count: number, fill = false) {
  for (let i = 0; i < count; i++) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((i * Math.PI * 2) / count);
    ctx.beginPath();
    ctx.moveTo(0, -inner);
    const side = ((outer - inner) * Math.PI) / count;
    ctx.bezierCurveTo(side * 1.3, -(inner + (outer - inner) * 0.35), side * 0.5, -(outer * 0.92), 0, -outer);
    ctx.bezierCurveTo(-side * 0.5, -(outer * 0.92), -side * 1.3, -(inner + (outer - inner) * 0.35), 0, -inner);
    if (fill) ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function band(ctx: Ctx, inset: number, size: number, draw: (x: number, y: number, size: number) => void) {
  const across = Math.round((W - inset * 2) / size);
  const down = Math.round((H - inset * 2) / size);
  const stepX = (W - inset * 2) / across;
  const stepY = (H - inset * 2) / down;
  for (let i = 0; i <= across; i++) { draw(inset + i * stepX, inset, size); draw(inset + i * stepX, H - inset, size); }
  for (let i = 1; i < down; i++) { draw(inset, inset + i * stepY, size); draw(W - inset, inset + i * stepY, size); }
}

// Зерно кожи: мелкие неровные бугорки поверх рисунка.
export function drawGrain(ctx: Ctx, strength: number) {
  const next = random(7);
  for (let i = 0; i < 26000; i++) {
    ctx.fillStyle = next() > 0.5 ? `rgba(255,255,255,${strength})` : `rgba(0,0,0,${strength})`;
    ctx.beginPath();
    ctx.ellipse(next() * W, next() * H, 1.5 + next() * 3.5, 1.5 + next() * 2.5, next() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

const PAPER = '#f6ecd2';
const BLUE = '#173f78';
const RED = '#8d2f2b';
const GOLD = '#b98a2c';
const LIGHT = '#e3bd62';
type Gutter = 'left' | 'right';

export function drawPaper(ctx: Ctx) {
  const next = random(11);
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);
  // Волокна бумаги.
  for (let i = 0; i < 5000; i++) {
    ctx.fillStyle = next() > 0.5 ? 'rgba(255,255,255,.16)' : 'rgba(150,110,50,.05)';
    ctx.fillRect(next() * W, next() * H, 2 + next() * 9, 1 + next());
  }
}

// К сгибу страница уходит в тень, к краю бумага чуть темнее. gutter: с какой стороны корешок.
export function drawShade(ctx: Ctx, gutter: Gutter) {
  const shade = ctx.createLinearGradient(gutter === 'left' ? 0 : W, 0, gutter === 'left' ? W : 0, 0);
  shade.addColorStop(0, 'rgba(60,34,8,.55)');
  shade.addColorStop(0.05, 'rgba(70,42,12,.3)');
  shade.addColorStop(0.16, 'rgba(90,58,20,.09)');
  shade.addColorStop(0.32, 'rgba(90,58,20,0)');
  shade.addColorStop(0.95, 'rgba(120,80,30,0)');
  shade.addColorStop(1, 'rgba(120,80,30,.14)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, W, H);
}

function drawFrame(ctx: Ctx) {
  ctx.fillStyle = BLUE;
  ctx.fillRect(52, 52, W - 104, H - 104);
  ctx.fillStyle = PAPER;
  ctx.fillRect(112, 112, W - 224, H - 224);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 5;
  ctx.strokeRect(52, 52, W - 104, H - 104);
  ctx.strokeRect(112, 112, W - 224, H - 224);
  band(ctx, 82, 50, (x, y, size) => rosette(ctx, x, y, size * 0.44, 8, 2.5));
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.strokeRect(124, 124, W - 248, H - 248);
}

function rosette(ctx: Ctx, x: number, y: number, radius: number, count: number, line: number, fill = RED) {
  ctx.strokeStyle = LIGHT;
  ctx.fillStyle = fill;
  ctx.lineWidth = line;
  petals(ctx, x, y, radius * 0.09, radius, count, true);
}

// Белые страницы перед Фатихой: тонкая золотая рамка, слева в центре Бисмиллях.
export function drawOpening(ctx: Ctx, fonts: Fonts, withBasmala: boolean) {
  ctx.fillStyle = 'rgba(255,255,255,.82)';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = ctx.fillStyle = '#b8923f';
  ctx.lineWidth = 4;
  ctx.strokeRect(92, 92, W - 184, H - 184);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(106, 106, W - 212, H - 212);
  if (!withBasmala) return;
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#1b1a17';
  ctx.font = `700 176px ${fonts.calligraphy}`;
  ctx.fillText('بِسْمِ اللَّهِ', W / 2, H / 2 - 122, W - 320);
  ctx.font = `700 132px ${fonts.calligraphy}`;
  ctx.fillText('الرَّحْمَٰنِ الرَّحِيمِ', W / 2, H / 2 + 122, W - 300);
}

const TITLE_HEIGHT = 112;
const BASMALA_HEIGHT = 88;

// Рамка и текст страницы. weight — толщина обводки букв.
export function drawPage(ctx: Ctx, fonts: Fonts, page: QuranPage, weight = 1) {
  drawFrame(ctx);
  ctx.direction = 'rtl';
  ctx.textBaseline = 'middle';
  let [left, top, bottom] = [148, 140, H - 146];
  if (page.opening) {
    // Первые две страницы: текст в центре богатой рамки.
    ctx.fillStyle = BLUE;
    ctx.fillRect(138, 138, W - 276, H - 276);
    for (const y of [138, H - 138]) for (const x of [138, W - 138]) {
      ctx.save();
      ctx.beginPath(); ctx.rect(138, 138, W - 276, H - 276); ctx.clip();
      rosette(ctx, x, y, 170, 24, 3);
      rosette(ctx, x, y, 84, 12, 3, GOLD);
      ctx.restore();
    }
    for (let y = 392; y <= H - 392; y += 84.5) for (const x of [178, W - 178]) rosette(ctx, x, y, 32, 8, 2.5);
    for (const x of [W / 2 - 130, W / 2, W / 2 + 130]) rosette(ctx, x, H - 226, x === W / 2 ? 66 : 44, 12, 3);
    [left, top, bottom] = [218, 324, H - 324];
    ctx.fillStyle = PAPER;
    ctx.strokeStyle = LIGHT;
    ctx.lineWidth = 7;
    ctx.fillRect(left, top, W - left * 2, bottom - top);
    ctx.strokeRect(left, top, W - left * 2, bottom - top);
    left += 26; top += 26; bottom -= 26;
  }

  // Лёгкая обводка: на маленьком экране тонкие линии букв иначе теряются.
  const write = (text: string, x: number, y: number) => {
    ctx.strokeStyle = ctx.fillStyle = '#17110a';
    ctx.lineWidth = weight;
    ctx.lineJoin = 'round';
    ctx.strokeText(text, x, y);
    ctx.fillText(text, x, y);
  };
  const heading = (text: string, y: number) => {
    if (!page.opening) {
      ctx.fillStyle = BLUE;
      ctx.fillRect(140, y + 4, W - 280, TITLE_HEIGHT - 14);
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 4;
      ctx.strokeRect(148, y + 12, W - 296, TITLE_HEIGHT - 30);
      for (const x of [204, W - 204]) rosette(ctx, x, y + 53, 35, 12, 3);
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f3dc9c';
    ctx.font = `700 ${page.opening ? 62 : 46}px ${fonts.title}`;
    ctx.fillText(text, W / 2, y + 60);
  };

  const digits = '٠١٢٣٤٥٦٧٨٩';
  const arabic = (value: number) => String(value).replace(/\d/g, (digit) => digits[+digit]);
  // Знак остановки ставится над последней буквой слова, как в печатном мусхафе; номер аята — отдельная розетка.
  type Token = { text: string; ayah?: number };
  const sections = page.sections.map((section) => ({
    ...section,
    tokens: section.ayahs.flatMap(([number, text]): Token[] => [...text.replace(/ (?=[\u06D6-\u06DC\u06DE\u06E9])/g, '').split(' ').map((word) => ({ text: word })), { text: '', ayah: number }]),
  }));
  const headers = sections.reduce((sum, { title, basmala }) => sum + (title && !page.opening ? TITLE_HEIGHT : 0) + (basmala ? BASMALA_HEIGHT : 0), 0);
  const right = W - left;
  const room = right - left;
  const available = bottom - top - headers;

  for (let size = 60; size >= 24; size--) {
    ctx.font = `400 ${size}px ${fonts.text}`;
    const gap = size * 0.24;
    const layout = sections.map(({ tokens }) => {
      const widths = tokens.map((token) => (token.ayah ? size * 1.12 : ctx.measureText(token.text).width));
      const lines: number[][] = [[]];
      let used = 0;
      tokens.forEach((token, index) => {
        // Розетка не отрывается от последнего слова аята.
        const need = widths[index] + (tokens[index + 1]?.ayah ? gap + widths[index + 1] : 0);
        if (!token.ayah && lines[lines.length - 1].length && used + gap + need > room) { lines.push([]); used = 0; }
        lines[lines.length - 1].push(index);
        used += widths[index] + (lines[lines.length - 1].length > 1 ? gap : 0);
      });
      return { widths, lines };
    });
    const count = layout.reduce((sum, { lines }) => sum + lines.length, 0);
    if (available / count < size * 1.72 && size > 24) continue;
    const lineHeight = Math.min(available / count, size * 2.3);
    let y = top + (available - lineHeight * count) / 2;
    sections.forEach(({ title, basmala, tokens }, part) => {
      if (title) {
        heading(title, page.opening ? 176 : y);
        if (!page.opening) y += TITLE_HEIGHT;
      }
      if (basmala) {
        ctx.textAlign = 'center';
        ctx.font = `400 ${Math.min(50, size * 1.15)}px ${fonts.text}`;
        write(basmala, W / 2, y + BASMALA_HEIGHT / 2);
        y += BASMALA_HEIGHT;
      }
      ctx.font = `400 ${size}px ${fonts.text}`;
      const { widths, lines } = layout[part];
      lines.forEach((line, row) => {
        const middle = y + lineHeight / 2;
        const total = line.reduce((sum, index) => sum + widths[index], 0);
        // Строки выровнены по обоим краям, как в печатном мусхафе.
        const loose = page.opening || row === lines.length - 1;
        const space = line.length > 1 ? Math.min((room - total) / (line.length - 1), gap * (loose ? 1.6 : 4)) : 0;
        let x = right - (room - total - space * (line.length - 1)) / 2;
        for (const index of line) {
          const token = tokens[index];
          if (token.ayah) {
            const cx = x - widths[index] / 2;
            ctx.strokeStyle = GOLD;
            ctx.fillStyle = '#f0d58c';
            ctx.lineWidth = 2;
            khatam(ctx, cx, middle, size * 0.5); ctx.fill(); ctx.stroke();
            ctx.fillStyle = BLUE;
            ctx.textAlign = 'center';
            ctx.font = `700 ${size * (token.ayah > 99 ? 0.4 : 0.5)}px ${fonts.title}`;
            ctx.fillText(arabic(token.ayah), cx, middle + size * 0.03);
            ctx.font = `400 ${size}px ${fonts.text}`;
          } else {
            ctx.textAlign = 'right';
            write(token.text, x, middle);
          }
          x -= widths[index] + space;
        }
        y += lineHeight;
      });
    });
    break;
  }
}

// Золочёный обрез: тонкие слои листов.
export function drawEdges(ctx: Ctx) {
  const next = random(23);
  ctx.fillStyle = '#c89b45';
  ctx.fillRect(0, 0, 64, 512);
  for (let y = 0; y < 512; y += 2) {
    const tone = next();
    ctx.fillStyle = tone > 0.55 ? `rgba(255,232,170,${0.15 + next() * 0.4})` : `rgba(82,50,10,${0.12 + next() * 0.42})`;
    ctx.fillRect(0, y, 64, 1 + next());
  }
}

// Какая страница на каком листе. Нечётные страницы справа, чётные слева, как в мединском мусхафе.
type Face = 'blank' | 'white' | 'basmala' | QuranPage;
export const LEFT_FACES: Face[] = [];
export const RIGHT_FACES: Face[] = [];
{
  const [, fatiha, kursi, yasin, last] = LEAVES;
  // Пустой лист, затем шесть белых страниц: справа чистая, слева Бисмиллях.
  LEFT_FACES.push('blank', 'basmala', 'basmala', 'basmala');
  RIGHT_FACES.push('white', 'white', 'white');
  for (let leaf = fatiha; leaf <= last; leaf++) LEFT_FACES[leaf] = leaf < yasin ? PAGE_4 : PAGE_442;
  for (let leaf = fatiha; leaf < last; leaf++) RIGHT_FACES[leaf] = leaf < yasin ? PAGE_3 : PAGE_441;
  const spreads: [number, QuranPage, QuranPage][] = [[fatiha, PAGE_1, PAGE_2], [kursi, PAGE_41, PAGE_42], [yasin, PAGE_439, PAGE_440], [last, PAGE_603, PAGE_604]];
  for (const [leaf, right, left] of spreads) { RIGHT_FACES[leaf - 1] = right; LEFT_FACES[leaf] = left; }
}

export function createBookMaterials(fonts: Fonts, anisotropy: number, small: boolean) {
  const textures: THREE.Texture[] = [];
  let disposed = false;
  const canvas = (width: number, height: number, draw: (ctx: Ctx) => void, scale = 1) => {
    const element = document.createElement('canvas');
    element.width = Math.round(width * scale);
    element.height = Math.round(height * scale);
    const ctx = element.getContext('2d');
    if (!ctx) throw new Error('2D canvas is not available');
    ctx.scale(scale, scale);
    draw(ctx);
    return element;
  };
  const texture = (element: HTMLCanvasElement, isColor = true) => {
    const result = new THREE.CanvasTexture(element);
    if (isColor) result.colorSpace = THREE.SRGBColorSpace;
    result.anisotropy = anisotropy;
    textures.push(result);
    return result;
  };
  const paint = (width: number, height: number, draw: (ctx: Ctx) => void, isColor = true, scale = 1) => texture(canvas(width, height, draw, scale), isColor);

  // Кожа матовая с мягким блеском, золотое тиснение блестит. G — шероховатость, B — металл.
  const colour: CoverPalette = { base: '#0f3d30', panel: '#08251d', cream: '#ece1c4', gold: '#dcae52', ink: '#a06c1c' };
  const surface: CoverPalette = { base: 'rgb(0,140,0)', panel: 'rgb(0,150,0)', cream: 'rgb(0,125,0)', gold: 'rgb(0,92,140)', ink: 'rgb(0,96,110)' };
  // Светлее — выше: ячейки и золото выпуклые, поля между ними утоплены.
  const relief: CoverPalette = { base: '#787878', panel: '#5c5c5c', cream: '#949494', gold: '#a8a8a8', ink: '#bcbcbc' };
  type Draw = (ctx: Ctx, palette: CoverPalette) => void;
  // Три слоя кожи: цвет, блеск, рельеф. На большом экране цвет чётче, чтобы имена читались.
  const layers = (width: number, draw: Draw) => [
    paint(width, H, (ctx) => { draw(ctx, colour); drawGrain(ctx, 0.03); }, true, small ? 1 : 1.5),
    paint(width, H, (ctx) => draw(ctx, surface), false),
    paint(width, H, (ctx) => { draw(ctx, relief); drawGrain(ctx, 0.05); }, false),
  ];
  const leather = ([map, finish, bump]: THREE.Texture[], side: THREE.Side = THREE.FrontSide) => new THREE.MeshPhysicalMaterial({
    map,
    roughnessMap: finish,
    metalnessMap: finish,
    roughness: 1,
    metalness: 1,
    bumpMap: bump,
    bumpScale: 2.2,
    side,
    clearcoat: 0.18,
    clearcoatRoughness: 0.5,
  });

  // Страницы сначала чистые, рисунок и текст появляются через loadPages, пока книга ещё закрыта.
  const scale = small ? 0.68 : 0.85;
  const paper = canvas(W, H, drawPaper, scale);
  const blank = texture(paper);
  const pages = new Map<string, { face: Face; gutter: Gutter; material: THREE.MeshStandardMaterial }>();
  const names = new Map<Face, number>();
  const material = (face: Face, gutter: Gutter) => {
    if (!names.has(face)) names.set(face, names.size);
    const key = `${names.get(face)}-${gutter}`;
    let entry = pages.get(key);
    if (!entry) {
      entry = { face, gutter, material: new THREE.MeshStandardMaterial({ map: blank, roughness: 0.88, metalness: 0 }) };
      pages.set(key, entry);
    }
    return entry.material;
  };
  const left = LEFT_FACES.map((face) => material(face, 'right'));
  const right = RIGHT_FACES.map((face) => material(face, 'left'));

  const loadPages = async (upload: (texture: THREE.Texture) => void) => {
    // Сначала то, что увидят первым: Бисмиллях, Фатиха, Ясин.
    const first = [...LEFT_FACES.slice(0, LEAVES[STOPS.fatiha] + 1), ...RIGHT_FACES.slice(0, LEAVES[STOPS.fatiha]), LEFT_FACES[LEAVES[STOPS.yasin]], RIGHT_FACES[LEAVES[STOPS.yasin] - 1]];
    const queue = [...pages.values()].sort((a, b) => Number(first.includes(b.face)) - Number(first.includes(a.face)));
    for (const { face, gutter, material: target } of queue) {
      // Пауза между страницами, чтобы сайт не замирал на телефоне.
      await new Promise((resolve) => setTimeout(resolve, 0));
      if (disposed) return;
      const map = texture(canvas(W, H, (ctx) => {
        ctx.drawImage(paper, 0, 0, W, H);
        if (typeof face !== 'string') drawPage(ctx, fonts, face, small ? 2.4 : 1);
        else if (face !== 'blank') drawOpening(ctx, fonts, face === 'basmala');
        drawShade(ctx, gutter);
      }, scale));
      upload(map);
      target.map = map;
    }
  };

  const front = layers(W, (ctx, palette) => drawCover(ctx, palette, fonts.title));
  // Сзади та же обложка. Деталь там зеркальная, поэтому рисунок разворачиваем, чтобы имена читались правильно.
  const back = front.map((map) => {
    const mirrored = map.clone();
    mirrored.repeat.x = -1;
    mirrored.offset.x = 1;
    textures.push(mirrored);
    return mirrored;
  });
  const covers = {
    coverFront: leather(front),
    coverBack: leather(back),
    spine: leather(layers(256, (ctx, palette) => drawSpine(ctx, palette, fonts.title)), THREE.DoubleSide),
    coverPlain: new THREE.MeshStandardMaterial({ color: '#0a2a21', roughness: 0.6 }),
    endpaper: new THREE.MeshStandardMaterial({ color: '#7a2a26', roughness: 0.85 }),
    paperBack: new THREE.MeshStandardMaterial({ color: PAPER, roughness: 0.88, side: THREE.BackSide }),
    edges: new THREE.MeshStandardMaterial({ map: paint(64, 512, drawEdges), roughness: 0.42, metalness: 0.5, side: THREE.DoubleSide }),
    ribbon: new THREE.MeshPhysicalMaterial({ color: '#8f1f24', roughness: 0.5, sheen: 1, sheenColor: new THREE.Color('#ff9d8a'), sheenRoughness: 0.4, side: THREE.DoubleSide }),
  };
  const materials: BookMaterials = { ...covers, leftPage: (leaf) => left[leaf], rightPage: (leaf) => right[leaf] };
  const dispose = () => {
    disposed = true;
    textures.forEach((item) => item.dispose());
    [...Object.values(covers), ...left, ...right].forEach((item) => item.dispose());
  };
  return { materials, loadPages, dispose };
}
