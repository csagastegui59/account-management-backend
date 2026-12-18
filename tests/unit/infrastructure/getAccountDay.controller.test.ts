import { GetAccountDay } from '@application/usecases/index.js';
import { AccountDay } from '@domain/aggregates/index.js';
import { Movement } from '@domain/entities/index.js';
import { Money } from '@domain/value-objects/index.js';
import { configureApp } from '@infrastructure/presentation/http/configureApp.js';
import { GetAccountDayController } from '@infrastructure/presentation/http/v1/getAccountDay.controller.js';
import { InMemoryAccountDayRepository } from '@infrastructure/repository/inMemoryAccountDay.repository.js';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

describe('GET /v1/account-days/:accountNumber/:date', () => {
  let app: INestApplication;
  const httpServer = () => app.getHttpServer() as Parameters<typeof request>[0];

  beforeEach(async () => {
    const day = AccountDay.open({
      accountNumber: '104020010',
      date: '2026-11-16',
      openingBalance: Money.of(100_000, 'PEN'),
    });
    day.addMovement(new Movement('CREDIT', Money.of(25_000, 'PEN'), 'Cobranza'));
    const repository = new InMemoryAccountDayRepository([day]);
    const module = await Test.createTestingModule({
      controllers: [GetAccountDayController],
      providers: [
        {
          provide: GetAccountDay,
          useFactory: () => new GetAccountDay({ accountDayRepository: repository }),
        },
      ],
    }).compile();
    app = module.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('answers 200 with the day, and the money in whole cents', async () => {
    const response = await request(httpServer())
      .get('/v1/account-days/104020010/2026-11-16')
      .expect(200);

    expect(response.body).toEqual({
      accountNumber: '104020010',
      date: '2026-11-16',
      status: 'OPEN',
      currency: 'PEN',
      openingBalanceInCents: 100_000,
      movements: [{ kind: 'CREDIT', amountInCents: 25_000, description: 'Cobranza' }],
      calculatedClosingInCents: 125_000,
    });
  });

  it('answers the error of the business when the day does not exist', async () => {
    const response = await request(httpServer())
      .get('/v1/account-days/104020010/2026-11-17')
      .expect(400);

    const body = response.body as { error: { code: string } };
    expect(body.error.code).toBe('DAY_NOT_FOUND');
  });
});
