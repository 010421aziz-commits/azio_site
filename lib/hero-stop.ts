// Строгая остановка на раскрытом Коране: одно движение вниз открывает книгу и на этом заканчивается,
// с какой бы силой ни листнули. Дальше страница идёт только с нового касания.
const HOLD = 1800; // столько новое движение вниз не принимается, чтобы открытие книги было видно
const WHEEL_GAP = 180; // пауза между событиями колеса, после которой движение считается новым
const WHEEL_MAX = 3500; // непрерывное вращение колеса не держим дольше
const KEYS = ['ArrowDown', 'PageDown', ' '];

export function holdAtOpenBook(getStop: () => number) {
  let holdUntil = 0;
  let wheelHeld = false;
  let wheelStart = 0;
  let wheelLast = 0;
  let touch: { x: number; y: number; guarded: boolean; blocked: boolean; sideways: boolean } | null = null;

  const before = () => window.scrollY < getStop() - 2;
  const holding = () => performance.now() < holdUntil;
  const atStop = () => Math.abs(window.scrollY - getStop()) <= 2;
  // Экран закреплён, поэтому сам переход к точке остановки не виден: видно только, как открывается книга.
  const stopHere = () => {
    holdUntil = performance.now() + HOLD;
    window.scrollTo({ top: getStop(), behavior: 'instant' });
  };

  const onTouchStart = (event: TouchEvent) => {
    if (event.touches.length !== 1) { touch = null; return; }
    const guarded = before();
    touch = { x: event.touches[0].clientX, y: event.touches[0].clientY, guarded, blocked: !guarded && holding() && atStop(), sideways: false };
  };
  const onTouchMove = (event: TouchEvent) => {
    if (!touch || event.touches.length !== 1 || !event.cancelable || touch.sideways) return;
    const down = touch.y - event.touches[0].clientY;
    const aside = Math.abs(event.touches[0].clientX - touch.x);
    // Движение вбок крутит или листает книгу, до конца касания оно не наше.
    if (!touch.blocked && aside > 6 && aside > Math.abs(down)) { touch.sideways = true; return; }
    if (touch.blocked) { event.preventDefault(); return; }
    if (!touch.guarded || down <= 0 || down < aside) return;
    // Всё касание целиком наше, поэтому разгона после него не будет.
    event.preventDefault();
    if (down > 8) { touch.blocked = true; stopHere(); }
  };
  const onTouchEnd = (event: TouchEvent) => { if (!event.touches.length) touch = null; };

  const onWheel = (event: WheelEvent) => {
    if (event.ctrlKey || event.deltaY <= 0) { if (event.deltaY < 0) wheelHeld = false; return; }
    const now = performance.now();
    if (before()) {
      event.preventDefault();
      wheelHeld = true;
      wheelStart = wheelLast = now;
      stopHere();
      return;
    }
    if (!wheelHeld) return;
    if (holding() || (now - wheelLast < WHEEL_GAP && now - wheelStart < WHEEL_MAX)) {
      wheelLast = now;
      event.preventDefault();
    } else wheelHeld = false;
  };

  const onKey = (event: KeyboardEvent) => {
    if (!KEYS.includes(event.key) || event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return;
    if ((event.target as Element | null)?.closest?.('a, button, select, input, textarea')) return;
    if (before()) { event.preventDefault(); stopHere(); }
    else if (holding() && atStop()) event.preventDefault();
  };

  const active = { passive: false } as const;
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchmove', onTouchMove, active);
  window.addEventListener('touchend', onTouchEnd);
  window.addEventListener('touchcancel', onTouchEnd);
  window.addEventListener('wheel', onWheel, active);
  window.addEventListener('keydown', onKey);
  return () => {
    window.removeEventListener('touchstart', onTouchStart);
    window.removeEventListener('touchmove', onTouchMove);
    window.removeEventListener('touchend', onTouchEnd);
    window.removeEventListener('touchcancel', onTouchEnd);
    window.removeEventListener('wheel', onWheel);
    window.removeEventListener('keydown', onKey);
  };
}
