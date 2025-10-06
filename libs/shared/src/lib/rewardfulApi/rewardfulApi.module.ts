import { Module } from '@nestjs/common';
import { RewardfulApiService } from './rewardfulApi.service';

@Module({
    providers: [RewardfulApiService],
    exports: [RewardfulApiService]
})
export class RewardfulApiServiceModule {}
