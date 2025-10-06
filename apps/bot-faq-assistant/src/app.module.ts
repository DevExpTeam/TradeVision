import { Module } from '@nestjs/common';
import { ScheduleModule } from './schedule/schedule.module';
import { CoreServicesModule } from './services/coreServices.module';
import { CoreControllersModule } from './controllers/coreControllers.module';

@Module({
    imports: [CoreServicesModule, CoreControllersModule, ScheduleModule],
    controllers: [],
    providers: []
})
export class AppModule {}
