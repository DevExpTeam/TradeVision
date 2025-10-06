import { Module } from '@nestjs/common';
import { MailService, MailServiceModule, UserServiceModule } from '@optionswatch/shared';
import { MailController } from './mail.controller';

@Module({
    imports: [
        UserServiceModule,
        MailServiceModule
    ],
    controllers: [MailController],
    providers: [MailService],
    exports: []
})
export class MailControllerModule {}
