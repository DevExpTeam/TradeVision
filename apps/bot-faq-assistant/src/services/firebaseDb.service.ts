import { Injectable } from '@nestjs/common';
import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import {
    ConversationDetails,
    ConversationUpdate,
    GetConversationDetails,
    MessageData
} from '../interfaces/firebaseDb.interfaces';

@Injectable()
export class FirebaseDbService {
    private db;

    constructor() {
        const firebaseCredentials = JSON.parse(process.env.FIREBASE_CREDENTIALS || '{}');
        if (!getApps().length) {
            const app = initializeApp({
                credential: cert(firebaseCredentials)
            });
            this.db = getFirestore(app);
        } else {
            this.db = getFirestore();
        }
    }

    async saveConversationDetails(conversationDetails: ConversationDetails): Promise<void> {
        const {
            conversationId,
            email,
            is_free_user,
            status,
            last_message_time,
            bot_type,
            is_human_replied,
            last_slack_notification,
            is_closed,
            thread_id,
            is_thread_run
        } = conversationDetails;

        await this.db.collection('conversations').doc(conversationId).set(
            {
                email,
                is_free_user,
                status,
                last_message_time,
                is_human_replied,
                last_slack_notification,
                is_closed,
                thread_id,
                bot_type,
                is_thread_run
            },
            { merge: true }
        );
    }

    async updateConversation(conversationId: string, updates: Partial<ConversationUpdate>): Promise<void> {
        try {
            await this.db.collection('conversations').doc(conversationId).update(updates);
        } catch (error) {
            console.log('err', error);
        }
    }

    async saveMessage(conversationId: string, messageData: MessageData): Promise<void> {
        try {
            const messageRef = this.db.collection('conversations').doc(conversationId).collection('messages');
            await messageRef.doc(messageData.message_id).set({
                ...messageData,
                timestamp: Timestamp.now(),
                is_replied: false
            });
        } catch (err) {
            console.log('err', err);
        }
    }

    async markMessageAsReplied(conversationId: string, message_id: string): Promise<void> {
        const messageRef = this.db
            .collection('conversations')
            .doc(conversationId)
            .collection('messages')
            .doc(message_id);
        await messageRef.update({
            is_replied: true,
            last_date_time: Timestamp.now()
        });
    }

    async isMessageReplied(conversationId: string, message_id: string): Promise<boolean> {
        try {
            const messageRef = this.db
                .collection('conversations')
                .doc(conversationId)
                .collection('messages')
                .doc(message_id);

            const messageDoc = await messageRef.get();

            if (messageDoc.exists) {
                const messageData = messageDoc.data();
                return messageData.is_replied;
            } else {
                console.log('No such message found.');
                return false;
            }
        } catch (error) {
            console.error('Error checking message reply status:', error);
            return false;
        }
    }

    async getMessages(conversationId: string): Promise<MessageData[]> {
        const messages = await this.db
            .collection('conversations')
            .doc(conversationId)
            .collection('messages')
            .orderBy('timestamp')
            .get();
        return messages.docs.map((doc) => doc.data() as MessageData);
    }

    async getConversationDetails(conversationId: string): Promise<GetConversationDetails> {
        const doc = await this.db.collection('conversations').doc(conversationId).get();
        if (!doc.exists) {
            return null;
        }
        return doc.data() as GetConversationDetails;
    }

    async updateConversationPendingHumanResponse(conversationId: string, conversationStatus: string): Promise<void> {
        await this.db.collection('conversations').doc(conversationId).update({
            status: conversationStatus,
            last_message_time: new Date().toISOString()
        });
    }

    async getAllConversations(): Promise<GetConversationDetails[]> {
        const conversationsSnapshot = await this.db.collection('conversations').get();
        return conversationsSnapshot.docs.map((doc) => ({
            id: doc.id,
            ...(doc.data() as GetConversationDetails)
        }));
    }
}
