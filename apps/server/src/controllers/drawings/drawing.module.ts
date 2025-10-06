import { Module } from '@nestjs/common';
import { DrawingsController } from './drawing.controller';
import { DrawingService, DrawingServiceModule, UserServiceModule } from '@optionswatch/shared';

@Module({
    imports: [
        UserServiceModule,
        DrawingServiceModule
    ],
    controllers: [DrawingsController],
    providers: [DrawingService],
    exports: []
})
export class DrawingControllerModule {}
