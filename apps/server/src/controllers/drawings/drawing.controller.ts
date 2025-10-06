import { Body, Get, Post, Req, Controller } from '@nestjs/common';
import { RequestModel } from '@optionswatch/common';
import { Auth } from '../../controllers/auth/auth.decorator';
import { Role } from '@optionswatch/common';
import { QueryRequired } from '../../decorators/queryRequired.decorator';
import { DrawingService } from '@optionswatch/shared';
import { DrawingListDto } from './drawing.dto';

@Controller('drawings')
export class DrawingsController {
    constructor(private readonly drawingService: DrawingService) {}

    @Auth(Role.User)
    @Get('/get')
    getDrawings(@Req() request: RequestModel, @QueryRequired('ticker_symbol') tickerSymbol: string) {
        const userId = request.userId;
        const drawings = this.drawingService.getDrawings(userId, tickerSymbol);
        if (drawings) {
            return drawings;
        }
        return [];
    }

    // @Auth(Role.User)
    // @Post('/create')
    // createDrawingList(
    //     @Req() request: RequestModel,
    //     @QueryRequired('ticker_symbol') tickerSymbol: string,
    //     @QueryRequired('drawing_json') drawingJSON: DrawingJSON[]
    // ) {
    //     const userId = request.userId;
    //     return this.drawingService.createDrawingList(userId, tickerSymbol, drawingJSON);
    // }

    @Auth(Role.User)
    @Post('/update')
    updateDrawingList(@Req() request: RequestModel, @Body() body: DrawingListDto) {
        const userId = request.userId;
        return this.drawingService.updateDrawingList(userId, body.ticker, body.list);
    }

    @Auth(Role.User)
    @Post('/delete')
    deleteDrawingList(@Req() request: RequestModel, @QueryRequired('ticker_symbol') tickerSymbol: string) {
        const userId = request.userId;
        return this.drawingService.deleteDrawingList(userId, tickerSymbol);
    }
}
