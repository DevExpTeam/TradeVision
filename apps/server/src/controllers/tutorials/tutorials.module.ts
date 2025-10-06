import { Module } from '@nestjs/common';
import { TutorialsService, TutorialsServiceModule, UserServiceModule } from '@optionswatch/shared';
import { TutorialsController } from './tutorials.controller';

@Module({
    imports: [TutorialsServiceModule, UserServiceModule],
    controllers: [TutorialsController],
    providers: [TutorialsService],
    exports: []
})
export class TutorialsControllerModule {}
