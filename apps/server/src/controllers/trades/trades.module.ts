import { Module } from '@nestjs/common';
import { TradesServiceModule, UserServiceModule } from '@optionswatch/shared';
import { TradesController } from './trades.controller';
import { TradesService } from '@optionswatch/shared';

@Module({
    imports: [
        UserServiceModule,
        TradesServiceModule
    ],
    controllers: [TradesController],
    providers: [TradesService],
    exports: []
})
export class TradesControllerModule {}
