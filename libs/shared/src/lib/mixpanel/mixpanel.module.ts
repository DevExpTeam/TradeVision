import { Module } from '@nestjs/common';
import { MixpanelService } from '../mixpanel';

@Module({
    imports: [],
    controllers: [],
    providers: [MixpanelService],
    exports: [MixpanelService]
})
export class MixpanelServiceModule {}
