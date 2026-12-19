import type { AccountDayRepository } from '@application/repository/index.js';
import { Movement, type MovementKind } from '@domain/entities/index.js';
import { AccountDayError } from '@domain/errors/index.js';
import { Money } from '@domain/value-objects/index.js';

export interface AddMovementDependencies {
  accountDayRepository: AccountDayRepository;
}

/** Adds a movement to the day of an account. It reads, asks the domain and saves; it decides nothing. */
export class AddMovement {
  constructor(private readonly _dependencies: AddMovementDependencies) {}

  /** @throws AccountDayError with the code that says why the movement cannot be added. */
  async execute(command: {
    accountNumber: string;
    date: string;
    kind: MovementKind;
    amountInCents: number;
    currency: string;
    description: string;
  }): Promise<void> {
    const { accountDayRepository } = this._dependencies;

    const day = await accountDayRepository.find(command.accountNumber, command.date);
    if (day === undefined) {
      throw new AccountDayError('DAY_NOT_FOUND', [
        `La cuenta ${command.accountNumber} no tiene el día ${command.date}.`,
      ]);
    }

    day.addMovement(
      new Movement(
        command.kind,
        Money.of(command.amountInCents, command.currency),
        command.description,
      ),
    );

    await accountDayRepository.save(day);
  }
}
