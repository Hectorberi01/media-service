import { Module } from '@nestjs/common';
import { ClientIdGuard } from './client-id.guard';

@Module({
  providers: [ClientIdGuard],
  exports: [ClientIdGuard],
})
export class AuthModule {}
