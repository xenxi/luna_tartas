const key = 'luna.cakePhoto';

export function updateCakeLinks(hash?: string) {
  try {
    if (hash) sessionStorage.setItem(key, hash);
    else hash = sessionStorage.getItem(key) ?? '';
  } catch {
    // The selection still works on this page without storage.
  }
  if (!hash || !/^#foto-\d+$/.test(hash)) return;
  for (const link of document.querySelectorAll<HTMLAnchorElement>(
    'a[data-my-cake]',
  )) {
    link.hash = hash;
  }
}
