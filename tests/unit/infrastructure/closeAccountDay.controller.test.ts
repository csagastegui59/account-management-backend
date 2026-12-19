import { CloseAccountDay } from '@application/usecases/index.js';
import { AccountDay } from '@domain/aggregates/index.js';
import { Movement } from '@domain/entities/index.js';
import { Money } from '@domain/value-objects/index.js';
import { configureApp } from '@infrastructure/presentation/http/configureApp.js';
import { CloseAccountDayController } from '@infrastructure/presentation/http/v1/closeAccountDay.controller.js';
import { InMemoryAccountDayRepository } from '@infrastructure/repository/inMemoryAccountDay.repository.js';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

const URL = '/v1/account-days/104020010/2026-11-16/closings';
// The day opens with 100,000 cents, has a credit of 25,000 and a debit of 10,000: it calculates 115,000.
const CLOSING = { bankClosingBalanceInCents: 115_000, currency: 'PEN' };

describe('POST /v1/account-days/:accountNumber/:date/closings', () => {
  let app: INestApplication;
  let repository: InMemoryAccountDayRepository;
  const httpServer = () => app.getHttpServer() as Parameters<typeof request>[0];

  beforeEach(async () => {
    const day = AccountDay.open({
      accountNumber: '104020010',
      date: '2026-11-16',
      openingBalance: Money.of(100_000, 'PEN'),
    });
    day.addMovement(new Movement('CREDIT', Money.of(25_000, 'PEN'), 'Cobranza'));
    day.addMovement(new Movement('DEBIT', Money.of(10_000, 'PEN'), 'Proveedor'));
    repository = new InMemoryAccountDayRepository([day]);
    const module = await Test.createTestingModule({
      controllers: [CloseAccountDayController],
      providers: [
        {
          provide: CloseAccountDay,
          useFactory: () => new CloseAccountDay({ accountDayRepository: repository }),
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

  it('answers 201 and keeps the day closed', async () => {
    await request(httpServer()).post(URL).send(CLOSING).expect(201);

    const day = await repository.find('104020010', '2026-11-16');
    expect(day?.status).toBe('CLOSED');
  });

  it('answers 400 with the difference when the bank closing balance does not match', async () => {
    const response = await request(httpServer())
      .post(URL)
      .send({ ...CLOSING, bankClosingBalanceInCents: 114_000 })
      .expect(400);

    const body = response.body as { error: { code: string; message: string; details: string[] } };
    expect(body.error.code).toBe('CLOSING_BALANCE_MISMATCH');
    expect(body.error.message).toBe(
      'El saldo del banco no coincide con el calculado: el día no se cerró.',
    );
    expect(body.error.details).toContain('Al banco le faltan 1000 (en centavos de PEN).');
    const day = await repository.find('104020010', '2026-11-16');
    expect(day?.status).toBe('OPEN');
  });

  it('answers 400 when the day is already closed', async () => {
    await request(httpServer()).post(URL).send(CLOSING).expect(201);

    const response = await request(httpServer()).post(URL).send(CLOSING).expect(400);

    const body = response.body as { error: { code: string } };
    expect(body.error.code).toBe('DAY_CLOSED');
  });

  it('answers 400 when the day does not exist', async () => {
    const response = await request(httpServer())
      .post('/v1/account-days/104020010/2026-11-17/closings')
      .send(CLOSING)
      .expect(400);

    const body = response.body as { error: { code: string } };
    expect(body.error.code).toBe('DAY_NOT_FOUND');
  });

  it('answers 400 when the balance is in another currency than the account', async () => {
    const response = await request(httpServer())
      .post(URL)
      .send({ ...CLOSING, currency: 'USD' })
      .expect(400);

    const body = response.body as { error: { code: string } };
    expect(body.error.code).toBe('CURRENCY_MISMATCH');
  });

  it.each([
    ['cents that are not whole', { ...CLOSING, bankClosingBalanceInCents: 115_000.5 }],
    ['a balance that is text', { ...CLOSING, bankClosingBalanceInCents: '115000' }],
    ['a currency that is not three capital letters', { ...CLOSING, currency: 'pen' }],
    ['a body without the balance', { currency: 'PEN' }],
    ['a body without the currency', { bankClosingBalanceInCents: 115_000 }],
  ])('answers 422 with %s', async (description, body) => {
    await request(httpServer()).post(URL).send(body).expect(422);

    const day = await repository.find('104020010', '2026-11-16');
    expect(day?.status).toBe('OPEN');
  });

  it('answers 422 when the date in the URL is badly written', async () => {
    await request(httpServer())
      .post('/v1/account-days/104020010/16-11-2026/closings')
      .send(CLOSING)
      .expect(422);
  });
});
