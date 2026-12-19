import { AddMovement, CloseAccountDay } from '@application/usecases/index.js';
import { AccountDay } from '@domain/aggregates/index.js';
import { Movement } from '@domain/entities/index.js';
import { Money } from '@domain/value-objects/index.js';
import { InMemoryAccountDayRepository } from '@infrastructure/repository/inMemoryAccountDay.repository.js';

const COMMAND = {
  accountNumber: '104020010',
  date: '2026-11-16',
  bankClosingBalanceInCents: 115_000,
  currency: 'PEN',
};

// The day opens with 100,000 cents, has a credit of 25,000 and a debit of 10,000: it calculates 115,000.
const repositoryWithTheDay = () => {
  const day = AccountDay.open({
    accountNumber: '104020010',
    date: '2026-11-16',
    openingBalance: Money.of(100_000, 'PEN'),
  });
  day.addMovement(new Movement('CREDIT', Money.of(25_000, 'PEN'), 'Cobranza'));
  day.addMovement(new Movement('DEBIT', Money.of(10_000, 'PEN'), 'Proveedor'));
  return new InMemoryAccountDayRepository([day]);
};

describe('Closing the day of an account', () => {
  it('closes the day and keeps it closed', async () => {
    const accountDayRepository = repositoryWithTheDay();

    await new CloseAccountDay({ accountDayRepository }).execute(COMMAND);

    const day = await accountDayRepository.find('104020010', '2026-11-16');
    expect(day?.status).toBe('CLOSED');
  });

  it('leaves the day open when the bank closing balance does not match', async () => {
    const accountDayRepository = repositoryWithTheDay();

    await expect(
      new CloseAccountDay({ accountDayRepository }).execute({
        ...COMMAND,
        bankClosingBalanceInCents: 114_000,
      }),
    ).rejects.toMatchObject({ code: 'CLOSING_BALANCE_MISMATCH' });

    const day = await accountDayRepository.find('104020010', '2026-11-16');
    expect(day?.status).toBe('OPEN');
  });

  it('answers a day that does not exist', async () => {
    const accountDayRepository = new InMemoryAccountDayRepository();

    await expect(
      new CloseAccountDay({ accountDayRepository }).execute(COMMAND),
    ).rejects.toMatchObject({ code: 'DAY_NOT_FOUND' });
  });

  it('refuses to close a day that is already closed', async () => {
    const accountDayRepository = repositoryWithTheDay();
    const closeAccountDay = new CloseAccountDay({ accountDayRepository });
    await closeAccountDay.execute(COMMAND);

    await expect(closeAccountDay.execute(COMMAND)).rejects.toMatchObject({ code: 'DAY_CLOSED' });
  });

  it('refuses the movements that come after the day was closed', async () => {
    const accountDayRepository = repositoryWithTheDay();
    await new CloseAccountDay({ accountDayRepository }).execute(COMMAND);

    await expect(
      new AddMovement({ accountDayRepository }).execute({
        accountNumber: '104020010',
        date: '2026-11-16',
        kind: 'CREDIT',
        amountInCents: 1,
        currency: 'PEN',
        description: 'Cobranza',
      }),
    ).rejects.toMatchObject({ code: 'DAY_CLOSED' });

    const day = await accountDayRepository.find('104020010', '2026-11-16');
    expect(day?.movements).toHaveLength(2);
  });
});
