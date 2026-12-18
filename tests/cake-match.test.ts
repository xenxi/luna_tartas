import { describe, expect, it } from 'vitest';
import { matchCake } from '../src/components/products/cake-match';

describe('cake listing result', () => {
  const designs = [
    { label: 'dumbo', minor: 2500 },
    { label: 'mickey', minor: 2000 },
    { label: 'lilo y stitch', minor: 2500 },
    { label: 'minnie', minor: 2000 },
  ];
  const find = (query: string, limit = 0) =>
    matchCake(
      designs,
      query.split(' ').filter(Boolean),
      'tarta de pañales',
      limit,
    );
  it('keeps the first design for a generic search and selects the first affordable one at the price limit', () => {
    expect(find('')).toBe(0);
    expect(find('tarta de', 2000)).toBe(1);
    expect(find('', 1999)).toBe(-1);
  });
  it('matches either part of a name in addition to generic product words', () => {
    expect(find('tarta stitch')).toBe(2);
    expect(find('lilo')).toBe(2);
    expect(find('minnie', 2000)).toBe(3);
  });
  it('does not combine a name with the price of another theme', () => {
    expect(find('dumbo', 2000)).toBe(-1);
    expect(find('minnie stitch')).toBe(-1);
  });
});
