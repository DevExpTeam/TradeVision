import { Injectable } from '@nestjs/common';
import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';
import chunk from 'lodash/chunk';

@Injectable()
export class FirestoreService {
    public db: Firestore;
    private readonly MAX_BATCH_SIZE = 400;

    constructor() {
        if (process.env.NODE_ENV === 'test') return;
        const firebaseCredentials = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}');
        if (!getApps().length) {
            const app = initializeApp({
                credential: cert(firebaseCredentials)
            });
            this.db = getFirestore(app);
        } else {
            this.db = getFirestore();
        }
    }

    async readOne<T>(collection: string, id: string): Promise<T | undefined> {
        const doc = await this.db.collection(collection).doc(id).get();
        return doc.data() as T | undefined;
    }

    async writeBulkToCollection<T extends { [key: string]: any }>(
        collection: string,
        records: T[],
        idField: keyof T
    ): Promise<void> {
        const start = new Date();
        const chunks = chunk(records, this.MAX_BATCH_SIZE);
        const batchPromises = [];
        for (const chunkRecords of chunks) {
            const batch = this.db.batch();
            chunkRecords.forEach((record) => {
                const docRef = this.db.collection(collection).doc(record[idField]);
                batch.set(docRef, { ...record }, { merge: true });
            });
            batchPromises.push(batch.commit());
        }
        await Promise.all(batchPromises);
        const end = new Date();
        const timeTaken = end.getTime() - start.getTime();
        console.log(`Time taken for bulk write ${(timeTaken / 1000).toFixed(1)}s`);
    }
}
