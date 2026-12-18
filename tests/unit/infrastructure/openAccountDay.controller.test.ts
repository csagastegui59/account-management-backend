import { OpenAccountDay } from '@application/usecases/index.js';
import { AccountDay } from '@domain/aggregates/index.js';
import { Money } from '@domain/value-objects/index.js';
import { OpenAccountDayController } from '@infrastructure/presentation/http/v1/openAccountDay.controller.js';
import { configureApp } from '@infrastructure/presentation/http/configureApp.js';
import { InMemoryAccountDayRepository } from '@infrastructure/repository/inMemoryAccountDay.repository.js';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

const URL = '/v1/account-days';
const DAY = {
  accountNumber: '104020010',
  date: '2026-11-16',
  openingBalanceInCents: 100_000,
  currency: 'PEN',
};

describe('POST /v1/account-days', () => {
  let app: INestApplication;
  let repository: InMemoryAccountDayRepository;
  const httpServer = () => app.getHttpServer() as Parameters<typeof request>[0];

  beforeEach(async () => {
    repository = new InMemoryAccountDayRepository();
    const module = await Test.createTestingModule({
      controllers: [OpenAccountDayController],
      providers: [
        {
          provide: OpenAccountDay,
          useFactory: () => new OpenAccountDay({ accountDayRepository: repository }),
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

  it('answers 201 and keeps the day', async () => {
    await request(httpServer()).post(URL).send(DAY).expect(201);

    const day = await repository.find('104020010', '2026-11-16');
    expect(day?.calculatedClosing.cents).toBe(100_000);
  });

  it('answers 422 when the body is badly written', async () => {
    await request(httpServer())
      .post(URL)
      .send({ ...DAY, openingBalanceInCents: 10.5 })
      .expect(422);
  });

  it('answers 400 with the code of the business error when the day already exists', async () => {
    repository = new InMemoryAccountDayRepository([
      AccountDay.open({
        accountNumber: '104020010',
        date: '2026-11-16',
        openingBalance: Money.of(0, 'PEN'),
      }),
    ]);
    await app.close();
    const module = await Test.createTestingModule({
      controllers: [OpenAccountDayController],
      providers: [
        {
          provide: OpenAccountDay,
          useFactory: () => new OpenAccountDay({ accountDayRepository: repository }),
        },
      ],
    }).compile();
    app = module.createNestApplication();
    configureApp(app);
    await app.init();

    const response = await request(httpServer()).post(URL).send(DAY).expect(400);

    const body = response.body as { error: { code: string } };
    expect(body.error.code).toBe('DAY_ALREADY_EXISTS');
  });
});
