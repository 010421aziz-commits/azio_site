'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createGestures } from '@/lib/book-gestures';
import { createZoom } from '@/lib/book-zoom';
import { BOOK, STOPS, buildBook, smooth } from '@/lib/quran-book';
import { createBookMaterials } from '@/lib/quran-textures';

const FOV = 32;

function glowTexture() {
  const element = document.createElement('canvas');
  element.width = element.height = 256;
  const ctx = element.getContext('2d')!;
  const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  gradient.addColorStop(0, 'rgba(255,214,130,1)');
  gradient.addColorStop(0.35, 'rgba(226,170,70,.35)');
  gradient.addColorStop(1, 'rgba(226,170,70,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(element);
}

export default function QuranScene({ open, still, onReady, onFail, onUse, onZoom }: { open: boolean; still: boolean; onReady: () => void; onFail: () => void; onUse: () => void; onZoom: (zoomed: boolean) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const openRef = useRef(open);
  const callbacks = useRef({ onReady, onFail, onUse, onZoom });
  useEffect(() => { openRef.current = open; callbacks.current = { onReady, onFail, onUse, onZoom }; });

  useEffect(() => {
    const container = host.current;
    if (!container) return;
    let cancelled = false;
    let cleanup = () => {};

    const start = async () => {
      // Арабский шрифт должен загрузиться до того, как им напишут на обложке и страницах.
      const styles = getComputedStyle(document.documentElement);
      const fonts = { title: styles.getPropertyValue('--font-amiri').trim() || 'serif', text: styles.getPropertyValue('--font-amiri-quran').trim() || 'serif', calligraphy: styles.getPropertyValue('--font-ruqaa').trim() || 'serif' };
      await Promise.all([document.fonts.load(`700 60px ${fonts.title}`, 'القرآن'), document.fonts.load(`400 60px ${fonts.text}`, 'ٱلْقُرْءَانِ'), document.fonts.load(`700 60px ${fonts.calligraphy}`, 'بسم الله')]).catch(() => undefined);
      if (cancelled) return;

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      cleanup = () => { renderer.dispose(); renderer.domElement.remove(); };
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.domElement.style.cssText = 'display:block;width:100%;height:100%';
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      const room = new RoomEnvironment();
      const environment = pmrem.fromScene(room, 0.04);
      scene.environment = environment.texture;
      scene.environmentIntensity = 0.38;
      room.dispose();
      pmrem.dispose();

      const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
      const key = new THREE.DirectionalLight('#ffe6bd', 2.9);
      key.position.set(-2.5, 3.5, 5);
      key.castShadow = true;
      key.shadow.mapSize.setScalar(window.innerWidth < 768 ? 1024 : 2048);
      Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 2.2, bottom: -2.2, near: 1, far: 13 });
      key.shadow.radius = 5;
      key.shadow.normalBias = 0.02;
      const rim = new THREE.DirectionalLight('#5f8fe8', 1.6);
      rim.position.set(4, 1, -1);
      const pageLight = new THREE.PointLight('#ffcf7a', 0, 8);
      pageLight.position.set(0, 0.2, 1.7);
      scene.add(key, rim, pageLight);

      const { materials, loadPages, dispose: disposeMaterials } = createBookMaterials(fonts, Math.min(8, renderer.capabilities.getMaxAnisotropy()), window.innerWidth < 768);
      const { book, advance, setPose, getOpen } = buildBook(materials);
      const rig = new THREE.Group();
      rig.add(book);
      scene.add(rig);

      const glowMap = glowTexture();
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
      glow.position.z = -1.6;
      scene.add(glow);

      const dustCount = window.innerWidth < 768 ? 45 : 110;
      const dustPositions = new Float32Array(dustCount * 3);
      for (let i = 0; i < dustCount; i++) dustPositions.set([(Math.random() - 0.5) * 7, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 3], i * 3);
      const dustGeometry = new THREE.BufferGeometry();
      dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
      const dust = new THREE.Points(dustGeometry, new THREE.PointsMaterial({ map: glowMap, color: '#ffd98a', size: 0.05, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.7 }));
      scene.add(dust);

      let distanceClosed = 8;
      let distanceOpen = 8;
      const frameBox = { width: 1, height: 1, x: 0, y: 0 };
      let zoom: ReturnType<typeof createZoom> | null = null;
      // Приближение показывает часть того же кадра крупнее, поэтому книга не искажается.
      const applyView = () => {
        const { scale, x, y } = zoom?.view ?? { scale: 1, x: 0, y: 0 };
        const { width, height } = frameBox;
        camera.setViewOffset(width, height, frameBox.x - x / scale, frameBox.y - y / scale, width / scale, height / scale);
      };
      const resize = () => {
        const width = container.clientWidth;
        const height = container.clientHeight;
        if (!width || !height) return;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        // Книга занимает свою часть экрана: справа на компьютере, сверху на телефоне. Текст рядом, не поверх.
        const wide = window.matchMedia('(min-width: 1024px)').matches;
        const area = wide ? { x: 0.735, y: 0.53, w: 0.51, h: 0.84 } : height < 720 ? { x: 0.5, y: 0.29, w: 0.84, h: 0.35 } : { x: 0.5, y: 0.31, w: 0.96, h: 0.43 };
        Object.assign(frameBox, { width, height, x: (0.5 - area.x) * width, y: (0.5 - area.y) * height });
        zoom?.reset();
        applyView();
        const visible = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
        const fit = (w: number, h: number) => Math.max(h / (visible * area.h), w / (visible * camera.aspect * area.w)) + 0.5;
        distanceClosed = fit(BOOK.width * 1.15, BOOK.height * (wide ? 1.04 : 1.12));
        distanceOpen = fit(BOOK.width * 2 + BOOK.depth + 0.12, BOOK.height);
      };
      resize();
      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(container);

      const pointer = { x: 0, y: 0 };
      const onPointer = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') return;
        pointer.x = event.clientX / window.innerWidth - 0.5;
        pointer.y = event.clientY / window.innerHeight - 0.5;
      };
      window.addEventListener('pointermove', onPointer);

      // Рукой книга листается по порядку: закрыта, Бисмиллях, Фатиха, аят аль-Курси, Ясин, последняя страница.
      // Прокрутка вниз открывает её сразу на Ясин.
      let stop: number = openRef.current ? STOPS.yasin : STOPS.closed;
      const first = () => (openRef.current ? STOPS.basmala : STOPS.closed);
      const gestures = createGestures(container, {
        // Закрытую книгу назад листать некуда, она просто крутится.
        canFlip: (direction) => stop !== STOPS.closed || direction === 1,
        flip: (direction) => { stop = Math.max(first(), Math.min(STOPS.last, stop + direction)); },
        onUse: () => { if (openRef.current) callbacks.current.onUse(); },
      });

      zoom = createZoom(container, (zoomed) => { callbacks.current.onZoom(zoomed); if (zoomed && openRef.current) callbacks.current.onUse(); });

      let frame = 0;
      let last = 0;
      let time = 0;
      // Если листнули раньше, чем книга загрузилась, она всё равно откроется на глазах.
      if (openRef.current && window.scrollY > window.innerHeight) advance(stop, 0, true);
      let lift = 0;
      let wasOpen = openRef.current;
      let shown = still ? 1 : 0;
      let slowFrames = 0;
      let frames = 0;
      const look = { x: 0, y: 0 };

      const render = (now: number) => {
        frame = requestAnimationFrame(render);
        const raw = last ? (now - last) / 1000 : 0.016;
        const delta = Math.min(raw, 0.05);
        last = now;
        time += delta;
        // На слабом устройстве один раз снижаем чёткость, чтобы движение осталось плавным.
        if (frames < 40) {
          frames++;
          if (raw > 0.034) slowFrames++;
          if (frames === 40 && slowFrames > 20) { renderer.setPixelRatio(1); resize(); }
        }

        const isOpen = openRef.current;
        if (isOpen !== wasOpen) {
          wasOpen = isOpen;
          stop = isOpen ? STOPS.yasin : STOPS.closed;
          gestures.toFront();
          zoom?.reset();
        }
        const raised = advance(stop, delta, still);
        lift += (raised - lift) * Math.min(1, delta * 3);
        const progress = getOpen();
        gestures.update(delta);
        zoom?.update(delta);
        applyView();
        shown = Math.min(1, shown + delta / 1.6);
        look.x += (pointer.x - look.x) * Math.min(1, delta * 3);
        look.y += (pointer.y - look.y) * Math.min(1, delta * 3);

        setPose(time * (still ? 0 : 1));
        const eased = smooth(progress);
        // Камера отъезжает вместе с обложкой, чтобы раскрывающиеся страницы не выходили за край экрана.
        const framing = smooth(progress / 0.55);
        const arrival = smooth(shown);
        const sway = still ? 0 : 1;
        // Закрытая книга стоит вполоборота, раскрытая разворачивается к зрителю.
        rig.rotation.x = -0.18 - 0.3 * eased + look.y * 0.12 * sway + gestures.spin.tilt;
        rig.rotation.y = (0.52 + Math.sin(time * 0.5) * 0.09 * sway) * (1 - eased) + look.x * 0.22 * sway + (1 - arrival) * 0.5 + gestures.spin.yaw;
        rig.position.y = Math.sin(time * 0.9) * 0.04 * sway - (1 - arrival) * 0.45;
        book.position.x = (BOOK.width / 2) * (1 - framing) - (BOOK.depth / 2) * framing;
        book.position.z = (-BOOK.depth / 2) * (1 - eased) - (BOOK.depth / 4) * eased;
        camera.position.z = distanceClosed + (distanceOpen - distanceClosed) * framing + lift * 1.1 + Math.abs(Math.sin(gestures.spin.yaw)) * eased * 0.9 + (1 - arrival) * 1.5;

        pageLight.intensity = eased * 0.35;
        // Светлая бумага ярче кожи: приглушаем свет, иначе текст бледнеет.
        key.intensity = 2.9 - framing * 1.2;
        // Блик медленно проходит по золоту обложки.
        key.position.x = -2.5 + Math.sin(time * 0.45) * 2.4 * sway;
        glow.scale.setScalar(5.2 + eased * 2.4);
        glow.material.opacity = (0.2 + eased * 0.22) * arrival;
        dust.rotation.y = time * 0.03 * sway;
        dust.position.y = Math.sin(time * 0.2) * 0.15 * sway;
        renderer.render(scene, camera);
      };

      // Вне экрана книга не рисуется и не тратит батарею.
      const visibility = new IntersectionObserver(([entry]) => {
        cancelAnimationFrame(frame);
        if (!entry.isIntersecting) zoom?.reset();
        else { last = 0; frame = requestAnimationFrame(render); }
      });
      visibility.observe(container);

      const onLost = () => callbacks.current.onFail();
      renderer.domElement.addEventListener('webglcontextlost', onLost);

      cleanup = () => {
        cancelAnimationFrame(frame);
        visibility.disconnect();
        resizeObserver.disconnect();
        gestures.dispose();
        zoom?.dispose();
        window.removeEventListener('pointermove', onPointer);
        renderer.domElement.removeEventListener('webglcontextlost', onLost);
        book.traverse((object) => { if (object instanceof THREE.Mesh) object.geometry.dispose(); });
        disposeMaterials();
        glowMap.dispose();
        glow.material.dispose();
        dustGeometry.dispose();
        dust.material.dispose();
        environment.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
      callbacks.current.onReady();
      await loadPages((texture) => renderer.initTexture(texture));
    };

    start().catch(() => { cleanup(); cleanup = () => {}; if (!cancelled) callbacks.current.onFail(); });
    return () => { cancelled = true; cleanup(); };
  }, [still]);

  return <div ref={host} aria-hidden="true" className="absolute inset-0 cursor-grab select-none" />;
}
