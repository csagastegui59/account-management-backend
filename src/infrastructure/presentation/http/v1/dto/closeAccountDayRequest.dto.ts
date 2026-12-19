import { IsInt, Matches } from 'class-validator';

export class CloseAccountDayRequestDto {
  /** The closing balance the bank reports, in whole cents of the currency; it can be negative when the account ends overdrawn. */
  @IsInt()
  bankClosingBalanceInCents!: number;

  @Matches(/^[A-Z]{3}$/)
  currency!: string;
}
