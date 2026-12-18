import { IsInt, Matches } from 'class-validator';

export class OpenAccountDayRequestDto {
  @Matches(/^\d{6,20}$/)
  accountNumber!: string;

  /** The day, `YYYY-MM-DD`. */
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  date!: string;

  /** Whole cents of the currency; it can be negative when the account starts overdrawn. */
  @IsInt()
  openingBalanceInCents!: number;

  @Matches(/^[A-Z]{3}$/)
  currency!: string;
}
