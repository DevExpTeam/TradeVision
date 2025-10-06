import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SubscribeEntity } from '@optionswatch/entities';
import { SubscribeService } from './subscribe.service';

@Module({
    imports: [TypeOrmModule.forFeature([SubscribeEntity])],
    controllers: [],
    providers: [SubscribeService],
    exports: [TypeOrmModule, SubscribeService]
})
export class SubscribeServiceModule {}
