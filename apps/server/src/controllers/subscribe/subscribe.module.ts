import { Module } from '@nestjs/common';
import { SubscribeService, SubscribeServiceModule, UserServiceModule } from '@optionswatch/shared';
import { SubscribeController } from './subscribe.controller';

@Module({
    imports: [
        UserServiceModule,
        SubscribeServiceModule
    ],
    controllers: [SubscribeController],
    providers: [SubscribeService],
    exports: []
})
export class SubscribeControllerModule {}
