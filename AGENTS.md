# AGENTS.md

account-management models the day of a bank account with NestJS, Clean Architecture and DDD. These are the rules every change follows.

1. **Dependencies point inward:** infrastructure → application → domain. An inner layer never imports an outer one;
   `pnpm lint` enforces it. In `domain/`, a folder never imports one that comes after it: `errors` → `value-objects` →
   `entities` → `aggregates`.
2. **Every business rule lives in the domain,** even when only one use case uses it. A rule of one object is a method
   or a getter of that object. A use case reads, asks the domain and saves; it decides nothing.
3. **Objects keep their invariants.** An aggregate changes only through its methods, and a value object never changes.
4. **Money is whole cents** of one currency, in a `Money`, everywhere: what comes in the API, what the domain keeps
   and what goes out. Never decimals.
5. **Dates are `YYYY-MM-DD` text.**
6. **What a user reads is in Spanish; code, comments and names are in English.** A business error is an
   `AccountDayError` with a code from its catalog.
7. **A controller only translates HTTP:** it validates what comes in with a DTO, calls one use case and answers. It
   decides nothing. A business error answers 400 with `{ error: { code, message, details } }` (`AccountDayErrorFilter`),
   a badly written request 422, and the URL carries its version (`/v1/...`).
8. **The API is REST:** a URL names a thing (a noun, in the plural, from the business), never an action; the HTTP
   method is the verb. What changes the state of a thing is the creation of something that exists in the business (a
   closing, a confirmation), which answers 201, or a `PATCH` of the thing. See the movements and day endpoints.
9. **`docs/domain.md` is the model of the domain,** kept up to date by hand: whoever changes anything in `domain/`
   updates it in the same change.
10. **Do only what was asked.** A change nobody asked for is a mistake, even when it is an improvement.
11. **Commits** follow Conventional Commits, with lines of 100 characters at most.
12. `pnpm lint`, `pnpm build` and `pnpm test:unit` pass before a change is done. Tests of the domain and of the use
    cases are required.

Commands: `pnpm install`, `pnpm format`, `pnpm lint`, `pnpm build`, `pnpm test:unit`. To try the API by hand:
`pnpm build && pnpm start` (it starts without days: open one with `POST /v1/account-days`).
Tests of a controller start a Nest application with `supertest`: see `addMovement.controller.test.ts`.
