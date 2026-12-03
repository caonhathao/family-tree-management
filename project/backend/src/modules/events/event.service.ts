import { Injectable } from '@nestjs/common';
import { QueryEventsDto } from './dto/query-events.dto';
import { EventDeleteService } from './services/event-delete.service';
import { EventGetService } from './services/event-get.service';
import { EventPostService } from './services/event-post.service';
import { EventPutService } from './services/event-put.service';
import {
  IEventInstance,
  IEventItem,
  IEvents,
} from './types/event-response.types';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';

@Injectable()
export class EventService {
  constructor(
    private getService: EventGetService,
    private postService: EventPostService,
    private putService: EventPutService,
    private deleteService: EventDeleteService,
  ) {}

  async getAll(...args: [string, QueryEventsDto]): Promise<IEvents> {
    return this.getService.getAll(...args);
  }

  async getById(...args: [string, string]): Promise<IEventItem> {
    return this.getService.getById(...args);
  }

  async getListInstances(...args: [string, string, QueryEventsDto]) {
    return this.getService.getListInstances(...args);
  }

  async create(...args: [string, CreateEventDto]): Promise<IEventItem> {
    return this.postService.create(...args);
  }

  async update(...args: [string, string, UpdateEventDto]): Promise<IEventItem> {
    return this.putService.update(...args);
  }

  async cancelInstance(
    ...args: [string, string, string]
  ): Promise<IEventInstance> {
    return this.putService.cancelInstance(...args);
  }

  async remove(...args: [string, string]): Promise<void> {
    return this.deleteService.remove(...args);
  }
}
