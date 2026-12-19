import {
  AddMovement,
  CloseAccountDay,
  GetAccountDay,
  OpenAccountDay,
} from '@application/usecases/index.js';
import { GetAccountDayController } from '@infrastructure/presentation/http/v1/getAccountDay.controller.js';
import { AddMovementController } from '@infrastructure/presentation/http/v1/addMovement.controller.js';
import { CloseAccountDayController } from '@infrastructure/presentation/http/v1/closeAccountDay.controller.js';
import { OpenAccountDayController } from '@infrastructure/presentation/http/v1/openAccountDay.controller.js';
import { InMemoryAccountDayRepository } from '@infrastructure/repository/inMemoryAccountDay.repository.js';
import { Module } from '@nestjs/common';

/** The account days: the use cases with their adapters, wired by hand. */
@Module({
  controllers: [
    OpenAccountDayController,
    AddMovementController,
    CloseAccountDayController,
    GetAccountDayController,
  ],
  providers: [
    {
      // The small project has no database: it starts without days, and a day is opened through the API.
      provide: InMemoryAccountDayRepository,
      useFactory: (): InMemoryAccountDayRepository => new InMemoryAccountDayRepository(),
    },
    {
      provide: OpenAccountDay,
      inject: [InMemoryAccountDayRepository],
      useFactory: (accountDayRepository: InMemoryAccountDayRepository): OpenAccountDay =>
        new OpenAccountDay({ accountDayRepository }),
    },
    {
      provide: AddMovement,
      inject: [InMemoryAccountDayRepository],
      useFactory: (accountDayRepository: InMemoryAccountDayRepository): AddMovement =>
        new AddMovement({ accountDayRepository }),
    },
    {
      provide: CloseAccountDay,
      inject: [InMemoryAccountDayRepository],
      useFactory: (accountDayRepository: InMemoryAccountDayRepository): CloseAccountDay =>
        new CloseAccountDay({ accountDayRepository }),
    },
    {
      provide: GetAccountDay,
      inject: [InMemoryAccountDayRepository],
      useFactory: (accountDayRepository: InMemoryAccountDayRepository): GetAccountDay =>
        new GetAccountDay({ accountDayRepository }),
    },
  ],
})
export class AccountDaysModule {}
