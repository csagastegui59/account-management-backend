import { AddMovement } from '@application/usecases/index.js';
import { Body, Controller, Param, Post, Version } from '@nestjs/common';
import { AccountDayParamsDto, AddMovementRequestDto } from './dto/index.js';

/** Creates a movement of the day of an account; it answers 201. Example endpoint: POST /v1/account-days/104020010/2026-11-16/movements */
@Controller('account-days')
export class AddMovementController {
  constructor(private readonly _addMovement: AddMovement) {}

  @Version('1')
  @Post(':accountNumber/:date/movements')
  async add(
    @Param() params: AccountDayParamsDto,
    @Body() body: AddMovementRequestDto,
  ): Promise<void> {
    await this._addMovement.execute({
      accountNumber: params.accountNumber,
      date: params.date,
      kind: body.kind,
      amountInCents: body.amountInCents,
      currency: body.currency,
      description: body.description,
    });
  }
}
