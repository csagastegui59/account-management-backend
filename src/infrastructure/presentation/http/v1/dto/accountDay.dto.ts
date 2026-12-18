import type { AccountDayItem } from '@application/models/index.js';
import type { AccountDayStatus } from '@domain/aggregates/index.js';
import type { MovementKind } from '@domain/entities/index.js';

export class MovementDto {
  kind: MovementKind;
  /** In whole cents of the currency. */
  amountInCents: number;
  description: string;

  constructor(movement: AccountDayItem['movements'][number]) {
    this.kind = movement.kind;
    this.amountInCents = movement.amountInCents;
    this.description = movement.description;
  }
}

export class AccountDayDto {
  accountNumber: string;
  /** The day, `YYYY-MM-DD`. */
  date: string;
  status: AccountDayStatus;
  currency: string;
  /** In whole cents of the currency. */
  openingBalanceInCents: number;
  movements: MovementDto[];
  /** The opening plus the credits minus the debits, in whole cents of the currency. */
  calculatedClosingInCents: number;

  constructor(day: AccountDayItem) {
    this.accountNumber = day.accountNumber;
    this.date = day.date;
    this.status = day.status;
    this.currency = day.currency;
    this.openingBalanceInCents = day.openingBalanceInCents;
    this.movements = day.movements.map((movement) => new MovementDto(movement));
    this.calculatedClosingInCents = day.calculatedClosingInCents;
  }
}
