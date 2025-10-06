import { Module } from '@nestjs/common';
import { ScheduleModule as NestScheduleModule } from '@nestjs/schedule';
import { ConversationCronService } from './conversation-cron/conversation-cron.service';
import { SlackService } from './slack/slack.service';
import { FirebaseDbService } from '../services/firebaseDb.service';

@Module({
    imports: [NestScheduleModule.forRoot()],
    providers: [ConversationCronService, SlackService, FirebaseDbService]
})
export class ScheduleModule {}
