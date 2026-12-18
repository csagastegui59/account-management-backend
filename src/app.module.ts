import { AccountDaysModule } from '@infrastructure/modules/accountDays.module.js';
import { Module } from '@nestjs/common';

@Module({ imports: [AccountDaysModule] })
export class AppModule {}
