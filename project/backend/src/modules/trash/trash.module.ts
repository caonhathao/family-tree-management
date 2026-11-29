import { Module } from '@nestjs/common';
import { TrashController } from './trash.controller';
import { TrashService } from './trash.service';
import { TrashGetService } from './services/trash-get.service';

@Module({
  controllers: [TrashController],
  providers: [TrashService, TrashGetService],
  exports: [TrashService],
})
export class TrashModule {}
