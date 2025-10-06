import { Module } from '@nestjs/common';
import { RewarfulController } from './rewarful.controller';
import {RewardfulServiceModule, UserServiceModule} from "@optionswatch/shared";

@Module({
    imports: [
        UserServiceModule,
        RewardfulServiceModule,
    ],
    controllers: [RewarfulController],
    providers: [],
})
export class RewardfulControllerModule {}
