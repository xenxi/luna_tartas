import {
  faces,
  palettes,
  figures,
  finishes,
} from '../../content/constellation';
import { paintNames, sparkle } from './names';

// Keep each copy's references inside its own SVG, including the curved text on the hat.
function duplicate(source: SVGSVGElement, index: number) {
  const node = source.cloneNode(true) as SVGSVGElement;
  for (const el of node.querySelectorAll('*')) {
    for (const attr of Array.from(el.attributes)) {
      if (attr.name === 'id') attr.value = 'copy' + index + '-' + attr.value;
      else if (attr.value.includes('#gift-'))
        attr.value = attr.value.replaceAll(
          '#gift-',
          '#copy' + index + '-gift-',
        );
    }
  }
  return node;
}

export function initCustomizer(root: HTMLElement) {
  const kind = root.dataset.customizer;
  const page = root.closest<HTMLElement>('.product-detail__hero')!;
  const panel = page.querySelector<HTMLElement>('.gift-illustration')!;
  const stage = panel.querySelector<HTMLElement>('.planet')!;
  const model = stage.querySelector<HTMLElement>('.model')!;
  const photo = page.querySelector<HTMLElement>('[data-product-gallery]');
  const toggle = page.querySelector<HTMLButtonElement>('[data-photo-toggle]');
  if (!photo || !toggle) return;
  const field = root.querySelector<HTMLInputElement>('#gift-name')!;
  const placement = root.querySelector('[data-placement]')!.textContent;
  const group = root.querySelector<HTMLDialogElement>('[data-group]');
  const family = root.querySelector<HTMLElement>('.family');
  const variants = root.querySelectorAll<HTMLButtonElement>('[data-variant]');
  const swatches = root.querySelectorAll<HTMLButtonElement>('[data-combo]');
  const template = model.querySelector('svg')!;
  const zoom = panel.querySelector<HTMLButtonElement>('[data-name-zoom]');
  function zoomName(enlarged: boolean) {
    if (!zoom) return;
    zoom.setAttribute('aria-pressed', String(enlarged));
    zoom.title = enlarged ? 'Ver producto completo' : 'Ampliar nombre';
    const view = enlarged ? template.dataset.zoom : template.dataset.view;
    if (view) template.setAttribute('viewBox', view);
  }
  zoom?.addEventListener('click', () =>
    zoomName(zoom.getAttribute('aria-pressed') !== 'true'),
  );
  let others: string[] = [],
    bows: boolean[] = [];
  let variant = 0,
    palette = 2,
    timer = 0;
  let started = false;
  const showDesign = (show: boolean) => {
    const firstPreview = show && !started;
    started ||= show;
    panel.hidden = !show;
    if (!show) zoomName(false);
    photo.hidden = show;
    root.hidden = !show;
    toggle.hidden = false;
    toggle.textContent = show
      ? kind === 'box' || kind === 'star'
        ? 'Ver producto'
        : 'Ver fotos'
      : 'Personalizar';
    toggle.setAttribute('aria-expanded', String(show));
    if (firstPreview) {
      const base = template.querySelector<SVGImageElement>('[data-print-src]');
      if (base?.dataset.printSrc) {
        base.setAttribute('href', base.dataset.printSrc);
        stage.style.setProperty(
          '--print-photo',
          `url("${base.dataset.printSrc}")`,
        );
      }
    }
    if (firstPreview && picker) chooseDesign();
    else if (show || picker) update();
    if (
      firstPreview &&
      (kind === 'fine' ||
        kind === 'hanger' ||
        kind === 'star' ||
        template.dataset.view)
    )
      void document.fonts.ready.then(() =>
        paintNames(stage, field.value.trim()),
      );
  };
  const title = page.querySelector('h1')!;
  const summary = page.querySelector('.product-detail__summary')!;
  const originalTitle = title.textContent,
    originalCopy = summary.textContent;
  const picker = root.querySelector<HTMLSelectElement>('#hanger-design');
  const prices = page.querySelectorAll<HTMLElement>(
    '.product-conversion__price, .gift-price',
  );
  const originalPrice = prices[0]?.textContent.trim() ?? '';
  const position = template.querySelector<SVGGElement>('.hanger-relief');
  const photoPosition = position?.getAttribute('transform');
  const photoView = template.getAttribute('viewBox');
  function chooseDesign() {
    if (!picker || !position || !photoPosition || !photoView) return;
    const option = picker.selectedOptions[0]!;
    const { image, size, color, transform } = option.dataset;
    root.querySelector('[data-hanger-size]')!.textContent = size ?? '';
    stage.classList.toggle('simulation', Boolean(image));
    if (image && color && transform) {
      template.style.setProperty('--hanger-image', `url("${image}")`);
      template.style.setProperty('--hanger-ink', color);
      template.setAttribute('viewBox', '0 0 541 363');
      position.setAttribute('transform', transform);
    } else {
      template.style.removeProperty('--hanger-image');
      template.style.removeProperty('--hanger-ink');
      template.setAttribute('viewBox', photoView);
      position.setAttribute('transform', photoPosition);
    }
    prices.forEach(
      (el) => (el.textContent = image ? 'Consultar precio' : originalPrice),
    );
    root.querySelector('[data-preview-hint]')!.textContent = image
      ? prices.length
        ? 'Simulación del modelo. Confirmaremos el precio y la disponibilidad contigo.'
        : 'Simulación del modelo.'
      : 'Vista orientativa sobre la foto de la percha Luna.';
    update();
    if (
      matchMedia('(max-width: 767px)').matches &&
      panel.getBoundingClientRect().bottom < 100
    ) {
      panel.scrollIntoView({ block: 'start' });
    }
  }
  if (picker) {
    picker.addEventListener('change', chooseDesign);
    root
      .querySelectorAll<HTMLButtonElement>('[data-shift]')
      .forEach((button) => {
        button.addEventListener('click', () => {
          picker.selectedIndex =
            (picker.selectedIndex +
              Number(button.dataset.shift) +
              picker.length) %
            picker.length;
          chooseDesign();
        });
      });
  }
  function update() {
    const name = field.value.trim();
    const details: string[] = [];
    const names = [name, ...others];
    const selected = names.map((_, j) => bows[j] ?? variant === 0);
    variants.forEach((b, j) =>
      b.setAttribute(
        'aria-pressed',
        String(
          kind === 'fine'
            ? selected.every((x) => x === (j === 0))
            : j === variant,
        ),
      ),
    );
    if (picker && started) {
      const current = picker.selectedOptions[0]!;
      details.push('Diseño · ' + current.value);
      summary.textContent =
        panel.hidden && current.dataset.image
          ? 'Tu elección · ' +
            current.textContent +
            '. La foto muestra el modelo Luna.'
          : originalCopy;
    }
    if (kind === 'box') {
      const color = palettes[palette]!;
      for (const [key, value] of Object.entries(color))
        if (key !== 'name') stage.style.setProperty('--box-' + key, value);
      stage.style.setProperty('--top', color.side);
      stage.style.setProperty('--low', color.light);
      swatches.forEach((b, j) =>
        b.setAttribute('aria-pressed', String(j === palette)),
      );
      stage
        .querySelectorAll<SVGElement>('[data-expression]')
        .forEach((el, j) => (el.style.display = j === variant ? '' : 'none'));
      root.querySelector('.clabel')!.textContent = color.name;
      root.querySelector('.vlabel')!.textContent = faces[variant]!;
      details.push(['Caja vacía', faces[variant], color.name].join(' · '));
    }
    if (kind === 'star') {
      model
        .querySelectorAll<SVGSVGElement>(':scope > svg')
        .forEach(
          (el, j) => (el.style.display = j === variant ? 'block' : 'none'),
        );
      details.push(figures[variant]!);
    }
    if (group && family) {
      const qty = names.length;
      if (zoom) {
        zoom.hidden = qty > 1;
        if (zoom.hidden) zoomName(false);
      }
      title.textContent = qty > 1 ? 'Navidad en familia' : originalTitle;
      summary.textContent =
        qty === 1
          ? originalCopy
          : kind === 'fine'
            ? 'Un adorno por persona. Toca cada nombre para poner o quitar su lazo.'
            : 'Un adorno por persona, con su nombre en el gorro.';
      page.classList.toggle('family-mode', qty > 1);
      field.required = qty > 1;
      const count = qty === 1 ? '1 adorno' : qty + ' adornos';
      root.querySelector('[data-count]')!.textContent =
        qty > 4 ? 'Vista de 4 de ' + count : count;
      const mobilePrice = page.querySelector('.gift-price');
      if (kind === 'fine' && mobilePrice) mobilePrice.textContent = count;
      root.querySelector('[data-multi]')!.textContent =
        qty === 1 ? '＋ Añadir nombres' : 'Editar nombres ✎';
      family.hidden = qty === 1;
      const visible = Math.min(qty, 4);
      if (model.dataset.count !== String(visible)) {
        model.dataset.count = String(visible);
        model.classList.toggle('family-art', qty > 1);
        model.replaceChildren();
        if (qty === 1) model.append(template);
        else
          for (let j = 0; j < visible; j++) {
            const item = document.createElement('span');
            item.append(duplicate(template, j));
            model.append(item);
          }
      }
      if (family.childElementCount !== qty) {
        family.replaceChildren();
        for (let j = 0; j < qty; j++) {
          const el = document.createElement(
            kind === 'fine' ? 'button' : 'span',
          );
          if (el instanceof HTMLButtonElement) {
            el.type = 'button';
            el.addEventListener('click', () => {
              bows[j] = !(bows[j] ?? variant === 0);
              update();
              sparkle(stage);
            });
          }
          family.append(el);
        }
      }
      const labels = names.map((text, j) => {
        const item = model.children[j];
        if (item) {
          if (qty > 1) item.setAttribute('data-fixedname', text);
          item.classList.toggle('without-bow', !selected[j]);
        }
        const chip = family.children[j]!;
        const finish = finishes[selected[j] ? 0 : 1];
        chip.textContent =
          (text || 'Sin nombre') + (kind === 'fine' ? ' · ' + finish : '');
        if (kind === 'fine') {
          chip.setAttribute('aria-pressed', String(selected[j]));
          chip.setAttribute(
            'aria-label',
            'Lazo de ' + (text || 'primer adorno'),
          );
        }
        return (
          (text || 'Sin nombre') +
          (kind === 'fine' ? ' (' + finish.toLowerCase() + ')' : '')
        );
      });
      if (qty > 1) details.push(count + ' · ' + labels.join(', '));
      else if (kind === 'fine') details.push(finishes[selected[0] ? 0 : 1]);
    }
    if (name && names.length === 1) details.push(placement + ' · ' + name);
    root.dataset.orderDetails = started ? details.join('\n') : '';
    paintNames(stage, name);
  }
  variants.forEach((b, j) =>
    b.addEventListener('click', () => {
      variant = j;
      bows = [];
      update();
      sparkle(stage);
    }),
  );
  swatches.forEach((b, j) =>
    b.addEventListener('click', () => {
      palette = j;
      update();
      sparkle(stage);
    }),
  );
  if (group) {
    const input = group.querySelector('input')!;
    const button = root.querySelector<HTMLButtonElement>('[data-multi]')!;
    button.addEventListener('click', () => {
      if (!field.value.trim()) {
        field.setCustomValidity('Escribe primero el nombre del primer adorno.');
        field.reportValidity();
        field.focus();
        return;
      }
      input.value = others.join(', ');
      group.showModal();
      input.focus();
    });
    input.addEventListener('input', () => input.setCustomValidity(''));
    group.querySelector('form')!.addEventListener('submit', (e) => {
      e.preventDefault();
      const values = input.value
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean);
      if (values.some((value) => value.length > 22) || values.length > 20) {
        input.setCustomValidity(
          'Puedes añadir hasta 20 nombres de 22 caracteres cada uno.',
        );
        input.reportValidity();
        return;
      }
      const prior = others;
      const previous = bows;
      bows = [
        previous[0] ?? variant === 0,
        ...values.map((text, j) => {
          const index = prior[j] === text ? j : prior.indexOf(text);
          return index < 0
            ? variant === 0
            : (previous[index + 1] ?? variant === 0);
        }),
      ];
      others = values;
      group.close();
      update();
      sparkle(stage);
    });
  }
  toggle.addEventListener('click', () => {
    showDesign(panel.hidden);
    if (matchMedia('(max-width: 767px)').matches) {
      (panel.hidden ? photo : panel).scrollIntoView({ block: 'start' });
    }
  });
  root
    .querySelector<HTMLSelectElement>('#moreName')
    ?.addEventListener('change', (e) => {
      location.assign((e.target as HTMLSelectElement).value);
    });
  field.addEventListener('input', () => {
    field.setCustomValidity('');
    clearTimeout(timer);
    if (!panel.hidden) timer = window.setTimeout(() => sparkle(stage), 440);
  });
  document.addEventListener('luna:name', (event) => {
    const name = (event as CustomEvent<string>).detail;
    if (field.value.trim() !== name) field.value = name;
    field.setCustomValidity('');
    update();
  });
  try {
    field.value = sessionStorage.getItem('luna.name')?.slice(0, 22) ?? '';
  } catch {
    /* Only the current view is personalized. */
  }
  page.querySelectorAll('[data-review],[data-prepare]').forEach((control) =>
    control.addEventListener(
      'click',
      (event) => {
        if (others.length && !field.value.trim()) {
          event.preventDefault();
          event.stopImmediatePropagation();
          showDesign(true);
          field.setCustomValidity('Indica el primer nombre o edita el grupo.');
          field.reportValidity();
        }
      },
      true,
    ),
  );
  showDesign(false);
  update();
  void document.fonts.ready.then(() => paintNames(stage, field.value.trim()));
}
