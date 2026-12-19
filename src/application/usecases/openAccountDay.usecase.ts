import type { AccountDayRepository } from '@application/repository/index.js';
import { AccountDay } from '@domain/aggregates/index.js';
import { AccountDayError } from '@domain/errors/index.js';
import { Money } from '@domain/value-objects/index.js';

export interface OpenAccountDayDependencies {
  accountDayRepository: AccountDayRepository;
}

/** Opens the day of an account with its opening balance. It reads, asks the domain and saves; it decides nothing. */
export class OpenAccountDay {
  constructor(private readonly _dependencies: OpenAccountDayDependencies) {}

  /** @throws AccountDayError `DAY_ALREADY_EXISTS` when the account already has that day. */
  async execute(command: {
    accountNumber: string;
    date: string;
    openingBalanceInCents: number;
    currency: string;
  }): Promise<void> {
    const { accountDayRepository } = this._dependencies;

    const existing = await accountDayRepository.find(command.accountNumber, command.date);
    if (existing !== undefined) {
      throw new AccountDayError('DAY_ALREADY_EXISTS', [
        `La cuenta ${command.accountNumber} ya tiene el día ${command.date}.`,
      ]);
    }

    const day = AccountDay.open({
      accountNumber: command.accountNumber,
      date: command.date,
      openingBalance: Money.of(command.openingBalanceInCents, command.currency),
    });

    await accountDayRepository.save(day);
  }
}
