import type { AccountDayRepository } from '@application/repository/index.js';
import { AccountDayError } from '@domain/errors/index.js';
import { Money } from '@domain/value-objects/index.js';

export interface CloseAccountDayDependencies {
  accountDayRepository: AccountDayRepository;
}

/**
 * Closes the day of an account with the closing balance the bank reports. It reads, asks the domain and saves; it
 * decides nothing.
 */
export class CloseAccountDay {
  constructor(private readonly _dependencies: CloseAccountDayDependencies) {}

  /** @throws AccountDayError with the code that says why the day cannot be closed. */
  async execute(command: {
    accountNumber: string;
    date: string;
    bankClosingBalanceInCents: number;
    currency: string;
  }): Promise<void> {
    const { accountDayRepository } = this._dependencies;

    const day = await accountDayRepository.find(command.accountNumber, command.date);
    if (day === undefined) {
      throw new AccountDayError('DAY_NOT_FOUND', [
        `La cuenta ${command.accountNumber} no tiene el día ${command.date}.`,
      ]);
    }

    day.close(Money.of(command.bankClosingBalanceInCents, command.currency));

    await accountDayRepository.save(day);
  }
}
