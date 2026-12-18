import { AccountDayError } from '@domain/errors/index.js';

/** An amount of money in whole cents of one currency. It never changes: every operation answers a new one. */
export class Money {
  private constructor(
    readonly cents: number,
    readonly currency: string,
  ) {}

  /** @throws AccountDayError with INVALID_AMOUNT when the cents are not a whole number. */
  static of(cents: number, currency: string): Money {
    if (!Number.isSafeInteger(cents)) {
      throw new AccountDayError('INVALID_AMOUNT', [`${cents} no son centavos enteros.`]);
    }
    return new Money(cents, currency);
  }

  static zero(currency: string): Money {
    return new Money(0, currency);
  }

  /** @throws AccountDayError with CURRENCY_MISMATCH when the other one is in another currency. */
  plus(other: Money): Money {
    this.assertSameCurrency(other);
    return new Money(this.cents + other.cents, this.currency);
  }

  /** @throws AccountDayError with CURRENCY_MISMATCH when the other one is in another currency. */
  minus(other: Money): Money {
    this.assertSameCurrency(other);
    return new Money(this.cents - other.cents, this.currency);
  }

  isZero(): boolean {
    return this.cents === 0;
  }

  private assertSameCurrency(other: Money): void {
    if (this.currency !== other.currency) {
      throw new AccountDayError('CURRENCY_MISMATCH', [`${this.currency} y ${other.currency}.`]);
    }
  }
}
