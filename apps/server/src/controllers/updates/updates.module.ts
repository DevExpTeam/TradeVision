import { Module } from '@nestjs/common';
import { UpdatesService, UpdatesServiceModule, UserServiceModule } from '@optionswatch/shared';
import { UpdatesController } from './updates.controller';

@Module({
    imports: [
        UserServiceModule,
        UpdatesServiceModule
    ],
    controllers: [UpdatesController],
    providers: [UpdatesService],
    exports: []
})
export class UpdatesControllerModule {}
