import { AddMovement } from '@application/usecases/index.js';
import { AccountDay } from '@domain/aggregates/index.js';
import { Money } from '@domain/value-objects/index.js';
import { AddMovementController } from '@infrastructure/presentation/http/v1/addMovement.controller.js';
import { configureApp } from '@infrastructure/presentation/http/configureApp.js';
import { InMemoryAccountDayRepository } from '@infrastructure/repository/inMemoryAccountDay.repository.js';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

const URL = '/v1/account-days/104020010/2026-11-16/movements';
const MOVEMENT = {
  kind: 'CREDIT',
  amountInCents: 25_000,
  currency: 'PEN',
  description: 'Cobranza',
};

describe('POST /v1/account-days/:accountNumber/:date/movements', () => {
  let app: INestApplication;
  let repository: InMemoryAccountDayRepository;
  const httpServer = () => app.getHttpServer() as Parameters<typeof request>[0];

  beforeEach(async () => {
    repository = new InMemoryAccountDayRepository([
      AccountDay.open({
        accountNumber: '104020010',
        date: '2026-11-16',
        openingBalance: Money.of(0, 'PEN'),
      }),
    ]);
    const module = await Test.createTestingModule({
      controllers: [AddMovementController],
      providers: [
        {
          provide: AddMovement,
          useFactory: () => new AddMovement({ accountDayRepository: repository }),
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

  it('answers 201 and keeps the movement', async () => {
    await request(httpServer()).post(URL).send(MOVEMENT).expect(201);

    const day = await repository.find('104020010', '2026-11-16');
    expect(day?.calculatedClosing.cents).toBe(25_000);
  });

  it('answers 422 when the body is badly written', async () => {
    await request(httpServer())
      .post(URL)
      .send({ ...MOVEMENT, amountInCents: 10.5 })
      .expect(422);
  });

  it('answers 400 with the code of the business error', async () => {
    const response = await request(httpServer())
      .post(URL)
      .send({ ...MOVEMENT, currency: 'USD' })
      .expect(400);

    const body = response.body as { error: { code: string; message: string } };
    expect(body.error.code).toBe('CURRENCY_MISMATCH');
    expect(body.error.message).toBe('Los montos están en monedas distintas.');
  });
});
