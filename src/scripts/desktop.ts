// Desktop behaviour: scatter icons at random, select on click, drag,
// open a window on double-click (one tap on touch screens, Enter on keyboard).
const desk = document.getElementById('desk')!;
const icons = [...document.querySelectorAll<HTMLElement>('.ic')];
const scattered = icons.filter((el) => el.classList.contains('scatter'));
const ICON_W = 96;
const ICON_H = 100;

function scatter() {
  const W = desk.clientWidth - ICON_W;
  const H = desk.clientHeight - ICON_H;
  const placed: { x: number; y: number }[] = [];
  for (const el of scattered) {
    let x = 0, y = 0, tries = 0;
    do {
      x = 12 + Math.random() * Math.max(0, W - 24);
      y = 12 + Math.random() * Math.max(0, H - 24);
    } while (++tries < 200 && placed.some((p) => Math.hypot(p.x - x, p.y - y) < 150));
    placed.push({ x, y });
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.classList.add('placed');
  }
}

function select(el: HTMLElement | null) {
  for (const i of icons) i.classList.toggle('sel', i === el);
}

let z = 10;
function openWindow(id: string) {
  let win = document.getElementById(`w-${id}`);
  if (!win) {
    const tpl = document.querySelector<HTMLTemplateElement>(`template[data-win="${CSS.escape(id)}"]`);
    if (!tpl) return;
    win = (tpl.content.firstElementChild as HTMLElement).cloneNode(true) as HTMLElement;
    win.id = `w-${id}`;
    desk.appendChild(win);
    const n = desk.querySelectorAll('.win').length;
    win.style.left = `${Math.max(8, Math.min(desk.clientWidth - win.offsetWidth - 8, desk.clientWidth / 2 - win.offsetWidth / 2 + n * 24 - 24))}px`;
    win.style.top = `${Math.max(8, Math.min(desk.clientHeight - win.offsetHeight - 8, desk.clientHeight / 2 - win.offsetHeight / 2 + n * 24 - 40))}px`;
    const w = win;
    w.querySelector('.x')!.addEventListener('click', () => w.remove());
    w.addEventListener('pointerdown', () => (w.style.zIndex = String(++z)));
    drag(w, w.querySelector('.tb')!);
  }
  win.style.zIndex = String(++z);
  (win.querySelector('.x') as HTMLElement).focus({ preventScroll: true });
}

function open(el: HTMLElement) {
  if (el instanceof HTMLAnchorElement) location.href = el.href;
  else if (el.dataset.win) openWindow(el.dataset.win);
}

// Drag `el` by `handle`, kept inside the desktop. A press without movement is a tap.
function drag(el: HTMLElement, handle: HTMLElement, onTap?: (e: PointerEvent) => void) {
  handle.addEventListener('pointerdown', (e) => {
    if ((e.target as HTMLElement).closest('.x')) return;
    const sx = e.clientX, sy = e.clientY, ox = el.offsetLeft, oy = el.offsetTop;
    let moved = false;
    handle.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
      if (!moved) return;
      el.style.left = `${Math.max(0, Math.min(desk.clientWidth - el.offsetWidth, ox + dx))}px`;
      el.style.top = `${Math.max(0, Math.min(desk.clientHeight - el.offsetHeight, oy + dy))}px`;
    };
    const up = (ev: PointerEvent) => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', up);
      if (!moved) onTap?.(ev);
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up);
  });
}

for (const el of icons) {
  const tap = (e: PointerEvent) => {
    select(el);
    if (e.pointerType === 'touch') open(el);
  };
  if (el.classList.contains('scatter')) drag(el, el, tap);
  else el.addEventListener('pointerup', tap);
  // Links only open on double-click, like a desktop icon.
  el.addEventListener('click', (e) => e.preventDefault());
  el.addEventListener('dblclick', () => open(el));
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      select(el);
      open(el);
    }
  });
  el.addEventListener('focus', () => select(el));
}

desk.addEventListener('pointerdown', (e) => {
  const t = e.target as HTMLElement;
  if (t === desk || t.id === 'grid') select(null);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const top = [...desk.querySelectorAll<HTMLElement>('.win')].sort((a, b) => +b.style.zIndex - +a.style.zIndex)[0];
    top?.remove();
  }
});
addEventListener('resize', () => {
  for (const el of scattered) {
    el.style.left = `${Math.max(0, Math.min(el.offsetLeft, desk.clientWidth - ICON_W))}px`;
    el.style.top = `${Math.max(0, Math.min(el.offsetTop, desk.clientHeight - ICON_H))}px`;
  }
});

scatter();
