import { Module } from '@nestjs/common';
import { EventService } from './event.service';
import { EventController } from './event.controller';
import { RecurrenceService } from './recurrence.service';
import { EventDeleteService } from './services/event-delete.service';
import { EventGetService } from './services/event-get.service';
import { EventPostService } from './services/event-post.service';
import { EventPutService } from './services/event-put.service';
import { EventFunctionService } from './services/function.service';

@Module({
  controllers: [EventController],
  providers: [
    EventService,
    RecurrenceService,
    EventGetService,
    EventPostService,
    EventPutService,
    EventDeleteService,
    EventFunctionService,
  ],
  exports: [RecurrenceService, EventService],
})
export class EventsModule {}
