import type { Money } from '@domain/value-objects/index.js';

/** A credit puts money into the account and a debit takes it out. */
export const MOVEMENT_KINDS = ['CREDIT', 'DEBIT'] as const;

export type MovementKind = (typeof MOVEMENT_KINDS)[number];

/** A movement of an account in a day, as the bank reported it. */
export class Movement {
  constructor(
    readonly kind: MovementKind,
    readonly amount: Money,
    readonly description: string,
  ) {}
}
