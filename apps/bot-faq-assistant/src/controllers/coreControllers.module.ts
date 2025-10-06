import { Global, Module } from '@nestjs/common';
import { ConversationController } from './conversation.controller';
import { FormSubmitController } from './formSubmit.controller';

@Global()
@Module({
    providers: [],
    controllers: [ConversationController, FormSubmitController]
})
export class CoreControllersModule {}
