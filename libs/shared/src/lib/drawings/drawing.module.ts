import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DrawingsEntity, ScreenerEntity, UserEntity } from '@optionswatch/entities';
import { DrawingService } from './drawing.service';

@Module({
    imports: [TypeOrmModule.forFeature([DrawingsEntity, UserEntity, ScreenerEntity])],
    controllers: [],
    providers: [DrawingService],
    exports: [TypeOrmModule, DrawingService]
})
export class DrawingServiceModule {}
