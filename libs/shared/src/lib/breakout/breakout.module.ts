import { Module } from '@nestjs/common';
import { BreakOutService } from './breakout.service';
import { FirestoreService, FirestoreServiceModule } from '../firestore';

@Module({
    imports: [FirestoreServiceModule],
    providers: [FirestoreService, BreakOutService],
    exports: [BreakOutService]
})
export class BreakOutServiceModule {}
