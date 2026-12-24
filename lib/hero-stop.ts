// Строгая остановка на раскрытом Коране: одно движение вниз открывает книгу и на этом заканчивается,
// с какой бы силой ни листнули. Дальше страница идёт только с нового касания.
const HOLD = 1800; // столько новое движение вниз не принимается, чтобы открытие книги было видно
const WHEEL_GAP = 180; // пауза между событиями колеса, после которой движение считается новым
const WHEEL_MAX = 3500; // непрерывное вращение колеса не держим дольше
// Слушатели, которые могут отменить прокрутку, заставляют телефон ждать скрипт на каждом движении пальца,
// и страница отстаёт от него. Поэтому они включены только возле закрытой книги, дальше прокрутка целиком у браузера.
const KEYS = ['ArrowDown', 'PageDown', ' '];

export function holdAtOpenBook(getStop: () => number) {
  let holdUntil = 0;
  let wheelHeld = false;
  let wheelStart = 0;
  let wheelLast = 0;
  let touch: { x: number; y: number; guarded: boolean; blocked: boolean; sideways: boolean } | null = null;

  let attached = false;
  let holdTimer = 0;
  let wheelTimer = 0;

  const before = () => window.scrollY < getStop() - 2;
  const holding = () => performance.now() < holdUntil;
  const atStop = () => Math.abs(window.scrollY - getStop()) <= 2;
  // Экран закреплён, поэтому сам переход к точке остановки не виден: видно только, как открывается книга.
  const stopHere = () => {
    holdUntil = performance.now() + HOLD;
    window.scrollTo({ top: getStop(), behavior: 'instant' });
    window.clearTimeout(holdTimer);
    window.clearTimeout(wheelTimer);
    holdTimer = window.setTimeout(sync, HOLD + 20);
    wheelTimer = window.setTimeout(() => { wheelHeld = false; sync(); }, WHEEL_MAX + 20);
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
  const onTouchEnd = (event: TouchEvent) => { if (!event.touches.length) { touch = null; sync(); } };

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
  const passive = { passive: true } as const;
  function detach() {
    attached = false;
    window.removeEventListener('touchmove', onTouchMove);
    window.removeEventListener('wheel', onWheel);
  }
  function sync() {
    const needed = before() || holding() || wheelHeld || Boolean(touch?.blocked);
    if (needed === attached) return;
    if (!needed) { detach(); return; }
    attached = true;
    window.addEventListener('touchmove', onTouchMove, active);
    window.addEventListener('wheel', onWheel, active);
  }
  sync();
  window.addEventListener('scroll', sync, passive);
  window.addEventListener('touchstart', onTouchStart, passive);
  window.addEventListener('touchend', onTouchEnd, passive);
  window.addEventListener('touchcancel', onTouchEnd, passive);
  window.addEventListener('keydown', onKey);
  return () => {
    window.clearTimeout(holdTimer);
    window.clearTimeout(wheelTimer);
    detach();
    window.removeEventListener('scroll', sync);
    window.removeEventListener('touchstart', onTouchStart);
    window.removeEventListener('touchend', onTouchEnd);
    window.removeEventListener('touchcancel', onTouchEnd);
    window.removeEventListener('keydown', onKey);
  };
}
