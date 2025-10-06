import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TutorialsService } from './tutorials.service';
import { TutorialsEntity, UserEntity } from '@optionswatch/entities';

@Module({
    imports: [TypeOrmModule.forFeature([TutorialsEntity, UserEntity])],
    controllers: [],
    providers: [TutorialsService],
    exports: [TypeOrmModule, TutorialsService]
})
export class TutorialsServiceModule {}
