// Приближение книги двумя пальцами. Точка между пальцами остаётся под ними, поэтому можно и приближать, и двигать.
const MAX = 2.6; // дальше буквы на страницах размываются
const SNAP = 1.15; // почти сведённые пальцы возвращают обычный вид

export function createZoom(element: HTMLElement, onChange: (zoomed: boolean) => void) {
  // Экранная точка s показывает точку кадра (s - x) / scale.
  const view = { scale: 1, x: 0, y: 0 };
  const goal = { scale: 1, x: 0, y: 0 };
  let pinch: { distance: number; scale: number; x: number; y: number } | null = null;
  let zoomed = false;

  const fingers = (touches: TouchList) => {
    const box = element.getBoundingClientRect();
    const [a, b] = [touches[0], touches[1]];
    return { distance: Math.max(20, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)), x: (a.clientX + b.clientX) / 2 - box.left, y: (a.clientY + b.clientY) / 2 - box.top };
  };
  const setGoal = (scale: number, x: number, y: number) => {
    goal.scale = Math.max(1, Math.min(MAX, scale));
    // За край кадра не выходим, чтобы книга не потерялась.
    goal.x = Math.min(0, Math.max(element.clientWidth * (1 - goal.scale), x));
    goal.y = Math.min(0, Math.max(element.clientHeight * (1 - goal.scale), y));
    const now = goal.scale > SNAP;
    if (now !== zoomed) { zoomed = now; onChange(now); }
  };

  const onMove = (event: TouchEvent) => {
    if (!pinch || event.touches.length !== 2) return;
    if (event.cancelable) event.preventDefault();
    const now = fingers(event.touches);
    const scale = Math.max(1, Math.min(MAX, pinch.scale * (now.distance / pinch.distance)));
    setGoal(scale, now.x - pinch.x * scale, now.y - pinch.y * scale);
  };
  const stop = () => {
    if (!pinch) return;
    pinch = null;
    element.removeEventListener('touchmove', onMove);
    if (goal.scale <= SNAP) setGoal(1, 0, 0);
  };
  const onStart = (event: TouchEvent) => {
    if (event.touches.length !== 2) { stop(); return; }
    // Второй палец — это приближение: ни прокрутка, ни масштаб самой страницы не нужны.
    if (event.cancelable) event.preventDefault();
    const now = fingers(event.touches);
    pinch = { distance: now.distance, scale: goal.scale, x: (now.x - goal.x) / goal.scale, y: (now.y - goal.y) / goal.scale };
    // Слушаем движение только во время щипка, чтобы обычная прокрутка не ждала скрипт.
    element.addEventListener('touchmove', onMove, { passive: false });
  };
  const onEnd = (event: TouchEvent) => { if (event.touches.length < 2) stop(); };

  element.addEventListener('touchstart', onStart, { passive: false });
  element.addEventListener('touchend', onEnd);
  element.addEventListener('touchcancel', onEnd);

  return {
    view,
    reset: () => { pinch = null; element.removeEventListener('touchmove', onMove); setGoal(1, 0, 0); },
    update: (delta: number) => {
      const pull = 1 - Math.exp(-delta * (pinch ? 24 : 9));
      view.scale += (goal.scale - view.scale) * pull;
      view.x += (goal.x - view.x) * pull;
      view.y += (goal.y - view.y) * pull;
    },
    dispose: () => {
      element.removeEventListener('touchstart', onStart);
      element.removeEventListener('touchmove', onMove);
      element.removeEventListener('touchend', onEnd);
      element.removeEventListener('touchcancel', onEnd);
    },
  };
}
