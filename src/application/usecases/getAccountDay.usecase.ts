import { toAccountDayItem, type AccountDayItem } from '@application/models/index.js';
import type { AccountDayRepository } from '@application/repository/index.js';
import { AccountDayError } from '@domain/errors/index.js';

export interface GetAccountDayDependencies {
  accountDayRepository: AccountDayRepository;
}

/** The day of an account, as the screens show it. It only reads. */
export class GetAccountDay {
  constructor(private readonly _dependencies: GetAccountDayDependencies) {}

  /** @throws AccountDayError with DAY_NOT_FOUND when the account has no such day. */
  async execute(query: { accountNumber: string; date: string }): Promise<AccountDayItem> {
    const day = await this._dependencies.accountDayRepository.find(query.accountNumber, query.date);
    if (day === undefined) {
      throw new AccountDayError('DAY_NOT_FOUND', [
        `La cuenta ${query.accountNumber} no tiene el día ${query.date}.`,
      ]);
    }

    return toAccountDayItem(day);
  }
}
