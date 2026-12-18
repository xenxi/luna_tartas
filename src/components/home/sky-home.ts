import { updateCakeLinks } from './my-cake';
import { paintNames, sparkle } from '../constellation/names';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function animate(
  stage: HTMLElement,
  kind: string,
  x: number,
  y: number,
  frames: Keyframe[],
  duration: number,
  delay = 0,
) {
  const particle = document.createElement('span');
  particle.setAttribute('aria-hidden', 'true');
  particle.className = 'luna-' + kind;
  particle.style.left = x + 'px';
  particle.style.top = y + 'px';
  stage.append(particle);
  const effect = particle.animate(frames, {
    duration,
    delay,
    fill: 'both',
    easing: 'ease-in-out',
  });
  effect.onfinish = effect.oncancel = () => particle.remove();
}
export function enhanceHome(stage: HTMLElement) {
  const photos = stage.querySelectorAll<HTMLElement>('[data-photo]');
  const labels = stage.querySelectorAll<HTMLAnchorElement>('[data-slide]');
  const tiles =
    document.querySelectorAll<HTMLAnchorElement>('#tartas .newtile');
  let current = 0;
  function markTheme() {
    tiles.forEach((tile) => {
      if (tile.getAttribute('href') === labels[current]?.getAttribute('href'))
        tile.setAttribute('aria-current', 'true');
      else tile.removeAttribute('aria-current');
    });
  }
  markTheme();
  function advance(step: number) {
    if (photos.length < 2) return;
    current = (current + step + photos.length) % photos.length;
    updateCakeLinks(labels[current]?.hash);
    markTheme();
    photos.forEach((photo, i) => {
      photo.hidden = i !== current;
      labels[i]!.hidden = photo.hidden;
      if (!photo.hidden) {
        paintNames(photo, stage.dataset.giftName ?? '');
        sparkle(photo);
      }
    });
  }
  for (const button of stage.querySelectorAll<HTMLButtonElement>(
    '[data-step]',
  )) {
    button.hidden = photos.length < 2;
    button.addEventListener('click', () =>
      advance(Number(button.dataset.step)),
    );
  }
  let start: PointerEvent | undefined,
    last = -1000;
  stage.addEventListener('pointerdown', (e) => {
    if (e.isPrimary) start = e;
  });
  stage.addEventListener('pointercancel', () => (start = undefined));
  stage.addEventListener('dragstart', (e) => e.preventDefault());
  stage.addEventListener('pointerup', (e) => {
    if (!start || start.pointerId !== e.pointerId) return;
    const dx = e.clientX - start.clientX,
      dy = e.clientY - start.clientY,
      origin = start.target;
    start = undefined;
    if (!(origin instanceof Element)) return;
    if (
      origin.closest('.moon-art') &&
      Math.abs(dx) > 48 &&
      Math.abs(dx) > Math.abs(dy)
    ) {
      advance(dx < 0 ? 1 : -1);
      const cancel = (ev: MouseEvent) => ev.preventDefault();
      stage.addEventListener('click', cancel, { once: true, capture: true });
      window.setTimeout(
        () => stage.removeEventListener('click', cancel, true),
        250,
      );
      return;
    }
    if (
      Math.hypot(dx, dy) > 10 ||
      origin.closest('a,button,h1,p') ||
      reduced.matches ||
      performance.now() - last < 440
    )
      return;
    last = performance.now();
    const box = stage.getBoundingClientRect(),
      x = e.clientX - box.x,
      y = e.clientY - box.y,
      offset = box.height * 0.85 - y;
    animate(
      stage,
      'glow',
      x,
      y + offset,
      [{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }],
      1100,
    );
    animate(
      stage,
      'wish',
      x,
      y,
      [
        { opacity: 0, transform: 'translateY(' + offset + 'px) scale(.1)' },
        {
          opacity: 1,
          transform: 'translate(18px,' + offset * 0.44 + 'px)',
          offset: 0.45,
        },
        { opacity: 1, transform: 'scale(1.2)', offset: 0.83 },
        { opacity: 0, transform: 'scale(1.48)' },
      ],
      1200,
    );
    for (let i = 0; i < 13; i++)
      animate(
        stage,
        'spark',
        x,
        y,
        [
          { opacity: 0, transform: 'scale(0)' },
          { opacity: 1, offset: 0.46 },
          {
            opacity: 0,
            transform:
              'rotate(' +
              i * 137 +
              'deg) translateY(' +
              (45 + (i % 3) * 17) +
              'px)',
          },
        ],
        750,
        910,
      );
  });
  stage.addEventListener('pointermove', (e) => {
    if (
      e.pointerType !== 'mouse' ||
      reduced.matches ||
      performance.now() - last < 85 ||
      !(e.target instanceof Element) ||
      e.target.closest('a,button,h1,p')
    )
      return;
    last = performance.now();
    const box = stage.getBoundingClientRect();
    animate(
      stage,
      'spark',
      e.clientX - box.x,
      e.clientY - box.y,
      [
        { opacity: 1 },
        { opacity: 0, transform: 'translateY(15px) scale(.25)' },
      ],
      580,
    );
  });
}
