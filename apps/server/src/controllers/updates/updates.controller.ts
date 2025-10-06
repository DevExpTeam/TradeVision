import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { CreateUpdateDto, RateResourceDto, UpdateUpdateDto, UpdatesService } from '@optionswatch/shared';
import { Auth } from '../auth/auth.decorator';
import { RequestModel, Role } from '@optionswatch/common';
import { SecretGuard } from '../auth/secret.guard';
import { SecretUserGuard } from '../auth/secretUser.guard';

@Controller('updates')
export class UpdatesController {
    constructor(private readonly updatesService: UpdatesService) {}

    @UseGuards(SecretUserGuard)
    @Get()
    getUpdates(@Query() query: { include_all?: boolean }) {
        return this.updatesService.getUpdates(query);
    }

    @Auth(Role.User)
    @Post('/rate/:id')
    rateResource(@Param('id') id: string, @Body() body: RateResourceDto) {
        return this.updatesService.rateResource(id, body.is_it_helpful);
    }

    @UseGuards(SecretGuard)
    @Post('/create')
    addUpdate(@Req() request: RequestModel, @Body() body: CreateUpdateDto) {
        return this.updatesService.addUpdate(body);
    }

    @UseGuards(SecretGuard)
    @Delete('/delete/:id')
    deleteUpdate(@Param('id') id: string) {
        return this.updatesService.deleteUpdate(id);
    }

    @UseGuards(SecretGuard)
    @Patch('/update/:id')
    updateUpdateItem(@Param('id') id: string, @Body() body: UpdateUpdateDto) {
        return this.updatesService.updateUpdateItem(id, body);
    }
}
