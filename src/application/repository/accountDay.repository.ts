import type { AccountDay } from '@domain/aggregates/index.js';

/** Loads the day of an account. */
export interface AccountDayRepository {
  /** The day as it stands; `undefined` when it does not exist. */
  find(accountNumber: string, date: string): Promise<AccountDay | undefined>;
}
