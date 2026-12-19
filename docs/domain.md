# Domain model

The model of the domain, kept up to date by hand with the code (see AGENTS.md).

- **`Money`** (value object). An amount in whole cents of one currency. It never changes: `plus` and `minus` answer a
  new one, and mixing currencies is `CURRENCY_MISMATCH`. `INVALID_AMOUNT` when the cents are not whole.
- **`Movement`** (entity). A `CREDIT` or a `DEBIT` of an account in a day, with its amount and description.
- **`AccountDay`** (aggregate). A day of a bank account: its opening balance, its movements and its status, `OPEN` or
  `CLOSED`. `calculatedClosing` is the opening plus the credits minus the debits. `addMovement` refuses a movement in
  another currency (`CURRENCY_MISMATCH`) and any movement when the day is closed (`DAY_CLOSED`).
  `close` takes the closing balance the bank reports, a `Money`, and moves the day from `OPEN` to `CLOSED` only when it
  equals `calculatedClosing`. When it does not, the day stays `OPEN` and as it was (so the closing can be tried again) and
  the error, `CLOSING_BALANCE_MISMATCH`, says the difference in its details: in cents, "faltan" when the bank reports
  less than the calculated and "sobran" when it reports more. A balance in another currency is `CURRENCY_MISMATCH`, and a
  day that is already closed refuses to be closed again (`DAY_CLOSED`), whatever the bank reports.
- **Errors.** `AccountDayError` with `CLOSING_BALANCE_MISMATCH`, `CURRENCY_MISMATCH`, `DAY_ALREADY_EXISTS`, `DAY_CLOSED`,
  `DAY_NOT_FOUND` and `INVALID_AMOUNT`.
