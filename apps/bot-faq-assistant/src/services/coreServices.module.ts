import { Global, Module } from '@nestjs/common';
import { FirebaseDbService } from './firebaseDb.service';
import { IntercomService } from './intercom.service';
import { MessagingService } from './messaging.service';
import { OpenAIService } from './openAi.service';
import { UserService } from './userData.servise';
import { ConversationService } from './conversation.service';
import { FormSubmitService } from './formSubmit.service';
import { SlackCoreService } from './slackCore.service';

@Global()
@Module({
    providers: [
        ConversationService,
        FirebaseDbService,
        IntercomService,
        MessagingService,
        OpenAIService,
        UserService,
        FormSubmitService,
        SlackCoreService
    ],
    exports: [
        ConversationService,
        FirebaseDbService,
        IntercomService,
        MessagingService,
        OpenAIService,
        UserService,
        FormSubmitService,
        SlackCoreService
    ]
})
export class CoreServicesModule {}
