import { Module } from '@nestjs/common';
import { DxFeedService } from './dxfeed.service';

@Module({
    imports: [],
    controllers: [],
    providers: [DxFeedService],
    exports: [DxFeedService]
})
export class DxFeedServiceModule {}
