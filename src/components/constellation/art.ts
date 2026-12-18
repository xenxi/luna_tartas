import type { PaperKind } from '../../content/constellation';
export { default as garland } from '../../assets/constellation/garland.svg?raw';
import fine from '../../assets/constellation/fine.svg?raw';
import hanger from '../../assets/constellation/hanger.svg?raw';
import hat from '../../assets/constellation/hat.svg?raw';
import box from '../../assets/constellation/box.svg?raw';
import star from '../../assets/constellation/star.svg?raw';
import pram from '../../assets/constellation/pram.svg?raw';
import baby from '../../assets/constellation/baby.svg?raw';
import snow from '../../assets/constellation/snow.svg?raw';

const art = { fine, hat, hanger, box, star, pram, baby, snow };
export function illustration(kind: keyof typeof art, id: string) {
  // Each instance needs its own gradient, filter and text path references.
  return art[kind]
    .replace(/id="(\w+)"/g, 'id="' + id + '-$1"')
    .replaceAll('url(#', 'url(#' + id + '-')
    .replaceAll('href="#', 'href="#' + id + '-');
}
export function paper(code: PaperKind, id: string) {
  const book = code === 'L',
    vertical = code === 'M',
    label = code === 'E',
    width = vertical ? 136 : label ? 188 : 227,
    x = 160 - width / 2,
    init = book || label;
  const wedges =
    '<g transform="translate(160 94)"><path d="M22-41a47 47 0 1 0 26 61Q7 39-7 5Q-20-19 22-41" fill="url(#' +
    id +
    ')" stroke="#edb574"/><path d="M-25 2q6 9 13 0m-16-10q4 5 9 0" fill="none" stroke="#81462e" stroke-width="2"/><ellipse cx="-31" cy="3" rx="6" ry="3" fill="#fdafa1"/><path d="M-56 49a14 14 0 0 1 22-14a21 21 0 0 1 41-1a15 15 0 0 1 21 15Z" fill="#f3bdc5"/><path fill="#edb451" d="M28-28l5 11 12 1-9 9 2 12-10-6-11 6 2-12-9-9 13-1Z"/></g>';
  const stems = (offset: number, flip: number) =>
    '<g transform="translate(' +
    offset +
    ' 266) scale(' +
    flip +
    ' 1)"><path d="M0 0Q20-20 23-58" fill="none" stroke="#66998a" stroke-width="1.6"/>' +
    Array.from(
      { length: 6 },
      (_, j) =>
        '<ellipse cx="' +
        (6 + j * 3) +
        '" cy="' +
        (-6 - j * 8) +
        '" rx="4" ry="9" fill="' +
        (j % 2 ? '#96b49e' : '#c3d6c5') +
        '" transform="rotate(' +
        (j % 2 ? 40 : -40) +
        ' ' +
        (6 + j * 3) +
        ' ' +
        (-6 - j * 8) +
        ')"/>',
    ).join('') +
    '<g transform="translate(25 -50)">' +
    [0, 60, 120, 180, 240, 300]
      .map(
        (a) =>
          '<ellipse cy="-8" ry="8" rx="5" transform="rotate(' +
          a +
          ')" fill="#f8a9b0"/>',
      )
      .join('') +
    '<circle r="5" fill="#e1a34d"/></g></g>';
  const stars =
    '<g fill="#ce9157" font-size="16"><text x="114" y="81">✧</text><text x="190" y="122">✦</text><text x="182" y="64">✦</text><text x="110" y="116">✦</text></g>';
  let item =
    '<rect x="' +
    x +
    '" y="12" rx="8" width="' +
    width +
    '" height="282" fill="#dfb69e"/><rect x="' +
    x +
    '" y="7" rx="8" width="' +
    width +
    '" height="282" fill="#fffdf3" stroke="#eed9d7"/><rect x="' +
    (x + 10) +
    '" y="17" rx="6" width="' +
    (width - 20) +
    '" height="262" fill="none" stroke="#ddac75" stroke-dasharray="3 4"/>' +
    stems(x + 12, 1) +
    stems(308 - x, -1) +
    stars +
    wedges;
  if (init)
    item +=
      '<text x="160" y="202" data-initial="" text-anchor="middle" fill="#da8e99" font-family="Georgia" font-size="68">L</text>';
  if (book)
    item += Array.from(
      { length: 18 },
      (_, j) =>
        '<rect x="34" y="' +
        (23 + 14.5 * j) +
        '" width="25" height="5.6" rx="2.8" fill="url(#' +
        id +
        ')" stroke="#a36d42"/>',
    ).join('');
  if (vertical || label)
    item +=
      '<circle cx="160" cy="26" r="6" fill="#9e684c"/><path d="M160 26Q124-55 163-35Q189-28 160 26" stroke="#e4b571" stroke-width="5" fill="none"/>';
  if (!init)
    item +=
      '<text x="160" y="165" font-family="DM Sans" font-size="' +
      (vertical ? 8 : 11) +
      '" letter-spacing="1.4" text-anchor="middle" fill="#88495d">' +
      ({
        L: '',
        E: '',
        A: 'UNA LUNA PARA',
        N: 'TU PRIMER DÍA',
        T: 'CON TODO MI CARIÑO',
        D: 'TU GRAN DÍA',
        B: 'CON CARIÑO',
        M: 'MI CELEBRACIÓN',
        P: 'UN DETALLE PARA',
      }[code] || 'PARA') +
      '</text>';
  item +=
    '<text x="160" y="' +
    (init ? 238 : 216) +
    '" data-print="" data-limit="' +
    (vertical ? 97 : width - 54) +
    '" text-anchor="middle" font-size="' +
    (vertical ? 36 : 48) +
    '" font-weight="650" font-family="Caveat" fill="#923551">Luna</text><path d="M135 251q25-7 50 0" fill="none" stroke="#d59e5f"/>';
  if (code === 'P')
    item =
      '<g transform="translate(-36 12) rotate(-8 160 150) scale(.9)">' +
      item +
      '</g><g transform="translate(127 92) scale(.66) rotate(12 160 150)">' +
      item +
      '</g><g transform="translate(74 175) scale(.37)">' +
      item +
      '</g>';
  return (
    '<svg viewBox="0 0 320 305" aria-label="Simulación del nombre"><defs><linearGradient id="' +
    id +
    '" x2=".8" y2="1"><stop stop-color="#f8c46b"/><stop offset=".48" stop-color="#fff5c3"/><stop offset="1" stop-color="#dd9147"/></linearGradient></defs>' +
    item +
    '</svg>'
  );
}
