import { Module } from '@nestjs/common';
import { FamilyController } from './tree.controller';
import { FamilyService } from './tree.service';

@Module({
  controllers: [FamilyController],
  providers: [FamilyService],
})
export class FamilyModule {}
