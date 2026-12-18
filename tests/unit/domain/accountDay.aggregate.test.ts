import { AccountDay } from '@domain/aggregates/index.js';
import { Movement } from '@domain/entities/index.js';
import { Money } from '@domain/value-objects/index.js';

const dayOf = () =>
  AccountDay.open({
    accountNumber: '104020010',
    date: '2026-11-16',
    openingBalance: Money.of(100_000, 'PEN'),
  });

describe('The day of an account', () => {
  it('calculates its closing as the opening plus the credits minus the debits', () => {
    const day = dayOf();
    day.addMovement(new Movement('CREDIT', Money.of(25_000, 'PEN'), 'Cobranza'));
    day.addMovement(new Movement('DEBIT', Money.of(10_000, 'PEN'), 'Proveedor'));

    expect(day.calculatedClosing.cents).toBe(115_000);
  });

  it('starts open and without movements', () => {
    const day = dayOf();

    expect(day.status).toBe('OPEN');
    expect(day.movements).toHaveLength(0);
    expect(day.calculatedClosing.cents).toBe(100_000);
  });

  it('refuses a movement in another currency than the account', () => {
    const day = dayOf();

    expect(() => day.addMovement(new Movement('CREDIT', Money.of(1, 'USD'), 'Cobranza'))).toThrow(
      expect.objectContaining({ code: 'CURRENCY_MISMATCH' }) as Error,
    );
    expect(day.movements).toHaveLength(0);
  });

  it('refuses a movement when the day is closed', () => {
    const day = AccountDay.read({
      accountNumber: '104020010',
      date: '2026-11-16',
      openingBalance: Money.of(100_000, 'PEN'),
      status: 'CLOSED',
    });

    expect(() => day.addMovement(new Movement('CREDIT', Money.of(1, 'PEN'), 'Cobranza'))).toThrow(
      expect.objectContaining({ code: 'DAY_CLOSED' }) as Error,
    );
  });
});
