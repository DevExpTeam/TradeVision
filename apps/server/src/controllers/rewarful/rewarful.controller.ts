import {Body, Controller, Post, Req} from '@nestjs/common';
import { CreateRewardfulUserDTO } from "@optionswatch/shared";
import { RewardfulService } from "@optionswatch/shared";
import {Auth} from "../auth/auth.decorator";
import {RequestModel, Role} from "@optionswatch/common";

@Controller({ path: 'rewardful' })
export class RewarfulController {
    constructor(private readonly rewardulService: RewardfulService) {}

    @Post('/addUser')
    async createCheckoutSession(@Body() body: CreateRewardfulUserDTO) {
        const { first_name, last_name, email } = body.object;
        const result = await this.rewardulService.addRewardulUserToList(first_name, last_name, email);

        return { success: result === 202 };
    }

    @Auth(Role.User)
    @Post('/createGetAffiliate')
    async createAffiliate(@Req() request: RequestModel) {
        const userId = request.userId;
        return await this.rewardulService.createGetAffiliate(userId);
    }
}
