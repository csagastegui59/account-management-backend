import { MOVEMENT_KINDS, type MovementKind } from '@domain/entities/index.js';
import { IsIn, IsInt, IsNotEmpty, IsString, Matches, MaxLength, Min } from 'class-validator';

export class AddMovementRequestDto {
  @IsIn(MOVEMENT_KINDS)
  kind!: MovementKind;

  /** Whole cents, always positive: the kind says whether it comes in or goes out. */
  @IsInt()
  @Min(1)
  amountInCents!: number;

  @Matches(/^[A-Z]{3}$/)
  currency!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  description!: string;
}
