import { Body, Controller, Post } from '@nestjs/common';
import {FacebookPixelService} from "@optionswatch/shared";
import {CreateFaceBookEventDTO} from "@optionswatch/shared";

@Controller({ path: 'facebook' })
export class FaceBookController {
    constructor(private readonly facebookPixelService: FacebookPixelService) {}

    @Post('/trackEvent')
    async trackEvent(@Body() body: CreateFaceBookEventDTO) {
        return await this.facebookPixelService.trackEvent(body.eventName, body.user, body.fbclid, body.fbp, body.ip, body.eventId);
    }
}
