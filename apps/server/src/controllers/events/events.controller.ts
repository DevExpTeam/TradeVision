import { Controller, Get, Query } from '@nestjs/common';
import { EventsService, PaginatedQuery } from '@optionswatch/shared';
import { Auth } from '../auth/auth.decorator';
import { Role } from '@optionswatch/common';

@Controller('events')
export class EventsController {
    constructor(private readonly eventsService: EventsService) {}

    @Auth(Role.User)
    @Get('/get_important_upcoming_events')
    getImportantUpcomingEvents() {
        return this.eventsService.getImportantUpcomingsEvents();
    }

    @Auth(Role.User)
    @Get('/get_all_upcoming_events')
    getAllUpcomingEvents(@Query() query: PaginatedQuery) {
        return this.eventsService.getAllUpcomingsEvents(query);
    }
}
