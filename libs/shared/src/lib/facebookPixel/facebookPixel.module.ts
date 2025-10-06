import { Module } from '@nestjs/common';
import { FacebookPixelService } from './facebookPixel.service';

@Module({
    imports: [],
    providers: [FacebookPixelService],
    exports: [FacebookPixelService]
})
export class FacebookPixelServiceModule {}
