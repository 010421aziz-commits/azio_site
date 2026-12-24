import * as THREE from 'three';

// Модель мусхафа в разрезе: x вбок, z к зрителю, y вдоль корешка.
// A — сгиб задней обложки (0, 0). Корешок длиной depth идёт от A к сгибу передней обложки B
// и при раскрытии ложится. Каждая страница выходит из корешка и плавно загибается на свою сторону,
// поэтому у раскрытой книги сами получаются толщина, изгиб к сгибу и скошенный край.
export const BOOK = { width: 1.5, height: 2.14, depth: 0.5, board: 0.045 };
const SEGMENTS = 30;
const LAYERS = 5;
const OVERHANG = 0.05;

// Листы, которые можно перевернуть: 4 белых в начале, затем по отрезкам между остановками.
const OPENING = 4;
const LEGS = [8, 9, 9];
export const STOPS = { closed: -1, basmala: 0, fatiha: 1, kursi: 2, yasin: 3, last: 4 };
const STARTS = LEGS.reduce((list, count) => [...list, list[list.length - 1] + count], [OPENING]);
const SHEETS = STARTS[STARTS.length - 1];
// Где в толще книги лежит каждая остановка: Ясин посередине, последняя страница почти у задней обложки.
const DEPTHS = [0.968, 0.82, 0.5, 0.02];
const fractionAt = (leaf: number) => {
  if (leaf <= OPENING) return 1 - ((1 - DEPTHS[0]) * leaf) / OPENING;
  const leg = STARTS.findIndex((start, i) => i < LEGS.length && leaf <= start + LEGS[i]);
  return DEPTHS[leg] + ((DEPTHS[leg + 1] - DEPTHS[leg]) * (leaf - STARTS[leg])) / LEGS[leg];
};
const LAG = 0.1; // следующий лист отстаёт от предыдущего
// Сколько листов перевёрнуто на каждой остановке: слева лежит лист LEAVES[i], справа оборот предыдущего.
export const LEAVES = [2, ...STARTS];

export type BookMaterials = {
  coverFront: THREE.Material;
  coverBack: THREE.Material;
  coverPlain: THREE.Material;
  endpaper: THREE.Material;
  spine: THREE.Material;
  edges: THREE.Material;
  paperBack: THREE.Material; // изнанка верхнего листа, видна сзади у самого края
  ribbon: THREE.Material;
  leftPage: (leaf: number) => THREE.Material;  // лицо листа, видно слева
  rightPage: (leaf: number) => THREE.Material; // оборот листа, видно справа
};

export const smooth = (value: number) => { const t = Math.min(1, Math.max(0, value)); return t * t * (3 - 2 * t); };

type Pose = { spine: number; cover: number };
type Curve = { x: Float32Array; z: Float32Array; angle: Float32Array };
const newCurve = (): Curve => ({ x: new Float32Array(SEGMENTS + 1), z: new Float32Array(SEGMENTS + 1), angle: new Float32Array(SEGMENTS + 1) });

// Изгиб в сгибе короткий, поэтому точки у корешка стоят чаще.
const stops = Float32Array.from({ length: SEGMENTS + 1 }, (_, i) => BOOK.width * (i / SEGMENTS) ** 1.7);

// fraction: место страницы в толще книги (0 у задней обложки, 1 у передней); turn: 0 лежит слева, 1 справа.
function bend(curve: Curve, fraction: number, turn: number, pose: Pose) {
  const { depth, width } = BOOK;
  const start = pose.spine + Math.PI / 2;
  const leftRadius = fraction * depth;
  const rightRadius = (1 - fraction) * depth;
  const leftArc = leftRadius * (Math.PI - start);
  const rightArc = rightRadius * Math.abs(start - pose.cover);
  let x = fraction * depth * Math.cos(pose.spine);
  let z = fraction * depth * Math.sin(pose.spine);
  const lag = 0.85 * Math.sin(Math.PI * turn);
  const at = (s: number) => {
    const left = start + (Math.PI - start) * (leftArc > 1e-5 ? Math.min(1, s / leftArc) : 1);
    const right = start + (pose.cover - start) * (rightArc > 1e-5 ? Math.min(1, s / rightArc) : 1);
    return Math.min(Math.PI, left + (right - left) * turn + lag * (s / width));
  };
  for (let i = 0; i <= SEGMENTS; i++) {
    if (i > 0) {
      const steps = 4;
      const step = (stops[i] - stops[i - 1]) / steps;
      for (let k = 0; k < steps; k++) {
        const angle = at(stops[i - 1] + (k + 0.5) * step);
        x += Math.cos(angle) * step;
        z += Math.sin(angle) * step;
      }
    }
    curve.x[i] = x;
    curve.z[i] = z;
    curve.angle[i] = at(stops[i]);
  }
}

const dynamic = (size: number) => new THREE.BufferAttribute(new Float32Array(size * 3), 3).setUsage(THREE.DynamicDrawUsage);

// Сетка rows × columns; draw(row, column) задаёт вершины при каждом обновлении.
function grid(rows: number, columns: number, uv: (row: number, column: number) => [number, number], flip: boolean) {
  const geometry = new THREE.BufferGeometry();
  const uvs = new Float32Array(rows * columns * 2);
  const index: number[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < columns; c++) {
    uvs.set(uv(r, c), (r * columns + c) * 2);
    if (r < rows - 1 && c < columns - 1) {
      const a = r * columns + c;
      const [b, d, e] = [a + 1, a + columns, a + columns + 1];
      if (flip) index.push(a, d, b, b, d, e); else index.push(a, b, d, b, e, d);
    }
  }
  geometry.setAttribute('position', dynamic(rows * columns));
  geometry.setAttribute('normal', dynamic(rows * columns));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  return geometry;
}
const attributes = (geometry: THREE.BufferGeometry) => ({ position: geometry.getAttribute('position') as THREE.BufferAttribute, normal: geometry.getAttribute('normal') as THREE.BufferAttribute });

// Поверхность страницы: лицевая видна, когда лист лежит слева, обратная — когда справа.
function createPage(front: boolean) {
  const geometry = grid(SEGMENTS + 1, 2, (row, side) => [front ? 1 - stops[row] / BOOK.width : stops[row] / BOOK.width, side], !front);
  const { position, normal } = attributes(geometry);
  const sign = front ? 1 : -1;
  const update = (curve: Curve) => {
    for (let i = 0; i <= SEGMENTS; i++) for (let side = 0; side < 2; side++) {
      const vertex = i * 2 + side;
      position.setXYZ(vertex, curve.x[i], (side - 0.5) * BOOK.height, curve.z[i]);
      normal.setXYZ(vertex, sign * Math.sin(curve.angle[i]), 0, -sign * Math.cos(curve.angle[i]));
    }
    position.needsUpdate = normal.needsUpdate = true;
  };
  return { geometry, update };
}

// Толща страниц между двумя листами: верхний лист, передний обрез, верхний и нижний обрезы.
function createBlock(isLeft: boolean, page: THREE.Material, edges: THREE.Material, paperBack: THREE.Material) {
  const group = new THREE.Group();
  const surface = createPage(isLeft);
  const top = new THREE.Mesh(surface.geometry, page);
  const fore = grid(LAYERS + 1, 2, () => [0, 0], isLeft);
  const head = [0, 1].map((side) => grid(LAYERS + 1, SEGMENTS + 1, () => [0, 0], isLeft === (side === 0)));
  const curves = Array.from({ length: LAYERS + 1 }, newCurve);
  group.add(top, new THREE.Mesh(surface.geometry, paperBack), new THREE.Mesh(fore, edges), ...head.map((geometry) => new THREE.Mesh(geometry, edges)));

  const update = (from: number, to: number, pose: Pose) => {
    group.visible = Math.abs(to - from) > 0.002;
    if (!group.visible) return;
    // Последний слой — видимая страница.
    curves.forEach((curve, layer) => bend(curve, from + ((to - from) * layer) / LAYERS, isLeft ? 0 : 1, pose));
    surface.update(curves[LAYERS]);
    const f = attributes(fore);
    const foreUV = fore.getAttribute('uv') as THREE.BufferAttribute;
    curves.forEach((curve, layer) => {
      const fraction = from + ((to - from) * layer) / LAYERS;
      const angle = curve.angle[SEGMENTS];
      for (let side = 0; side < 2; side++) {
        const vertex = layer * 2 + side;
        f.position.setXYZ(vertex, curve.x[SEGMENTS], (side - 0.5) * BOOK.height, curve.z[SEGMENTS]);
        f.normal.setXYZ(vertex, Math.cos(angle), 0, Math.sin(angle));
        foreUV.setXY(vertex, side, fraction);
      }
      head.forEach((geometry, side) => {
        const h = attributes(geometry);
        const uv = geometry.getAttribute('uv') as THREE.BufferAttribute;
        for (let i = 0; i <= SEGMENTS; i++) {
          const vertex = layer * (SEGMENTS + 1) + i;
          h.position.setXYZ(vertex, curve.x[i], (side - 0.5) * BOOK.height, curve.z[i]);
          h.normal.setXYZ(vertex, 0, side ? 1 : -1, 0);
          uv.setXY(vertex, stops[i] / BOOK.width, fraction);
        }
      });
    });
    for (const geometry of [fore, ...head]) for (const name of ['position', 'normal', 'uv']) geometry.getAttribute(name).needsUpdate = true;
  };
  return { group, top, update };
}

// Обложка с закруглёнными углами и фаской.
function createBoard(outside: THREE.Material, plain: THREE.Material, endpaper: THREE.Material) {
  const width = BOOK.width + OVERHANG;
  const height = BOOK.height + OVERHANG * 2;
  const bevel = 0.014;
  const radius = 0.07;
  const outline = (inset: number) => {
    const [left, right, bottom, top] = [-width + inset, -inset, -height / 2 + inset, height / 2 - inset];
    const r = radius - inset;
    const shape = new THREE.Shape();
    shape.moveTo(right, bottom);
    shape.lineTo(right, top);
    shape.lineTo(left + r, top);
    shape.absarc(left + r, top - r, r, Math.PI / 2, Math.PI, false);
    shape.lineTo(left, bottom + r);
    shape.absarc(left + r, bottom + r, r, Math.PI, Math.PI * 1.5, false);
    return shape;
  };
  const unwrap = (geometry: THREE.BufferGeometry) => {
    const position = geometry.getAttribute('position');
    const uv = geometry.getAttribute('uv') as THREE.BufferAttribute;
    for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) / width + 1, position.getY(i) / height + 0.5);
    return geometry;
  };
  const group = new THREE.Group();
  const solid = new THREE.ExtrudeGeometry(outline(bevel), { depth: BOOK.board - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 10 });
  const body = new THREE.Mesh(unwrap(solid), [outside, plain]);
  body.position.z = bevel;
  // Форзац приклеен изнутри.
  const lining = new THREE.Mesh(unwrap(new THREE.ShapeGeometry(outline(0.035), 10)), endpaper);
  lining.rotation.y = Math.PI;
  lining.position.set(-width, 0, -0.001);
  group.add(body, lining);
  return group;
}

function createSpine(material: THREE.Material) {
  const { depth, height, board } = BOOK;
  const columns = 40;
  const rows = 16;
  const bands = [-0.62, -0.31, 0, 0.31, 0.62];
  const geometry = new THREE.PlaneGeometry(1, 1, rows, columns);
  const position = geometry.getAttribute('position');
  for (let i = 0; i < position.count; i++) {
    const across = 0.5 - position.getX(i); // лицом наружу, от страниц
    const along = position.getY(i) * 2;
    // Выпуклый корешок с рельефными поясками.
    const band = Math.max(...bands.map((center) => Math.exp(-(((along - center) / 0.022) ** 2))));
    const arch = Math.sin(Math.PI * across);
    position.setXYZ(i, -board + across * (depth + board * 2), (along / 2) * (height + OVERHANG * 2), -(0.012 + arch * 0.045 + band * 0.008 * Math.sqrt(arch)));
  }
  geometry.computeVertexNormals();
  return new THREE.Mesh(geometry, material);
}

export function buildBook(materials: BookMaterials) {
  const book = new THREE.Group();
  const back = createBoard(materials.coverBack, materials.coverPlain, materials.endpaper);
  // Задняя обложка — та же деталь, повёрнутая наружной стороной вниз.
  back.scale.z = -1;
  const front = createBoard(materials.coverFront, materials.coverPlain, materials.endpaper);
  const spine = createSpine(materials.spine);
  const leftBlock = createBlock(true, materials.leftPage(0), materials.edges, materials.paperBack);
  const rightBlock = createBlock(false, materials.rightPage(0), materials.edges, materials.paperBack);
  book.add(back, front, spine, leftBlock.group, rightBlock.group);

  const sheets = Array.from({ length: SHEETS }, (_, index) => {
    const a = createPage(true);
    const b = createPage(false);
    const group = new THREE.Group();
    group.add(new THREE.Mesh(a.geometry, materials.leftPage(index)), new THREE.Mesh(b.geometry, materials.rightPage(index)));
    book.add(group);
    return { index, group, a, b };
  });

  // Лента-закладка выходит из сгиба и свисает снизу.
  const ribbonGeometry = new THREE.PlaneGeometry(0.075, 1, 1, 14);
  const ribbon = new THREE.Mesh(ribbonGeometry, materials.ribbon);
  book.add(ribbon);
  const poseRibbon = (pose: Pose, time: number) => {
    const position = ribbonGeometry.getAttribute('position');
    const x = fractionAt(LEAVES[STOPS.yasin]) * BOOK.depth * Math.cos(pose.spine) - 0.06 * Math.sin(pose.spine);
    const z = fractionAt(LEAVES[STOPS.yasin]) * BOOK.depth * Math.sin(pose.spine) + 0.05 * Math.cos(pose.spine);
    for (let i = 0; i < position.count; i++) {
      const t = Math.floor(i / 2) / 14;
      const side = i % 2 ? 0.5 : -0.5;
      const hang = Math.max(0, t - 0.2) / 0.8;
      const sway = Math.sin(time * 1.3 + t * 3) * 0.02 * hang;
      position.setXYZ(i, x + side * 0.075 + sway + hang * 0.05, -BOOK.height / 2 + 0.12 - t * 0.56 + (i > 27 && side > 0 ? 0.035 : 0), z + Math.sin(t * 4) * 0.03 * hang);
    }
    position.needsUpdate = true;
    ribbonGeometry.computeVertexNormals();
  };

  book.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    object.castShadow = object.receiveShadow = true;
    object.frustumCulled = false;
  });

  const curve = newCurve();
  // Состояние книги: насколько открыта обложка и насколько перевёрнут каждый лист.
  let open = 0;
  const turns = new Float32Array(SHEETS);

  // Движение к остановке. Листы идут один за другим без задержек на промежуточных местах,
  // и направление можно сменить на ходу. Возвращает, насколько сейчас подняты страницы (0…1).
  const advance = (stop: number, delta: number, instant = false) => {
    const target = stop < 0 ? 0 : LEAVES[stop];
    if (instant) {
      open = stop < 0 ? 0 : 1;
      for (let i = 0; i < SHEETS; i++) turns[i] = i < target ? 1 : 0;
      return 0;
    }
    const closing = stop < 0;
    const step = delta / (closing ? 0.55 : 1.1);
    for (let i = 0; i < target; i++) if (turns[i] < 1 && (i ? turns[i - 1] >= LAG : open >= 0.32)) turns[i] = Math.min(1, turns[i] + step);
    for (let i = SHEETS - 1; i >= target; i--) if (turns[i] > 0 && (i === SHEETS - 1 || turns[i + 1] <= 1 - LAG)) turns[i] = Math.max(0, turns[i] - step);
    if (!closing) open = Math.min(1, open + delta / 2);
    else if (turns[0] <= 0) open = Math.max(0, open - delta / 1.6);
    return turns.reduce((lift, turn) => Math.max(lift, Math.sin(Math.PI * turn)), 0);
  };

  const setPose = (time = 0) => {
    const pose: Pose = { spine: (Math.PI / 2) * (1 - smooth((open - 0.05) / 0.75)), cover: Math.PI * (1 - smooth(open / 0.6)) };
    let gone = 0;
    let landed = 0;
    for (const { index, group, a, b } of sheets) {
      const turn = smooth(turns[index]);
      if (turn > 0) gone = index + 1;
      if (turn >= 1) landed = index + 1;
      group.visible = turn > 0 && turn < 1;
      if (!group.visible) continue;
      bend(curve, fractionAt(index + 0.5), turn, pose);
      a.update(curve);
      b.update(curve);
    }
    leftBlock.top.material = materials.leftPage(gone);
    leftBlock.update(0, fractionAt(gone), pose);
    if (landed) rightBlock.top.material = materials.rightPage(landed - 1);
    rightBlock.update(1, fractionAt(landed), pose);

    spine.rotation.y = -pose.spine;
    front.position.set(BOOK.depth * Math.cos(pose.spine), 0, BOOK.depth * Math.sin(pose.spine));
    front.rotation.y = Math.PI - pose.cover;
    poseRibbon(pose, time);
  };
  setPose();
  return { book, advance, setPose, getOpen: () => open };
}
