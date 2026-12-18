import type { AccountDay, AccountDayStatus } from '@domain/aggregates/index.js';
import type { MovementKind } from '@domain/entities/index.js';

/** A day of an account as the screens show it. The money is in whole cents, as everywhere in the API. */
export interface AccountDayItem {
  accountNumber: string;
  date: string;
  status: AccountDayStatus;
  currency: string;
  openingBalanceInCents: number;
  movements: { kind: MovementKind; amountInCents: number; description: string }[];
  calculatedClosingInCents: number;
}

export function toAccountDayItem(day: AccountDay): AccountDayItem {
  return {
    accountNumber: day.accountNumber,
    date: day.date,
    status: day.status,
    currency: day.openingBalance.currency,
    openingBalanceInCents: day.openingBalance.cents,
    movements: day.movements.map((movement) => ({
      kind: movement.kind,
      amountInCents: movement.amount.cents,
      description: movement.description,
    })),
    calculatedClosingInCents: day.calculatedClosing.cents,
  };
}
