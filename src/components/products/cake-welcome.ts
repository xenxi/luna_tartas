import { updateCakeLinks } from '../home/my-cake';

export function initCake(page: HTMLElement) {
  const gallery = page.querySelector<HTMLElement>('[data-product-gallery]')!;
  const steps = page.querySelector<HTMLElement>('.cake-steps')!;
  const rows = Array.from(steps.querySelectorAll<HTMLElement>('.cake-row'));
  const options = Array.from(
    steps.querySelectorAll<HTMLInputElement>('[name=gift-option]'),
  );
  const thumbs = gallery.querySelectorAll<HTMLAnchorElement>(
    '[data-gallery-thumbnail]',
  );
  const preview = page.querySelector<HTMLElement>('#cake-preview')!;
  const cardPhoto = preview.querySelector('img')!;
  const toggle = steps.querySelector<HTMLButtonElement>('[data-card-toggle]')!;
  const back = page.querySelector<HTMLButtonElement>('[data-card-return]')!;
  const miniature = back.querySelector('img')!;
  const cardLabel = steps.querySelector<HTMLElement>('[data-card-label]')!;
  const next = page.querySelector<HTMLButtonElement>('[data-forward]')!;
  const review = page.querySelector<HTMLButtonElement>('[data-review]')!;
  const name = page.querySelector<HTMLInputElement>('#gift-name')!;
  const total = page.querySelector<HTMLElement>('[data-total]')!;
  const pickedTheme = page.querySelector<HTMLElement>('[data-picked-theme]')!;
  const guide = steps.querySelector<HTMLElement>('.cake-guide')!;
  const brand = page.querySelector<HTMLElement>('[data-brand]')!;
  const base = total.textContent ?? '';
  const warning = steps.querySelector<HTMLElement>('.cake-warning')!;
  const choices = steps.querySelectorAll<HTMLButtonElement>('[data-pick]');
  const details = page.querySelector<HTMLElement>('[data-order-details]')!;
  const recap = page.querySelector<HTMLImageElement>('[data-recap-photo]')!;
  const labels = [
    'Elegir pañales →',
    'Personalizar tarjeta →',
    'Ver resumen →',
  ];
  const alternate = page.querySelector<HTMLElement>('[data-alternative]')!;
  const proposal = alternate.querySelector('p')!;
  const apply = alternate.querySelector<HTMLButtonElement>('[data-accept]')!;
  const visibleSlide = () =>
    gallery.querySelector<HTMLElement>('[data-gallery-slide]:not([hidden])')!;
  const selectedPlan = () => options.find((o) => o.checked);
  const supports = (option: HTMLInputElement, theme: string) =>
    !option.dataset.themes || option.dataset.themes.split('|').includes(theme);
  const choiceFor = (theme: string) =>
    Array.from(choices).find((button) => button.dataset.labelTheme === theme);
  let current = 0;
  let chosen = visibleSlide();

  function remember() {
    const id = chosen.dataset.photoIds?.split(' ')[0];
    if (id) updateCakeLinks('#foto-' + id);
  }

  // Gallery navigation, including the lightbox, is independent of the order.
  function showAlternative() {
    const theme = visibleSlide().dataset.theme!;
    alternate.hidden = theme === chosen.dataset.theme || gallery.hidden;
    pickedTheme.hidden = alternate.hidden;
    pickedTheme.textContent = alternate.hidden
      ? ''
      : 'Tu tarta · ' + chosen.dataset.theme;
    if (alternate.hidden) return;
    const plan = selectedPlan();
    const from = choiceFor(theme)?.dataset.from ?? base;
    const terms = plan
      ? supports(plan, theme)
        ? 'Mantienes ' +
          plan.dataset.title +
          ' por ' +
          plan.dataset.amount +
          '.'
        : plan.dataset.title +
          ' no está disponible. ' +
          from +
          '. Tendrás que elegir otros pañales.'
      : from + '.';
    proposal.textContent = theme + ' · ' + terms;
  }

  function accept() {
    const plan = selectedPlan();
    chosen = visibleSlide();
    remember();
    if (plan && !supports(plan, chosen.dataset.theme!)) {
      plan.checked = false;
      change(1);
    } else {
      change(current);
    }
  }

  function browse() {
    clearGuide();
    if (current === 0 && !selectedPlan()) {
      chosen = visibleSlide();
      remember();
    }
    refresh();
  }
  function showCard(show: boolean) {
    if (show) {
      cardPhoto.src = recap.src;
      cardPhoto.alt = recap.alt;
    }
    gallery.hidden = show;
    preview.hidden = !show;
    back.hidden = !show;
    toggle.hidden = show;
    toggle.setAttribute('aria-expanded', String(show));
    showAlternative();
  }
  function refresh() {
    const slide = chosen;
    const theme = slide.dataset.theme ?? '';
    const image = slide.querySelector<HTMLImageElement>('picture img');
    if (image) {
      const source = image.currentSrc || image.src;
      if (recap.src !== source) recap.src = source;
      recap.alt = image.alt;
    }
    const choice = choiceFor(theme);
    if (choice && miniature.src !== recap.src) miniature.src = recap.src;
    choices.forEach((button) =>
      button.setAttribute(
        'aria-pressed',
        String(button.dataset.labelTheme === theme),
      ),
    );
    for (const option of options) {
      option.disabled = !supports(option, theme);
    }
    const selected = selectedPlan();
    if (current > 1 && !selected) current = 1;
    if (current !== 2 && gallery.hidden) showCard(false);
    const person = name.value.trim();
    cardLabel.textContent = person
      ? 'Tarjeta para ' + person
      : 'Tarjeta sin nombre';
    page.dataset.cakeTheme = theme;
    details.dataset.orderDetails = [
      'Temática: ' + theme,
      person ? 'Nombre en la tarjeta: ' + person : 'Tarjeta sin nombre',
    ]
      .filter(Boolean)
      .join('\n');
    brand.textContent = selected?.dataset.title ?? '';
    total.textContent =
      selected?.dataset.amount ?? choice?.dataset.from ?? base;
    const values = [
      theme,
      [page.dataset.quantity, brand.textContent].filter(Boolean).join(' · '),
      person || 'Tarjeta sin nombre',
      total.textContent,
    ];
    page
      .querySelectorAll('.cake-recap dd')
      .forEach((el, i) => (el.textContent = values[i]!));
    page.dataset.step = String(current);
    rows.forEach((row, i) => {
      const active = i === current;
      const button = row.querySelector('button')!;
      row.classList.toggle('later', i > current);
      row.querySelector<HTMLElement>('[id^=cake-step-]')!.hidden = !active;
      button.setAttribute('aria-expanded', String(active));
      button.querySelector('span')!.textContent = i < current ? values[i]! : '';
      button.querySelector('i')!.textContent =
        i < current ? '✓' : String(i + 1);
    });
    next.hidden = current === 3;
    next.textContent = labels[current] ?? '';
    review.hidden = current !== 3;
    showAlternative();
  }
  function clearGuide() {
    guide.textContent = '';
    choices.forEach((button) => button.removeAttribute('data-compatible'));
  }
  function change(step: number) {
    clearGuide();
    warning.textContent = '';
    if (step > 1 && !options.some((o) => o.checked)) {
      step = 1;
      warning.textContent = 'Selecciona un tipo de pañal para continuar.';
    }
    if (step > 0) remember();
    current = step;
    refresh();
    const heading = rows[current]!.querySelector('button')!;
    heading.focus({ preventScroll: true });
    // Measure the open step after the gallery has resized, not against the
    // previous step's taller photo.
    requestAnimationFrame(() => requestAnimationFrame(() => revealStep(step)));
  }
  function revealStep(step: number) {
    if (step !== current) return;
    const heading = rows[current]!.querySelector('button')!;
    const bottom = rows[current]!.getBoundingClientRect().bottom;
    const bar = page.querySelector('.cake-buy')!.getBoundingClientRect();
    const available = Math.min(innerHeight, bar.top);
    const top = heading.getBoundingClientRect().top;
    if (top < 0) heading.scrollIntoView({ block: 'center' });
    else if (bottom > available + 1)
      window.scrollBy(
        0,
        Math.min(Math.max(0, top - 10), bottom - available + 12),
      );
  }
  steps.hidden = false;
  rows.forEach((row, i) =>
    row.querySelector('button')!.addEventListener('click', () => change(i)),
  );
  choices.forEach((btn) => {
    const thumb = thumbs[Number(btn.dataset.pick)];
    const media = thumb?.querySelector('figure');
    if (media) {
      media.setAttribute('aria-hidden', 'true');
      btn.prepend(media);
    }
    btn.addEventListener('click', () => {
      clearGuide();
      thumb?.click();
      if (!alternate.hidden) {
        const plan = selectedPlan();
        if (plan && supports(plan, visibleSlide().dataset.theme!)) accept();
        else apply.focus();
      }
    });
  });
  for (const option of options) {
    const link = option
      .closest('.cake-plan')
      ?.querySelector('.cake-compatible');
    link?.addEventListener('click', () => {
      // Only highlight compatible designs. No gallery or order change on this action.
      change(0);
      guide.textContent =
        'Para ' + option.dataset.title + ' · ' + option.dataset.amount;
      const matching = Array.from(choices).filter((button) =>
        supports(option, button.dataset.labelTheme!),
      );
      matching.forEach((button) => button.setAttribute('data-compatible', ''));
      matching[0]?.focus({ preventScroll: true });
    });
  }
  gallery.addEventListener('luna:photo', browse);
  apply.addEventListener('click', accept);
  alternate.querySelector('[data-restore]')!.addEventListener('click', () => {
    thumbs[Number(chosen.dataset.galleryIndex)]?.click();
    visibleSlide().querySelector<HTMLElement>('[data-gallery-open]')?.focus();
  });
  next.addEventListener('click', () => {
    if (current === 0 && !alternate.hidden) {
      apply.focus();
      return;
    }
    change(current + 1);
  });
  options.forEach((o) =>
    o.addEventListener('change', () => {
      warning.textContent = '';
      refresh();
    }),
  );
  // Mobile keyboards may shrink the visual viewport without resizing the page.
  const viewport = window.visualViewport;
  function revealName() {
    if (!viewport || document.activeElement !== name) return;
    const bottom = Math.min(
      viewport.height + viewport.offsetTop,
      page.querySelector('.cake-buy')!.getBoundingClientRect().top,
    );
    const help = steps
      .querySelector('#cake-name-help')!
      .getBoundingClientRect();
    const room = name.getBoundingClientRect().top - viewport.offsetTop - 12;
    if (help.bottom + 12 > bottom && room > 0)
      window.scrollBy(0, Math.min(room, help.bottom + 12 - bottom));
  }
  name.addEventListener('focus', revealName);
  viewport?.addEventListener('resize', revealName);
  toggle.addEventListener('click', () => {
    showCard(true);
    back.focus({ preventScroll: true });
    if (preview.getBoundingClientRect().top < 0)
      preview.scrollIntoView({ block: 'start' });
    else revealStep(current);
  });
  back.addEventListener('click', () => {
    showCard(false);
    toggle.focus();
    revealStep(current);
  });
  document.addEventListener('luna:name', (event) => {
    const value = (event as CustomEvent<string>).detail;
    if (name.value.trim() !== value) name.value = value;
    refresh();
  });
  try {
    name.value = sessionStorage.getItem('luna.name')?.slice(0, 22) ?? '';
  } catch {
    /* The shared name editor still works without storage. */
  }
  remember();
  refresh();
}
