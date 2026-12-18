import { OpenAccountDay } from '@application/usecases/index.js';
import { AccountDay } from '@domain/aggregates/index.js';
import { Money } from '@domain/value-objects/index.js';
import { InMemoryAccountDayRepository } from '@infrastructure/repository/inMemoryAccountDay.repository.js';

const COMMAND = {
  accountNumber: '104020010',
  date: '2026-11-16',
  openingBalanceInCents: 100_000,
  currency: 'PEN',
};

describe('Opening the day of an account', () => {
  it('stores the day with its opening balance', async () => {
    const accountDayRepository = new InMemoryAccountDayRepository();

    await new OpenAccountDay({ accountDayRepository }).execute(COMMAND);

    const day = await accountDayRepository.find('104020010', '2026-11-16');
    expect(day?.status).toBe('OPEN');
    expect(day?.calculatedClosing.cents).toBe(100_000);
  });

  it('refuses a day that the account already has', async () => {
    const accountDayRepository = new InMemoryAccountDayRepository([
      AccountDay.open({
        accountNumber: '104020010',
        date: '2026-11-16',
        openingBalance: Money.of(0, 'PEN'),
      }),
    ]);

    await expect(
      new OpenAccountDay({ accountDayRepository }).execute(COMMAND),
    ).rejects.toMatchObject({
      code: 'DAY_ALREADY_EXISTS',
    });
  });
});
