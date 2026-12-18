import { type INestApplication, ValidationPipe, VersioningType } from '@nestjs/common';
import { AccountDayErrorFilter } from './accountDayError.filter.js';

/** What the API and its tests share: the version in the URL, the validation of what comes in and the errors. */
export function configureApp(app: INestApplication): void {
  app.enableVersioning({ type: VersioningType.URI });
  app.useGlobalPipes(
    new ValidationPipe({ transform: true, whitelist: true, errorHttpStatusCode: 422 }),
  );
  app.useGlobalFilters(new AccountDayErrorFilter());
}
