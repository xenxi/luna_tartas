// Coordinates are measured in each retouched photograph at 600 units wide.
// Each print has its own centre, available ink box and angle on the paper.
type Print = {
  x: number;
  y: number;
  width: number;
  height: number;
  angle: number;
  color: string;
  style:
    | 'script'
    | 'signature'
    | 'bold'
    | 'playful'
    | 'condensed'
    | 'card'
    | 'kit'
    | 'ribbon';
};
interface Photo {
  view: string;
  zoom: string;
  prints: Print[];
}
export const namePhotos = {
  dino: {
    view: '35 34 530 626',
    zoom: '82 10 404 353',
    prints: [
      {
        x: 284,
        y: 176,
        width: 310,
        height: 44,
        angle: -1,
        color: '#25432d',
        style: 'bold',
      },
    ],
  },
  tag: {
    view: '97 84 411 388',
    zoom: '190 245 225 179',
    prints: [
      {
        x: 303,
        y: 334,
        width: 121,
        height: 18,
        angle: 0,
        color: '#773e42',
        style: 'playful',
      },
    ],
  },
  invite: {
    view: '0 36 600 704',
    zoom: '235 217 257 216',
    prints: [
      {
        x: 365,
        y: 324,
        width: 168,
        height: 42,
        angle: 2.5,
        color: '#ad6775',
        style: 'script',
      },
      {
        x: 178,
        y: 426,
        width: 145,
        height: 39,
        angle: -34,
        color: '#ad6775',
        style: 'script',
      },
    ],
  },
  kit: {
    view: '0 0 600 656',
    zoom: '169 0 278 281',
    prints: [
      {
        x: 308,
        y: 61,
        width: 154,
        height: 32,
        angle: 2,
        color: '#ecf5f9',
        style: 'kit',
      },
    ],
  },
  frame: {
    view: '61 48 488 545',
    zoom: '174 278 281 247',
    prints: [
      {
        x: 317,
        y: 403,
        width: 191,
        height: 31,
        angle: -4,
        color: '#9a9e71',
        style: 'bold',
      },
    ],
  },
  carousel: {
    view: '0 52 600 708',
    zoom: '63 370 277 252',
    prints: [
      {
        x: 183,
        y: 501,
        width: 106,
        height: 39,
        angle: -10,
        color: '#a96a5b',
        style: 'condensed',
      },
    ],
  },
  book: {
    view: '0 55 600 709',
    zoom: '155 172 234 224',
    prints: [
      {
        x: 271,
        y: 283,
        width: 140,
        height: 42,
        angle: -1,
        color: '#643244',
        style: 'script',
      },
    ],
  },
  pack: {
    view: '0 0 600 635',
    zoom: '213 364 181 174',
    prints: [
      {
        x: 109,
        y: 401,
        width: 174,
        height: 81,
        angle: 0,
        color: '#98585b',
        style: 'signature',
      },
      {
        x: 304,
        y: 448,
        width: 133,
        height: 48,
        angle: 5,
        color: '#98585b',
        style: 'signature',
      },
      {
        x: 491,
        y: 327,
        width: 137,
        height: 30,
        angle: 13,
        color: '#98585b',
        style: 'signature',
      },
    ],
  },
  card: {
    view: '36 144 527 638',
    zoom: '117 344 219 223',
    prints: [
      {
        x: 230,
        y: 461,
        width: 144,
        height: 24,
        angle: -17,
        color: '#005765',
        style: 'card',
      },
    ],
  },
  xmas: {
    view: '0 0 600 822',
    zoom: '98 375 404 424',
    prints: [
      {
        x: 300,
        y: 741,
        width: 295,
        height: 45,
        angle: 0,
        color: '#982133',
        style: 'ribbon',
      },
    ],
  },
} satisfies Record<string, Photo>;
export type PhotoKind = keyof typeof namePhotos;
