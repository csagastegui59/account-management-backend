import { GetAccountDay } from '@application/usecases/index.js';
import { Controller, Get, Param, Version } from '@nestjs/common';
import { AccountDayDto, AccountDayParamsDto } from './dto/index.js';

/** The day of an account. Example endpoint: GET /v1/account-days/104020010/2026-11-16 */
@Controller('account-days')
export class GetAccountDayController {
  constructor(private readonly _getAccountDay: GetAccountDay) {}

  @Version('1')
  @Get(':accountNumber/:date')
  async get(@Param() params: AccountDayParamsDto): Promise<AccountDayDto> {
    return new AccountDayDto(
      await this._getAccountDay.execute({
        accountNumber: params.accountNumber,
        date: params.date,
      }),
    );
  }
}
