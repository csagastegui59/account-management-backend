import { Money } from '@domain/value-objects/index.js';

describe('Money', () => {
  it('adds and subtracts in whole cents', () => {
    const total = Money.of(1_000, 'PEN').plus(Money.of(50, 'PEN')).minus(Money.of(25, 'PEN'));

    expect(total.cents).toBe(1_025);
    expect(total.currency).toBe('PEN');
  });

  it('does not change the money it operates on', () => {
    const money = Money.of(1_000, 'PEN');

    money.plus(Money.of(1, 'PEN'));

    expect(money.cents).toBe(1_000);
  });

  it('refuses amounts that are not whole cents', () => {
    expect(() => Money.of(10.5, 'PEN')).toThrow(
      expect.objectContaining({ code: 'INVALID_AMOUNT' }) as Error,
    );
  });

  it('refuses to mix currencies', () => {
    expect(() => Money.of(1, 'PEN').plus(Money.of(1, 'USD'))).toThrow(
      expect.objectContaining({ code: 'CURRENCY_MISMATCH' }) as Error,
    );
  });

  it('knows when it is zero', () => {
    expect(Money.zero('PEN').isZero()).toBe(true);
    expect(Money.of(1, 'PEN').isZero()).toBe(false);
  });
});
