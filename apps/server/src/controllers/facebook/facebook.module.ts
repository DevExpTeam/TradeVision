import { Module } from '@nestjs/common';
import { FaceBookController} from './facebook.controller';
import { FacebookPixelServiceModule} from "@optionswatch/shared";

@Module({
    imports: [
        FacebookPixelServiceModule,
    ],
    controllers: [FaceBookController],
    providers: [],
})
export class FacebookControllerModule {}
