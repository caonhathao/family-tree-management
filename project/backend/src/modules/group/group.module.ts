import { Module } from '@nestjs/common';
import { GroupFamilyController } from './group.controller';
import { GroupFamilyService } from './group.service';

@Module({
  controllers: [GroupFamilyController],
  providers: [GroupFamilyService],
})
export class GroupFamilyModule {}
