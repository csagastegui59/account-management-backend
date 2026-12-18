import { AccountDayError } from '@domain/errors/index.js';
import { type ArgumentsHost, Catch, type ExceptionFilter } from '@nestjs/common';
import type { Response } from 'express';

/** Answers an error of the business with 400 and the same body always: `{ error: { code, message, details } }`. */
@Catch(AccountDayError)
export class AccountDayErrorFilter implements ExceptionFilter {
  catch(error: AccountDayError, host: ArgumentsHost): void {
    host
      .switchToHttp()
      .getResponse<Response>()
      .status(400)
      .json({
        error: { code: error.code, message: error.message, details: error.details },
      });
  }
}
