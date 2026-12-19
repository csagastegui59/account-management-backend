import { CloseAccountDay } from '@application/usecases/index.js';
import { Body, Controller, Param, Post, Version } from '@nestjs/common';
import { AccountDayParamsDto, CloseAccountDayRequestDto } from './dto/index.js';

/** Creates the closing of the day of an account; it answers 201. Example endpoint: POST /v1/account-days/104020010/2026-11-16/closings */
@Controller('account-days')
export class CloseAccountDayController {
  constructor(private readonly _closeAccountDay: CloseAccountDay) {}

  @Version('1')
  @Post(':accountNumber/:date/closings')
  async close(
    @Param() params: AccountDayParamsDto,
    @Body() body: CloseAccountDayRequestDto,
  ): Promise<void> {
    await this._closeAccountDay.execute({
      accountNumber: params.accountNumber,
      date: params.date,
      bankClosingBalanceInCents: body.bankClosingBalanceInCents,
      currency: body.currency,
    });
  }
}
