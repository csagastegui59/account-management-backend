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

describe('Closing the day of an account', () => {
  // The example of the day: 100,000 + 25,000 - 10,000 = 115,000 cents.
  const dayWithMovements = () => {
    const day = dayOf();
    day.addMovement(new Movement('CREDIT', Money.of(25_000, 'PEN'), 'Cobranza'));
    day.addMovement(new Movement('DEBIT', Money.of(10_000, 'PEN'), 'Proveedor'));
    return day;
  };

  it('closes when the bank reports the closing balance that the day calculated', () => {
    const day = dayWithMovements();

    day.close(Money.of(115_000, 'PEN'));

    expect(day.status).toBe('CLOSED');
  });

  it('closes a day without movements with its opening balance', () => {
    const day = dayOf();

    day.close(Money.of(100_000, 'PEN'));

    expect(day.status).toBe('CLOSED');
  });

  it('closes an overdrawn day when the bank reports the same negative balance', () => {
    const day = AccountDay.open({
      accountNumber: '104020010',
      date: '2026-11-16',
      openingBalance: Money.of(-5_000, 'PEN'),
    });

    day.close(Money.of(-5_000, 'PEN'));

    expect(day.status).toBe('CLOSED');
  });

  it('does not close when the bank reports less, and says how much the bank lacks', () => {
    const day = dayWithMovements();

    expect(() => day.close(Money.of(114_000, 'PEN'))).toThrow(
      expect.objectContaining({
        code: 'CLOSING_BALANCE_MISMATCH',
        details: [
          'El saldo calculado es 115000 y el banco informa 114000 (en centavos de PEN).',
          'Al banco le faltan 1000 (en centavos de PEN).',
        ],
      }) as Error,
    );
    expect(day.status).toBe('OPEN');
  });

  it('does not close when the bank reports more, and says how much the bank has over', () => {
    const day = dayWithMovements();

    expect(() => day.close(Money.of(115_500, 'PEN'))).toThrow(
      expect.objectContaining({
        code: 'CLOSING_BALANCE_MISMATCH',
        details: [
          'El saldo calculado es 115000 y el banco informa 115500 (en centavos de PEN).',
          'Al banco le sobran 500 (en centavos de PEN).',
        ],
      }) as Error,
    );
    expect(day.status).toBe('OPEN');
  });

  it('can be closed after a closing that did not match', () => {
    const day = dayWithMovements();
    expect(() => day.close(Money.of(114_000, 'PEN'))).toThrow(
      expect.objectContaining({ code: 'CLOSING_BALANCE_MISMATCH' }) as Error,
    );

    day.close(Money.of(115_000, 'PEN'));

    expect(day.status).toBe('CLOSED');
  });

  it('does not close with a balance in another currency than the account', () => {
    const day = dayWithMovements();

    expect(() => day.close(Money.of(115_000, 'USD'))).toThrow(
      expect.objectContaining({ code: 'CURRENCY_MISMATCH' }) as Error,
    );
    expect(day.status).toBe('OPEN');
  });

  it('refuses to close a day that is already closed, whatever the bank reports', () => {
    const day = dayWithMovements();
    day.close(Money.of(115_000, 'PEN'));

    expect(() => day.close(Money.of(115_000, 'PEN'))).toThrow(
      expect.objectContaining({ code: 'DAY_CLOSED' }) as Error,
    );
    expect(() => day.close(Money.of(1, 'PEN'))).toThrow(
      expect.objectContaining({ code: 'DAY_CLOSED' }) as Error,
    );
    expect(day.status).toBe('CLOSED');
  });

  it('admits no more movements once it is closed', () => {
    const day = dayWithMovements();
    day.close(Money.of(115_000, 'PEN'));

    expect(() => day.addMovement(new Movement('CREDIT', Money.of(1, 'PEN'), 'Cobranza'))).toThrow(
      expect.objectContaining({ code: 'DAY_CLOSED' }) as Error,
    );
    expect(day.movements).toHaveLength(2);
  });
});
