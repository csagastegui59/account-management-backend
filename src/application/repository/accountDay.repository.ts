import type { AccountDay } from '@domain/aggregates/index.js';

/** Loads and saves the day of an account. */
export interface AccountDayRepository {
  /** The day as it stands; `undefined` when it does not exist. */
  find(accountNumber: string, date: string): Promise<AccountDay | undefined>;

  /** Saves the day as it stands: a new day is kept, and a day the repository already had is replaced. */
  save(day: AccountDay): Promise<void>;
}
