import type { AccountDayRepository } from '@application/repository/index.js';
import { AccountDay } from '@domain/aggregates/index.js';

/**
 * Keeps the days in memory: the small project has no database. It keeps a copy of each day it starts with or saves and
 * gives a new copy when a day is read, as a database does: a change to a day that was not stored is not kept.
 */
export class InMemoryAccountDayRepository implements AccountDayRepository {
  private readonly _days = new Map<string, AccountDay>();

  constructor(days: readonly AccountDay[] = []) {
    for (const day of days) {
      this._days.set(this.keyOf(day.accountNumber, day.date), this.copyOf(day));
    }
  }

  find(accountNumber: string, date: string): Promise<AccountDay | undefined> {
    const stored = this._days.get(this.keyOf(accountNumber, date));
    return Promise.resolve(stored === undefined ? undefined : this.copyOf(stored));
  }

  save(day: AccountDay): Promise<void> {
    this._days.set(this.keyOf(day.accountNumber, day.date), this.copyOf(day));
    return Promise.resolve();
  }

  private keyOf(accountNumber: string, date: string): string {
    return `${accountNumber}|${date}`;
  }

  private copyOf(day: AccountDay): AccountDay {
    return AccountDay.read({
      accountNumber: day.accountNumber,
      date: day.date,
      openingBalance: day.openingBalance,
      movements: day.movements,
      status: day.status,
    });
  }
}
