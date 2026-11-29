import { Injectable } from '@nestjs/common';
import { ActivityGetService } from './services/activity-get.service';
import { IActivityList } from './types/activity.types';

@Injectable()
export class ActivityService {
  constructor(private activityGetServie: ActivityGetService) {}

  async getAll(...args: [string, number, number]): Promise<IActivityList> {
    return this.activityGetServie.getAll(...args);
  }
}
