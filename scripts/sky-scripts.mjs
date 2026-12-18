// Astro may inline small page-specific modules. Keep their routes restricted
// in both artifact checks, including when a module grows into its own chunk.
export function isSkyScript(route, src, source = '') {
  if (
    src &&
    /^\/_astro\/SkySwitch\.astro_astro_type_script_[^/]+\.js$/.test(src)
  )
    return true;
  if (route === '/') {
    if (src)
      return /^\/_astro\/(?:Hero|Occasions)\.astro_astro_type_script_[^/]+\.js$/.test(
        src,
      );
    return (
      (source.includes('.moon-stage') &&
        source.includes('[data-photo]') &&
        source.includes('[data-step]')) ||
      (source.includes('.luna-tabs') &&
        source.includes('.luna-cards') &&
        source.includes('aria-pressed'))
    );
  }
  if (
    src &&
    /^\/productos\/[^/]+\/$/.test(route) &&
    /^\/_astro\/Customizer\.astro_astro_type_script_[^/]+\.js$/.test(src)
  )
    return true;
  if (route === '/contacto/' || /^\/productos\/[^/]+\/$/.test(route)) {
    return src
      ? /^\/_astro\/Review\.astro_astro_type_script_[^/]+\.js$/.test(src)
      : source.includes('#luna-review') &&
          source.includes('[data-review]') &&
          source.includes('[data-send]');
  }
  return false;
}
