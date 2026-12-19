import { AccountDayError } from '@domain/errors/index.js';
import type { Movement } from '@domain/entities/index.js';
import type { Money } from '@domain/value-objects/index.js';

export type AccountDayStatus = 'OPEN' | 'CLOSED';

export interface AccountDayInput {
  accountNumber: string;
  /** The day, `YYYY-MM-DD`. */
  date: string;
  /** The balance the day starts with, in the currency of the account. */
  openingBalance: Money;
  movements?: readonly Movement[];
  status?: AccountDayStatus;
}

/**
 * A day of a bank account: it starts with a balance, collects the movements of the day and, when the bank reports its
 * closing balance, is closed. While it is open it changes only through its methods.
 */
export class AccountDay {
  readonly accountNumber: string;
  readonly date: string;
  readonly openingBalance: Money;
  private readonly _movements: Movement[];
  private _status: AccountDayStatus;

  private constructor(input: AccountDayInput) {
    this.accountNumber = input.accountNumber;
    this.date = input.date;
    this.openingBalance = input.openingBalance;
    this._movements = [...(input.movements ?? [])];
    this._status = input.status ?? 'OPEN';
  }

  /** A day that starts now: open and without movements. */
  static open(
    input: Pick<AccountDayInput, 'accountNumber' | 'date' | 'openingBalance'>,
  ): AccountDay {
    return new AccountDay(input);
  }

  /** A day as its repository read it. */
  static read(input: AccountDayInput): AccountDay {
    return new AccountDay(input);
  }

  get movements(): readonly Movement[] {
    return this._movements;
  }

  get status(): AccountDayStatus {
    return this._status;
  }

  /** The opening balance plus the credits minus the debits. */
  get calculatedClosing(): Money {
    return this._movements.reduce(
      (balance, movement) =>
        movement.kind === 'CREDIT' ? balance.plus(movement.amount) : balance.minus(movement.amount),
      this.openingBalance,
    );
  }

  /**
   * Adds a movement of the day.
   * @throws AccountDayError with DAY_CLOSED or CURRENCY_MISMATCH.
   */
  addMovement(movement: Movement): void {
    if (this._status === 'CLOSED') {
      throw new AccountDayError('DAY_CLOSED', [
        `El día ${this.date} de la cuenta ${this.accountNumber}.`,
      ]);
    }
    if (movement.amount.currency !== this.openingBalance.currency) {
      throw new AccountDayError('CURRENCY_MISMATCH', [
        `La cuenta está en ${this.openingBalance.currency} y el movimiento en ${movement.amount.currency}.`,
      ]);
    }
    this._movements.push(movement);
  }

  /**
   * Closes the day when the closing balance the bank reports is the one the day calculated. When it is not, the day
   * stays as it was and the error says how much the difference is.
   * @throws AccountDayError with DAY_CLOSED, CURRENCY_MISMATCH or CLOSING_BALANCE_MISMATCH.
   */
  close(bankClosingBalance: Money): void {
    if (this._status === 'CLOSED') {
      throw new AccountDayError('DAY_CLOSED', [
        `El día ${this.date} de la cuenta ${this.accountNumber}.`,
      ]);
    }
    const calculated = this.calculatedClosing;
    const difference = calculated.minus(bankClosingBalance);
    if (!difference.isZero()) {
      const unit = `(en centavos de ${calculated.currency})`;
      const outcome =
        difference.cents > 0
          ? `Al banco le faltan ${difference.cents} ${unit}.`
          : `Al banco le sobran ${-difference.cents} ${unit}.`;
      throw new AccountDayError('CLOSING_BALANCE_MISMATCH', [
        `El saldo calculado es ${calculated.cents} y el banco informa ${bankClosingBalance.cents} ${unit}.`,
        outcome,
      ]);
    }
    this._status = 'CLOSED';
  }
}
