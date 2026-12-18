import { toAccountDayHeadline, type AccountDayErrorCode } from './accountDayErrorCodes.js';

/**
 * The error of the business that the user can fix, which the domain throws when a rule does not allow a change.
 * `message` is the headline of its code, in Spanish, and `details` tells what to fix.
 */
export class AccountDayError extends Error {
  constructor(
    readonly code: AccountDayErrorCode,
    readonly details: readonly string[] = [],
  ) {
    super(toAccountDayHeadline(code));
    this.name = 'AccountDayError';
  }
}
