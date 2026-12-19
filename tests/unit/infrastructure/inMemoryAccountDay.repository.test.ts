import { AccountDay } from '@domain/aggregates/index.js';
import { Movement } from '@domain/entities/index.js';
import { Money } from '@domain/value-objects/index.js';
import { InMemoryAccountDayRepository } from '@infrastructure/repository/inMemoryAccountDay.repository.js';

const dayOf = () =>
  AccountDay.open({
    accountNumber: '104020010',
    date: '2026-11-16',
    openingBalance: Money.of(100_000, 'PEN'),
  });

describe('The in-memory repository of the days of an account', () => {
  it('answers the day that was saved', async () => {
    const repository = new InMemoryAccountDayRepository();

    await repository.save(dayOf());

    const day = await repository.find('104020010', '2026-11-16');
    expect(day?.status).toBe('OPEN');
    expect(day?.calculatedClosing.cents).toBe(100_000);
  });

  it('replaces the day it had with the one that is saved', async () => {
    const repository = new InMemoryAccountDayRepository();
    const day = dayOf();
    await repository.save(day);

    day.addMovement(new Movement('CREDIT', Money.of(25_000, 'PEN'), 'Cobranza'));
    await repository.save(day);

    const saved = await repository.find('104020010', '2026-11-16');
    expect(saved?.movements).toHaveLength(1);
    expect(saved?.calculatedClosing.cents).toBe(125_000);
  });

  it('keeps the status of the day it saves', async () => {
    const repository = new InMemoryAccountDayRepository();

    await repository.save(
      AccountDay.read({
        accountNumber: '104020010',
        date: '2026-11-16',
        openingBalance: Money.of(100_000, 'PEN'),
        status: 'CLOSED',
      }),
    );

    const day = await repository.find('104020010', '2026-11-16');
    expect(day?.status).toBe('CLOSED');
  });

  it('does not keep a change that was made to the day after saving it', async () => {
    const repository = new InMemoryAccountDayRepository();
    const day = dayOf();
    await repository.save(day);

    day.addMovement(new Movement('CREDIT', Money.of(25_000, 'PEN'), 'Cobranza'));

    const saved = await repository.find('104020010', '2026-11-16');
    expect(saved?.movements).toHaveLength(0);
  });
});
