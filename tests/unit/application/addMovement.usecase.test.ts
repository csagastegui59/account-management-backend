import { AddMovement } from '@application/usecases/index.js';
import { AccountDay } from '@domain/aggregates/index.js';
import { Money } from '@domain/value-objects/index.js';
import { InMemoryAccountDayRepository } from '@infrastructure/repository/inMemoryAccountDay.repository.js';

const COMMAND = {
  accountNumber: '104020010',
  date: '2026-11-16',
  kind: 'CREDIT' as const,
  amountInCents: 25_000,
  currency: 'PEN',
  description: 'Cobranza',
};

describe('Adding a movement', () => {
  it('saves the movement in the day of the account', async () => {
    const accountDayRepository = new InMemoryAccountDayRepository([
      AccountDay.open({
        accountNumber: '104020010',
        date: '2026-11-16',
        openingBalance: Money.of(0, 'PEN'),
      }),
    ]);

    await new AddMovement({ accountDayRepository }).execute(COMMAND);

    const day = await accountDayRepository.find('104020010', '2026-11-16');
    expect(day?.calculatedClosing.cents).toBe(25_000);
  });

  it('answers a day that does not exist', async () => {
    const accountDayRepository = new InMemoryAccountDayRepository();

    await expect(new AddMovement({ accountDayRepository }).execute(COMMAND)).rejects.toMatchObject({
      code: 'DAY_NOT_FOUND',
    });
  });
});
