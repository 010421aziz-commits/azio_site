// Вращение и листание книги. Быстрый свайп вбок открывает книгу и перелистывает,
// медленное движение крутит её. Свайп вниз остаётся обычной прокруткой страницы.
const TURN = Math.PI * 2;
const TILT = 0.95;
const FLICK_MS = 450;
const FLICK_PX = 36;
const REST_AFTER = 2.5; // секунд без касаний, после которых книга поворачивается лицом

type Options = {
  canFlip: (direction: 1 | -1) => boolean;
  flip: (direction: 1 | -1) => void;
  onUse: () => void;
};

export function createGestures(element: HTMLElement, { canFlip, flip, onUse }: Options) {
  const spin = { yaw: 0, tilt: 0 };
  const speed = { yaw: 0, tilt: 0 };
  let idle = REST_AFTER;
  let drag: { id: number; x: number; y: number; lastX: number; lastY: number; time: number; lastTime: number; active: boolean; facing: boolean } | null = null;
  const front = () => Math.round(spin.yaw / TURN) * TURN;

  const onDown = (event: PointerEvent) => {
    // Второй палец приближает книгу (book-zoom), вращение на этом заканчивается.
    if (!event.isPrimary) { drag = null; speed.yaw = speed.tilt = 0; element.style.cursor = ''; return; }
    if (event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, lastX: event.clientX, lastY: event.clientY, time: event.timeStamp, lastTime: event.timeStamp, active: false, facing: Math.abs(spin.yaw - front()) < 0.8 };
  };
  const onMove = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.id) return;
    const [dx, dy] = [event.clientX - drag.x, event.clientY - drag.y];
    if (!drag.active) {
      if (Math.hypot(dx, dy) < 6) return;
      // Пальцем вверх или вниз — это прокрутка, книгу не трогаем.
      if (event.pointerType !== 'mouse' && Math.abs(dy) >= Math.abs(dx)) { drag = null; return; }
      drag.active = true;
      element.setPointerCapture(event.pointerId);
      element.style.cursor = 'grabbing';
      speed.yaw = speed.tilt = 0;
      onUse();
    }
    const seconds = Math.max(0.008, (event.timeStamp - drag.lastTime) / 1000);
    // Пока движение похоже на свайп, книга почти не поворачивается: иначе страница листалась бы боком.
    const maybeFlick = drag.facing && canFlip(dx > 0 ? 1 : -1) && event.timeStamp - drag.time < 250;
    const yaw = (event.clientX - drag.lastX) * (maybeFlick ? 0.003 : 0.01);
    const tilt = (event.clientY - drag.lastY) * 0.006;
    spin.yaw += yaw;
    spin.tilt = Math.max(-TILT, Math.min(TILT, spin.tilt + tilt));
    speed.yaw = speed.yaw * 0.5 + (yaw / seconds) * 0.5;
    speed.tilt = speed.tilt * 0.5 + (tilt / seconds) * 0.5;
    Object.assign(drag, { lastX: event.clientX, lastY: event.clientY, lastTime: event.timeStamp });
  };
  const onEnd = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.id) return;
    const { active, facing, x, y, time, lastTime } = drag;
    drag = null;
    if (!active) return;
    element.style.cursor = '';
    idle = 0;
    const [dx, dy] = [event.clientX - x, event.clientY - y];
    if (event.type === 'pointerup' && facing && canFlip(dx > 0 ? 1 : -1) && event.timeStamp - time < FLICK_MS && Math.abs(dx) > FLICK_PX && Math.abs(dx) > Math.abs(dy)) {
      // Арабская книга листается слева направо.
      flip(dx > 0 ? 1 : -1);
      speed.yaw = speed.tilt = 0;
      idle = REST_AFTER;
    } else if (event.timeStamp - lastTime > 80) speed.yaw = speed.tilt = 0;
  };

  element.style.touchAction = 'pan-y';
  element.addEventListener('pointerdown', onDown);
  element.addEventListener('pointermove', onMove);
  element.addEventListener('pointerup', onEnd);
  element.addEventListener('pointercancel', onEnd);

  return {
    spin,
    dragging: () => Boolean(drag?.active),
    toFront: () => { idle = REST_AFTER; speed.yaw = speed.tilt = 0; },
    update: (delta: number) => {
      if (drag?.active) return;
      spin.yaw += Math.max(-9, Math.min(9, speed.yaw)) * delta;
      spin.tilt = Math.max(-TILT, Math.min(TILT, spin.tilt + speed.tilt * delta));
      const friction = Math.exp(-delta * 2.6);
      speed.yaw *= friction;
      speed.tilt *= friction;
      idle += delta;
      if (idle < REST_AFTER) return;
      const pull = 1 - Math.exp(-delta * 4);
      spin.yaw += (front() - spin.yaw) * pull;
      spin.tilt -= spin.tilt * pull;
    },
    dispose: () => {
      element.removeEventListener('pointerdown', onDown);
      element.removeEventListener('pointermove', onMove);
      element.removeEventListener('pointerup', onEnd);
      element.removeEventListener('pointercancel', onEnd);
    },
  };
}
