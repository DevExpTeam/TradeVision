import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UpdatesService } from './updates.service';
import { UpdatesEntity } from '@optionswatch/entities';

@Module({
    imports: [TypeOrmModule.forFeature([UpdatesEntity])],
    controllers: [],
    providers: [UpdatesService],
    exports: [TypeOrmModule, UpdatesService]
})
export class UpdatesServiceModule {}
