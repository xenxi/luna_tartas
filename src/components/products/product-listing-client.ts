import { matchCake } from './cake-match';

export function initProductListing(root: HTMLElement): void {
  const form = root.querySelector<HTMLFormElement>('[data-listing-search]');
  const input = form?.querySelector<HTMLInputElement>('input');
  const sort = root.querySelector<HTMLSelectElement>('[data-listing-sort]');
  const grid = root.querySelector<HTMLElement>('.card-list');
  const status = root.querySelector<HTMLElement>('[data-listing-status]');
  const empty = root.querySelector<HTMLElement>('[data-listing-empty]');
  if (!form || !input || !sort || !grid || !status || !empty) return;

  const items = Array.from(
    root.querySelectorAll<HTMLElement>('[data-listing-item]'),
  );
  const filters = Array.from(
    root.querySelectorAll<HTMLAnchorElement>('[data-listing-filter]'),
  );
  root.querySelector('[data-named-filter]')?.removeAttribute('hidden');
  const query = new URLSearchParams(location.search);
  let occasion =
    filters.find((link) => link.dataset.listingFilter === query.get('ocasion'))
      ?.dataset.listingFilter ?? '';
  const budget = root.querySelector<HTMLSelectElement>('[data-budget]');
  const category = root.querySelector<HTMLSelectElement>('[data-category]');
  if (!category) return;
  root.querySelector('.listing-refine')?.removeAttribute('hidden');
  if (budget) budget.value = query.get('hasta') ?? '';
  category.value = query.get('categoria') ?? '';
  if (budget && budget.selectedIndex < 0) budget.selectedIndex = 0;
  if (category.selectedIndex < 0) category.selectedIndex = 0;
  const toggle = root.querySelector<HTMLButtonElement>('.shop-filters')!;
  const panel = root.querySelector<HTMLElement>('#listing-options')!;
  const extraOccasion = root.querySelector<HTMLButtonElement>(
    '[data-clear-occasion]',
  )!;
  const searchChip = root.querySelector<HTMLButtonElement>(
    '[data-clear-search]',
  )!;
  const sortChip = root.querySelector<HTMLButtonElement>('[data-clear-sort]')!;
  const search = root.querySelector<HTMLButtonElement>('.shop-search')!;
  search.hidden = false;
  search.addEventListener('click', () => {
    if (panel.hidden) toggle.click();
    input.focus();
  });
  input.value = query.get('q')?.slice(0, input.maxLength) ?? input.value;
  toggle.hidden = false;
  panel.hidden = true;
  toggle.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    toggle.setAttribute('aria-expanded', String(!panel.hidden));
  });
  panel.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && event.target !== input) {
      toggle.click();
      toggle.focus();
    }
  });
  extraOccasion.addEventListener('click', () => {
    occasion = '';
    refine();
    toggle.focus();
  });
  searchChip.addEventListener('click', () => {
    input.value = '';
    update();
    toggle.focus();
  });
  sortChip.addEventListener('click', () => {
    sort.selectedIndex = 0;
    update();
    toggle.focus();
  });
  function chip(button: HTMLButtonElement, label = '') {
    button.hidden = !label;
    button.textContent = label;
    button.setAttribute('aria-label', 'Quitar filtro ' + label);
  }
  const activeFilters =
    root.querySelectorAll<HTMLButtonElement>('[data-remove]');
  const controls = new Map([
    ['hasta', budget],
    ['categoria', category],
  ]);
  for (const button of activeFilters) {
    const control = controls.get(button.dataset.remove!);
    if (!control) continue;
    button.addEventListener('click', () => {
      control.value = '';
      refine();
      root.querySelector<HTMLElement>('.shop-filters')?.focus();
    });
  }
  const normalize = (value: string) =>
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase('es')
      .trim();

  const cake = root.querySelector<HTMLElement>('.cake-listing');
  const covers = Array.from(
    root.querySelectorAll<HTMLAnchorElement>('[data-design]'),
  );
  const themes = covers.map((el) => ({
    label: normalize(el.dataset.design!),
    minor: Number(el.dataset.minor),
  }));
  const generalPrice = cake?.dataset.price ?? '';
  function updateCake(words: string[], limit: number) {
    if (!cake) return true;
    const base = normalize(cake.dataset.search ?? '');
    const index = matchCake(themes, words, base, limit);
    const cover = covers[index];
    if (!cover) return false;
    const explicit = !!limit || words.some((word) => !base.includes(word));
    if (budget) {
      cake.dataset.price = explicit
        ? (cover.dataset.minor ?? generalPrice)
        : generalPrice;
      const price = cake.querySelector<HTMLElement>('[data-cake-price]')!;
      const hint = cake.querySelector<HTMLElement>('[data-cake-hint]')!;
      price.textContent =
        (explicit && cover.dataset.from) || price.dataset.cakePrice!;
      hint.hidden = explicit || !hint.textContent;
    }
    covers.forEach((el) => (el.hidden = el !== cover));
    cake
      .querySelectorAll<HTMLAnchorElement>('[data-cake-link]')
      .forEach((a) => (a.href = cover.href));
    let shown = 0;
    cake
      .querySelectorAll<HTMLAnchorElement>('[data-design-thumb]')
      .forEach((a, i) => {
        a.hidden =
          i === index ||
          (limit > 0 && !(themes[i]!.minor <= limit)) ||
          shown >= 3;
        if (!a.hidden) shown++;
      });
    return true;
  }
  function update(): void {
    const limit = Number(budget?.value ?? '');
    const kind = category!.value;
    for (const button of activeFilters) {
      const field = controls.get(button.dataset.remove!);
      chip(button, field?.value ? field.selectedOptions[0]!.text : '');
    }
    const secondary = filters.find(
      (link) => link.dataset.listingFilter === occasion && panel.contains(link),
    );
    chip(extraOccasion, secondary?.textContent?.trim());
    chip(searchChip, input!.value.trim());
    chip(
      sortChip,
      sort!.selectedIndex > 0 ? sort!.selectedOptions[0]?.text : '',
    );
    const words = normalize(input!.value).split(/\s+/).filter(Boolean);
    const cakeMatches = updateCake(words, limit * 100);
    let count = 0;
    const ordered = [...items].sort((left, right) => {
      if (sort!.value === 'name')
        return (left.dataset.name ?? '').localeCompare(
          right.dataset.name ?? '',
          'es',
        );
      if (sort!.value.startsWith('price-')) {
        // Prices on request always follow priced products, in either direction.
        const a = left.dataset.price;
        const b = right.dataset.price;
        if (!a || !b) return a ? -1 : b ? 1 : 0;
        return (
          (Number(a) - Number(b)) * (sort!.value === 'price-desc' ? -1 : 1)
        );
      }
      return 0;
    });
    const season = root.querySelector<HTMLElement>('[data-season-title]');
    if (season) season.hidden = true;
    for (const item of ordered) {
      const matches =
        (!limit ||
          (!!item.dataset.price &&
            Number(item.dataset.price) <= limit * 100)) &&
        (!kind || (item.dataset.categories ?? '').split(' ').includes(kind)) &&
        (occasion === 'con-nombre'
          ? item.hasAttribute('data-customizable')
          : !occasion ||
            (item.dataset.occasions ?? '').split(' ').includes(occasion)) &&
        (item === cake
          ? cakeMatches
          : words.every((word) =>
              normalize(item.dataset.search ?? '').includes(word),
            ));
      item.hidden = !matches;
      if (matches) count++;
      if (
        season &&
        season.hidden &&
        matches &&
        sort!.value === 'editorial' &&
        item.hasAttribute('data-seasonal')
      ) {
        season.hidden = false;
        grid!.append(season);
      }
      grid!.append(item);
    }
    status!.textContent = `${count} ${count === 1 ? 'producto' : 'productos'}`;
    empty!.hidden = count > 0;
    for (const filter of filters) {
      if (filter.dataset.listingFilter === occasion)
        filter.setAttribute('aria-current', 'true');
      else filter.removeAttribute('aria-current');
    }
  }

  root
    .querySelector<HTMLElement>('[data-listing-sort-control]')
    ?.removeAttribute('hidden');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    update();
  });
  function refine() {
    const url = new URL(location.href);
    for (const [key, value] of Object.entries({
      ocasion: occasion,
      hasta: budget?.value ?? '',
      categoria: category!.value,
    })) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    history.replaceState(history.state, '', url);
    update();
  }
  const chooser = document.querySelector<HTMLDialogElement>('#luna-choose');
  chooser?.querySelector('form')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget as HTMLFormElement);
    occasion = String(formData.get('ocasion') ?? '');
    category.value = String(formData.get('categoria') ?? '');
    if (budget) budget.value = String(formData.get('hasta') ?? '');
    refine();
    chooser.close();
  });
  budget?.addEventListener('change', refine);
  category.addEventListener('change', refine);
  input.addEventListener('input', update);
  sort.addEventListener('change', update);
  for (const filter of filters) {
    filter.addEventListener('click', (event) => {
      if (
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        event.button !== 0
      )
        return;
      event.preventDefault();
      occasion = filter.dataset.listingFilter ?? '';
      refine();
    });
  }
  update();
}
