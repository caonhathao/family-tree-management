import { Module } from '@nestjs/common';
import { EnvConfigModule } from '../env/env-config.module';
import { StorageService } from './storage.service';

@Module({
  imports: [EnvConfigModule],
  providers: [StorageService],
  exports: [StorageService],
})
export class StorageModule {}
