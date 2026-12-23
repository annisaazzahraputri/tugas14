import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'local-only-change-me',
    }),
  ],
  controllers: [AiController],
  providers: [
    AiService,
    JwtAuthGuard,
  ],
  exports: [AiService],
})
export class AiModule {}