import { describe, it, expect } from 'vitest';
import {
  cakePlans,
  groupPriceOptions,
  priceOptions,
} from '../src/components/products/price-options';
describe('presentation of editorial options', () => {
  it('retains the original option for the message, including the price', () => {
    const option = 'Papel mate — 12,50 €';
    expect(priceOptions([option, 'Papel satinado- 15€'])).toEqual([
      { value: option, label: 'Papel mate', price: '12,50\u00a0€' },
      {
        value: 'Papel satinado- 15€',
        label: 'Papel satinado',
        price: '15,00\u00a0€',
      },
    ]);
  });
  it('keeps decimal prices from Studio in the cake options', () => {
    const { plans } = cakePlans(
      ["Con 40 pañales Dodot —  36'90 €", 'Con 40 pañales Huggies- 36’90€'],
      ['Dumbo'],
    );
    expect(plans.map((plan) => plan.minor)).toEqual([3690, 3690]);
  });
  it('does not turn quantities or notes into prices', () => {
    expect(
      priceOptions([
        '40 unidades',
        'Precio a consultar',
        'Envío desde 6 €',
        'Con lazo — 10 € más envío',
      ]),
    ).toEqual([]);
  });
});
it('groups identical quantities and preserves each original message', () => {
  const values = ['Con 20 piezas rojas — 6 €', 'Con 20 piezas verdes — 8 €'];
  const group = groupPriceOptions(values);
  expect(group.quantity).toBe('20 piezas');
  expect(group.options.map((o) => o.label)).toEqual(['Rojas', 'Verdes']);
  expect(group.options.map((o) => o.value)).toEqual(values);
  expect(
    groupPriceOptions([...values, 'Con 12 piezas azules — 4 €']).quantity,
  ).toBeUndefined();
});
it('quotes the lowest compatible price without changing editorial order', () => {
  const { plans, startingPrice } = cakePlans(
    [
      'Con 40 pañales marca A — 105 €',
      'Tarta de Sol o Luna con 40 pañales marca B — 9,50 €',
      'Con 40 pañales marca C — 25 €',
    ],
    ['Sol', 'Luna', 'Nube'],
  );
  expect(plans[0]?.title).toBe('Marca A');
  expect(startingPrice('Sol')).toBe('9,50\u00a0€');
  expect(startingPrice('Luna')).toBe('9,50\u00a0€');
  expect(startingPrice('Nube')).toBe('25,00\u00a0€');
});
