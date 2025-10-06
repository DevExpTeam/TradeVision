import { Body, Controller, Post } from '@nestjs/common';
import { SubscribeService } from '@optionswatch/shared';
import { CreateSubscribeDto } from '@optionswatch/shared';

@Controller('subscribe')
export class SubscribeController {
    constructor(private readonly subscribeService: SubscribeService) {}

    @Post()
    createSubsribe(@Body() body: CreateSubscribeDto) {
        return this.subscribeService.createSubscribe(body);
    }
}
