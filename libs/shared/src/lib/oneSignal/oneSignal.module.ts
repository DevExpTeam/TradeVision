import { Module } from '@nestjs/common';
import { OneSignalService } from './oneSignal.service';

@Module({
    imports: [],
    providers: [OneSignalService],
    exports: [OneSignalService]
})
export class OneSignalServiceModule {}
