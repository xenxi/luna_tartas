import { initCake } from '../products/cake-welcome';
export function initReview(dialog: HTMLDialogElement) {
  const page = dialog.closest<HTMLElement>('.luna-scene');
  const button = page?.querySelector<HTMLButtonElement>('[data-review]');
  const link = page?.querySelector<HTMLAnchorElement>(
    'a[data-analytics-contact-whatsapp]',
  );
  if (!page || !button || !link || !dialog.showModal) return;
  const url = new URL(link.href);
  const original = url.searchParams.get('text') ?? '';
  const editor = dialog.querySelector('textarea')!;
  const card = page.querySelector<HTMLTextAreaElement>('[data-postal]');
  const price = page.querySelector<HTMLElement>('.product-conversion__price');
  const mobilePrice = page.querySelector<HTMLElement>('.gift-price');
  const choices = page.querySelector<HTMLFieldSetElement>(
    '.gift-options, .cake-plans',
  );
  const dedication = page.querySelector<HTMLElement>('[data-dedication]');
  const customization = () =>
    page.querySelector<HTMLElement>('[data-order-details]')?.dataset
      .orderDetails;
  const topics = page.querySelectorAll<HTMLButtonElement>('[data-message]');
  // Keep the original WhatsApp action and its instrumentation as a direct fallback.
  dialog.querySelector('[data-send]')!.append(link);
  link.classList.add('luna-button');
  button.hidden = false;
  const isCake = page.hasAttribute('data-cake');
  if (isCake) initCake(page);
  if (choices && price) {
    choices.hidden = false;
    choices.addEventListener('change', () => {
      const selected = choices.querySelector<HTMLInputElement>(':checked');
      if (selected?.dataset.amount) {
        price.textContent = selected.dataset.amount;
        if (mobilePrice) mobilePrice.textContent = selected.dataset.amount;
      }
    });
  }
  const prepare = page.querySelector<HTMLAnchorElement>('[data-prepare]');
  const product = page.querySelector<HTMLElement>('[data-gift]')?.dataset.gift;
  if (prepare && product) {
    prepare.hidden = false;
    // Transfer the selected catalog text only on the trip to Contacto.
    document.addEventListener('click', (event) => {
      const anchor =
        event.target instanceof Element ? event.target.closest('a') : null;
      if (
        !anchor ||
        anchor.href !== prepare.href ||
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey
      )
        return;
      const selection = choices?.querySelector<HTMLInputElement>(':checked');
      if (!selection && anchor !== prepare) return;
      const summary = selection?.dataset.choice;
      const message = [
        '¡Hola, Luna!',
        `Quería consultar por «${product}».`,
        summary,
        customization(),
        '¿Me confirmas la disponibilidad?',
      ]
        .filter(Boolean)
        .join('\n');
      try {
        sessionStorage.setItem('luna.encargo', message);
      } catch {
        if (anchor === prepare) {
          event.preventDefault();
          button.click();
        }
      }
    });
  }
  if (card) {
    page.querySelector('[data-letter]')?.removeAttribute('hidden');
    page.querySelector('[data-topics]')?.removeAttribute('hidden');
    const drafts = new Map<HTMLButtonElement, string>();
    let active = topics[0]!;
    card.value = active.dataset.message!;
    page.querySelector('[data-edit-message]')?.addEventListener('click', () => {
      card.focus();
      card.setSelectionRange(card.value.length, card.value.length);
    });
    try {
      const order = sessionStorage.getItem('luna.encargo');
      sessionStorage.removeItem('luna.encargo');
      const orderTopic =
        page.querySelector<HTMLButtonElement>('[data-order-topic]');
      if (order && orderTopic) {
        active.setAttribute('aria-pressed', 'false');
        active = orderTopic;
        active.setAttribute('aria-pressed', 'true');
        card.value = order.slice(0, card.maxLength);
      }
    } catch {
      /* The postcard can still be edited without storage. */
    }
    topics.forEach((topic) =>
      topic.addEventListener('click', () => {
        drafts.set(active, card.value);
        active.setAttribute('aria-pressed', 'false');
        active = topic;
        active.setAttribute('aria-pressed', 'true');
        card.value = drafts.get(topic) ?? topic.dataset.message!;
      }),
    );
  }
  function sync() {
    const value = editor.value.trim();
    editor.setCustomValidity(value ? '' : 'Escribe tu mensaje.');
    url.searchParams.set('text', value);
    link!.href = url.href;
  }
  let lastDraft = '';
  button.addEventListener('click', () => {
    if (card && !card.reportValidity()) return;
    const selected = choices?.querySelector<HTMLInputElement>(':checked');
    const option = isCake ? selected?.dataset.choice : selected?.value;
    const name = dedication?.hasAttribute('data-named')
      ? dedication.textContent
      : '';
    const details = [option, customization() ?? name]
      .filter(Boolean)
      .join('\n');
    const draft =
      isCake && option
        ? [
            '¡Hola, Luna! ¿Para cuándo estaría disponible esta tarta?',
            [page.dataset.cakeTheme, page.dataset.quantity]
              .filter(Boolean)
              .join(' · '),
            [selected?.dataset.title, selected?.dataset.amount]
              .filter(Boolean)
              .join(' · '),
            page.querySelector('[data-card-label]')?.textContent,
          ].join('\n')
        : card
          ? [card.value.trim(), details].filter(Boolean).join('\n')
          : details
            ? original.replace('\n\n', () => '\n' + details + '\n\n')
            : original;
    if (lastDraft !== draft) editor.value = draft;
    lastDraft = draft;
    sync();
    dialog.showModal();
    if (isCake) {
      resizeDraft();
      dialog.scrollTop = 0;
    } else editor.focus();
    editor.setSelectionRange(0, 0);
    editor.scrollTop = 0;
  });
  function resizeDraft() {
    if (!isCake || !dialog.open) return;
    editor.style.height = '0px';
    editor.style.height = editor.scrollHeight + 2 + 'px';
  }
  if (isCake) {
    editor.addEventListener('input', resizeDraft);
    window.addEventListener('resize', resizeDraft);
  }
  editor.addEventListener('input', sync);
  const copy = dialog.querySelector<HTMLButtonElement>('[data-copy-message]');
  if (copy && navigator.clipboard?.writeText) {
    copy.hidden = false;
    const resetCopy = () => {
      copy.textContent = 'Copiar';
    };
    editor.addEventListener('input', resetCopy);
    dialog.addEventListener('close', resetCopy);
    copy.addEventListener('click', async () => {
      const text = editor.value;
      if (!editor.reportValidity()) return;
      try {
        await navigator.clipboard.writeText(text);
        if (dialog.open && editor.value === text) copy.textContent = 'Copiado';
      } catch {
        editor.focus();
        editor.select();
        copy.textContent = 'Copia manual';
      }
    });
  }
  link.addEventListener('click', (event) => {
    if (!editor.reportValidity()) event.preventDefault();
  });
}
