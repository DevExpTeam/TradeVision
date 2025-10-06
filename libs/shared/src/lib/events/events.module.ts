import { Module } from '@nestjs/common';
import { EventsService } from './events.service';
import { EconomicsEntity } from '@optionswatch/entities';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
    imports: [TypeOrmModule.forFeature([EconomicsEntity])],
    controllers: [],
    providers: [EventsService],
    exports: [TypeOrmModule, EventsService]
})
export class EventsServiceModule {}
