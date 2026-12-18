# Domain model

The model of the domain, kept up to date by hand with the code (see AGENTS.md).

- **`Money`** (value object). An amount in whole cents of one currency. It never changes: `plus` and `minus` answer a
  new one, and mixing currencies is `CURRENCY_MISMATCH`. `INVALID_AMOUNT` when the cents are not whole.
- **`Movement`** (entity). A `CREDIT` or a `DEBIT` of an account in a day, with its amount and description.
- **`AccountDay`** (aggregate). A day of a bank account: its opening balance, its movements and its status, `OPEN` or
  `CLOSED`. `calculatedClosing` is the opening plus the credits minus the debits. `addMovement` refuses a movement in
  another currency (`CURRENCY_MISMATCH`) and any movement when the day is closed (`DAY_CLOSED`).
- **Errors.** `AccountDayError` with `CURRENCY_MISMATCH`, `DAY_ALREADY_EXISTS`, `DAY_CLOSED`, `DAY_NOT_FOUND` and `INVALID_AMOUNT`.
