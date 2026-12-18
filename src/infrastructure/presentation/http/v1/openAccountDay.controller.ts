import { OpenAccountDay } from '@application/usecases/index.js';
import { Body, Controller, Post, Version } from '@nestjs/common';
import { OpenAccountDayRequestDto } from './dto/index.js';

/** Creates the day of an account; it answers 201. Example endpoint: POST /v1/account-days */
@Controller('account-days')
export class OpenAccountDayController {
  constructor(private readonly _openAccountDay: OpenAccountDay) {}

  @Version('1')
  @Post()
  async open(@Body() body: OpenAccountDayRequestDto): Promise<void> {
    await this._openAccountDay.execute({
      accountNumber: body.accountNumber,
      date: body.date,
      openingBalanceInCents: body.openingBalanceInCents,
      currency: body.currency,
    });
  }
}
