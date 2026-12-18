import { Matches } from 'class-validator';

/** Which day of which account the URL talks about. */
export class AccountDayParamsDto {
  @Matches(/^\d{6,20}$/)
  accountNumber!: string;

  /** The day, `YYYY-MM-DD`. */
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  date!: string;
}
