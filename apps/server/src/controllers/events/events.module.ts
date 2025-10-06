import { Module } from '@nestjs/common';
import { EventsService, EventsServiceModule, UserServiceModule } from '@optionswatch/shared';
import { EventsController } from './events.controller';

@Module({
    imports: [UserServiceModule, EventsServiceModule],
    controllers: [EventsController],
    providers: [EventsService],
    exports: []
})
export class EventsControllerModule {}
