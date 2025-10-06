import { Module } from '@nestjs/common';
import { AnrokService } from './anrok.service';

@Module({
    imports: [],
    providers: [AnrokService],
    exports: [AnrokService]
})
export class AnrokServiceModule {}
