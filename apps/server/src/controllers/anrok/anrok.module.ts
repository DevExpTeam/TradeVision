import { Module } from '@nestjs/common';
import { AnrokController } from './anrok.controller';
import {AnrokServiceModule} from "@optionswatch/shared";

@Module({
    imports: [
        AnrokServiceModule,
    ],
    controllers: [AnrokController],
    providers: [],
})
export class AnrokControllerModule {}
