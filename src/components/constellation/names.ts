let pen: CanvasRenderingContext2D | null | undefined;

// Measure the ink in each photo's SVG coordinates, including accents and flourishes.
function fitPhotoName(title: Element, value: string, curved: boolean) {
  if (pen === undefined)
    pen = document.createElement('canvas').getContext('2d');
  if (!pen) return;
  pen.textAlign = 'center';
  const hanger = title.classList.contains('hanger-name');
  pen.font = curved
    ? 'bold 128px Arial, sans-serif'
    : hanger
      ? '160px Satisfy, Caveat, cursive'
      : '200px WindSong, Caveat, cursive';
  const bounds = pen.measureText(
    curved || hanger ? value : value.toLocaleLowerCase('es'),
  );
  const {
    actualBoundingBoxAscent: up,
    actualBoundingBoxDescent: down,
    actualBoundingBoxLeft: left,
    actualBoundingBoxRight: right,
  } = bounds;
  const height = Math.max(1, up + down);
  if (hanger) {
    // Keep the lettering between the two small stars and under the moon.
    const sx = Math.min(0.94, 324 / Math.max(1, left + right));
    const sy = Math.min(1.1, 114 / height, sx * 1.52);
    title.setAttribute(
      'transform',
      `scale(${sx} ${sy}) translate(${(left - right) / 2} ${(up - down) / 2})`,
    );
    return;
  }
  if (!curved) {
    // Limit both the stretch of short names and the squeeze of long ones.
    const sx = Math.min(1.82, 551 / Math.max(1, left + right));
    const sy = Math.min(
      168 / height,
      Math.max(sx * 0.67, Math.min(1.7, sx * 1.65)),
    );
    // Offset the slant of the script, allowing for the baseline shift of its loops.
    title.setAttribute(
      'transform',
      `scale(${sx} ${sy}) skewX(21) translate(${(left - right) / 2 - (up - down) * 0.12} ${(up - down) / 2})`,
    );
    return;
  }
  // Match the print model's 0.03 em tracking along the white hat band.
  const ink =
    Math.max(1, bounds.width, left + right) +
    Array.from(value).length * 128 * 0.03;
  const scale = Math.min(1, 91 / height, Math.max(0.53, 430 / ink));
  title.setAttribute('font-size', String(128 * scale));
  title.removeAttribute('textLength');
  if (ink * scale > 430) {
    title.setAttribute('lengthAdjust', 'spacingAndGlyphs');
    title.setAttribute('textLength', '430');
  }
  title.setAttribute('dy', String(((up - down) * scale) / 2));
}

// Fit each printed copy independently. A pack, for example, has three different surfaces.
function fitPrint(glyph: SVGTextContentElement) {
  if (pen === undefined)
    pen = document.createElement('canvas').getContext('2d');
  if (!pen) return;
  const style = getComputedStyle(glyph);
  const text = glyph.textContent ?? '';
  pen.font = [
    style.fontStyle,
    style.fontWeight,
    style.fontSize,
    style.fontFamily,
  ].join(' ');
  pen.textAlign = 'center';
  const bounds = pen.measureText(
    style.textTransform === 'uppercase' ? text.toLocaleUpperCase('es') : text,
  );
  const {
    actualBoundingBoxLeft: left,
    actualBoundingBoxRight: right,
    actualBoundingBoxAscent: up,
    actualBoundingBoxDescent: down,
  } = bounds;
  const maxY = Number(glyph.dataset.height) / Math.max(1, up + down);
  const maxX = Number(glyph.dataset.width) / Math.max(1, left + right);
  const sx = Math.min(
    maxX,
    maxY * (glyph.dataset.ink === 'condensed' ? 0.72 : 1),
  );
  const sy = Math.min(maxY, sx * 1.55);
  glyph.setAttribute(
    'transform',
    `scale(${sx} ${sy}) translate(${(left - right) / 2} ${(up - down) / 2})`,
  );
}

export function paintNames(root: ParentNode, name: string) {
  for (const glyph of root.querySelectorAll<SVGTextContentElement>(
    '[data-print]',
  )) {
    const photoName = glyph.matches('.finen, .hanger-name, textPath');
    if ((glyph.dataset.ink || photoName) && glyph.closest('[hidden]')) continue;
    const title = glyph.localName === 'textPath' ? glyph.parentElement! : glyph;
    const value =
      glyph.closest<HTMLElement>('[data-fixedname]')?.dataset.fixedname ?? name;
    glyph.textContent = value || 'Nombre';
    if (glyph.dataset.ink) {
      fitPrint(glyph);
      continue;
    }
    if (photoName) {
      fitPhotoName(title, glyph.textContent, glyph.localName === 'textPath');
      continue;
    }
    const limit = Number(glyph.dataset.limit) || 148;
    title.removeAttribute('textLength');
    const base = title.dataset.size ?? title.getAttribute('font-size') ?? '24';
    title.dataset.size = base;
    title.setAttribute('font-size', base);
    const length = glyph.getComputedTextLength();
    if (length > limit) {
      title.setAttribute(
        'font-size',
        String(Number(base) * Math.max(0.62, Math.sqrt(limit / length))),
      );
      title.setAttribute('textLength', String(limit));
      title.setAttribute('lengthAdjust', 'spacingAndGlyphs');
    }
  }
  for (const initial of root.querySelectorAll('[data-initial]'))
    initial.textContent = Array.from(name)[0]?.toLocaleUpperCase('es') ?? '✦';
}
export function sparkle(stage: Element) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let k = 0; k < 12; k++) {
    const angle = (k * Math.PI) / 6,
      star = document.createElement('i');
    star.className = 'pix';
    star.textContent = k % 3 ? '✧' : '✦';
    star.setAttribute('aria-hidden', 'true');
    stage.append(star);
    const x = Math.cos(angle) * stage.clientWidth * 0.44,
      y = Math.sin(angle) * stage.clientHeight * 0.44;
    const effect = star.animate(
      [
        { opacity: 0, transform: 'scale(.1)' },
        { opacity: 1, offset: 0.24 },
        {
          opacity: 0,
          transform: `translate(${x}px,${y}px) rotate(110deg) scale(1.3)`,
        },
      ],
      { duration: 900, delay: 36 * k, easing: 'ease-out' },
    );
    effect.onfinish = effect.oncancel = () => star.remove();
  }
}
