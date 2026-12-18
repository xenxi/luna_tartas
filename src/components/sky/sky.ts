import { paintNames } from '../constellation/names';
import { updateCakeLinks } from '../home/my-cake';
import { drawStar } from './constellation';
const root = document.documentElement;
const switches = document.querySelectorAll<HTMLButtonElement>('.sky-switch');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const menu = document.querySelector<HTMLDetailsElement>('.site-menu');
if (menu) {
  const closeOutside = (event: Event) => {
    if (menu.open && !event.composedPath().includes(menu)) menu.open = false;
  };
  document.addEventListener('pointerdown', closeOutside);
  document.addEventListener('focusin', closeOutside);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary')?.focus();
    }
  });
  matchMedia('(min-width: 48rem)').addEventListener('change', () => {
    menu.open = false;
  });
}
function paint(night: boolean) {
  root.dataset.sky = night ? 'night' : 'day';
  switches.forEach((key) => {
    key.hidden = false;
    key.setAttribute('aria-checked', String(night));
    key.title = night ? 'Ver cielo de día' : 'Ver cielo de noche';
  });
}
function readMood() {
  try {
    paint(localStorage.getItem('luna.sky') === 'night');
  } catch {
    paint(root.dataset.sky === 'night');
  }
}
switches.forEach((key) =>
  key.addEventListener('click', () => {
    paint(root.dataset.sky !== 'night');
    try {
      localStorage.setItem('luna.sky', root.dataset.sky!);
    } catch {
      /* The page still keeps its selected sky. */
    }
    shoot();
  }),
);
readMood();

function shoot() {
  const star = document.querySelector<HTMLElement>('.moon-art .luna-seal');
  const stage = document.querySelector<HTMLElement>('.moon-stage');
  if (!star || !stage || motion.matches) return;
  const b = stage.getBoundingClientRect(),
    a = star.getBoundingClientRect();
  const endX = a.left + a.width / 2 - b.x,
    endY = a.top + a.height / 2 - b.y;
  for (let i = 0; i < 12; i++) {
    const dot = document.createElement('span');
    dot.className = 'luna-spark';
    dot.setAttribute('aria-hidden', 'true');
    stage.append(dot);
    const anim = dot.animate(
      [
        { left: '0%', top: '82%', scale: 0 },
        { left: '40%', top: '94%', scale: i ? 0.55 : 1.55, offset: 0.46 },
        { left: '80%', top: '85%', scale: i ? 0.4 : 1.3, offset: 0.73 },
        { left: endX + 'px', top: endY + 'px', scale: 0 },
      ],
      { duration: 1200, delay: i * 20, fill: 'both', easing: 'ease-in-out' },
    );
    anim.onfinish = anim.oncancel = () => dot.remove();
  }
  star.animate([{ scale: 1 }, { scale: 1.14 }, { scale: 1 }], {
    delay: 1090,
    duration: 620,
  });
}
const modal = document.querySelector<HTMLDialogElement>('#luna-name')!;
const input = modal.querySelector('input')!;
let name = '';
function preview() {
  drawStar(modal.querySelector('.luna-seal')!, input.value.trim());
  modal.querySelector('[data-preview]')!.textContent =
    'Para ' + (input.value.trim() || 'ti');
}
function update() {
  const home = document.querySelector<HTMLElement>('.moon-stage');
  if (home) home.dataset.giftName = name;
  paintNames(document, name);
  document.dispatchEvent(new CustomEvent('luna:name', { detail: name }));
  document.querySelectorAll('.luna-seal').forEach((el) => drawStar(el, name));
  document.querySelectorAll<HTMLElement>('[data-dedication]').forEach((el) => {
    el.textContent =
      !name && el.dataset.empty !== undefined
        ? el.dataset.empty
        : (el.closest('h1, .cake-heading, .cake-options, .cake-summary')
            ? 'para '
            : 'Para ') + (name || 'ti');
    el.toggleAttribute('data-named', !!name);
    el.toggleAttribute('data-long', name.length > 7);
    el.toggleAttribute('data-extra-long', name.length > 12);
  });
  document.querySelectorAll<HTMLElement>('[data-edit-name]').forEach((el) => {
    el.hidden = false;
    el.setAttribute(
      'aria-label',
      name ? 'Cambiar el nombre de ' + name : 'Escribe un nombre',
    );
    if (el.hasAttribute('data-label'))
      el.textContent = name ? '✎ Para ' + name : '✎ Ponle un nombre';
  });
}
function restore() {
  try {
    name = sessionStorage.getItem('luna.name')?.slice(0, 22) ?? '';
  } catch {
    /* Memory only. */
  }
  update();
}
function save(value: string, fromInput = false) {
  name = value.trim();
  try {
    if (name) sessionStorage.setItem('luna.name', name);
    else sessionStorage.removeItem('luna.name');
  } catch {
    /* Memory only. */
  }
  if (!fromInput) modal.close();
  update();
  if (name && !fromInput) shoot();
}
document.querySelectorAll('[data-edit-name]').forEach((button) =>
  button.addEventListener('click', () => {
    input.value = name;
    preview();
    modal.showModal();
    input.focus();
  }),
);
input.addEventListener('input', preview);
modal.querySelector('form')!.addEventListener('submit', (e) => {
  e.preventDefault();
  save(input.value);
});
modal.querySelector('[data-clear]')!.addEventListener('click', () => save(''));
document
  .querySelectorAll('[data-close]')
  .forEach((el) =>
    el.addEventListener('click', () => el.closest('dialog')?.close()),
  );
document.addEventListener('input', (e) => {
  if (e.target instanceof HTMLInputElement && e.target.id === 'gift-name')
    save(e.target.value, true);
});
restore();
updateCakeLinks();
void document.fonts.ready.then(() => paintNames(document, name));
window.addEventListener('pageshow', (e) => {
  if (e.persisted) {
    updateCakeLinks();
    readMood();
    restore();
  }
});
window.addEventListener('storage', (e) => {
  if (e.key === 'luna.sky') readMood();
});
const chooser = document.querySelector<HTMLDialogElement>('#luna-choose');
if (chooser)
  document.querySelectorAll('[data-choose]').forEach((button) =>
    button.addEventListener('click', (event) => {
      event.preventDefault();
      const query = new URLSearchParams(location.search);
      chooser.querySelectorAll('select').forEach((field) => {
        field.value = query.get(field.name) ?? '';
        if (field.selectedIndex < 0) field.selectedIndex = 0;
      });
      chooser.showModal();
    }),
  );
