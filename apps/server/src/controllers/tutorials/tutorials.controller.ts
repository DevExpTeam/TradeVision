import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { CreateTutorialDto, TutorialsService, UpdateCategoryOrderDto, UpdateTutorialDto } from '@optionswatch/shared';
import { SecretGuard } from '../auth/secret.guard';
import { Auth } from '../auth/auth.decorator';
import { RequestModel, Role } from '@optionswatch/common';

@Controller('tutorials')
export class TutorialsController {
    constructor(private readonly tutorialsService: TutorialsService) {}

    @Get()
    getTutorials() {
        return this.tutorialsService.getTutorials();
    }

    @UseGuards(SecretGuard)
    @Post('/create')
    addTutorials(@Body() body: CreateTutorialDto) {
        return this.tutorialsService.addTutorial(body);
    }

    @UseGuards(SecretGuard)
    @Delete('/delete/:id')
    deleteTutorials(@Param('id') id: string) {
        return this.tutorialsService.deleteTutorial(id);
    }

    @UseGuards(SecretGuard)
    @Patch('/update/:id')
    updateTutorialsItem(@Param('id') id: string, @Body() body: UpdateTutorialDto) {
        return this.tutorialsService.updateTutorialItem(id, body);
    }

    @Auth(Role.User)
    @Post('/add_to_favorites/:id')
    getPrices(@Req() request: RequestModel, @Param('id') id: string) {
        const userId = request.userId;
        return this.tutorialsService.addFavorite(userId, id);
    }

    @UseGuards(SecretGuard)
    @Post('/categories_order')
    updateCategoriesOrder(@Body() body: UpdateCategoryOrderDto) {
        return this.tutorialsService.updateCategoryOrder(body);
    }
}
