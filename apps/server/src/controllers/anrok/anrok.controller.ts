import { Body, Controller, Post } from '@nestjs/common';
import {AnrokService, CreateTaxDTO} from "@optionswatch/shared";

@Controller({ path: 'anrok' })
export class AnrokController {
    constructor(private readonly anrokService: AnrokService) {}

    @Post('/calculateTax')
    async calculateTaxRate(@Body() body: CreateTaxDTO) {
        const { postal_code, country, stripe_product_id, stripe_amount } = body;
        const result = await this.anrokService.calculateTax(country, postal_code, stripe_product_id, stripe_amount);

        return { success: !!result, data: result };
    }
}
