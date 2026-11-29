import { Module } from '@nestjs/common';
import { ActivityController } from './activity.controller';
import { ActivityService } from './activity.service';
import { ActivityGetService } from './services/activity-get.service';

//Register controllers and services with the NestJS system.
@Module({
  controllers: [ActivityController],
  providers: [ActivityService, ActivityGetService],
  exports: [ActivityService],
})
export class AlbumModule {}
