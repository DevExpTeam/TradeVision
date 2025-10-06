import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { UserService } from '@optionswatch/shared';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import admin from 'firebase-admin';

interface User {
    uid: string;
    email: string;
    passwordHash?: Buffer;
}

async function bootstrap() {
    try {
        const app = await NestFactory.createApplicationContext(AppModule);
        const firebaseApp = initializeApp({
            // projectId: 'test-b7bc1',
            credential: admin.credential.cert('firebaseCreds.json')
        });
        const auth = getAuth(firebaseApp);
        const usersService = app.get<UserService>(UserService);
        const users = await usersService.getAllUsersWithoutPagination();
        for (let i = 0; i < users.length; i += 5) {
            const chunk = users.slice(i, i + 5);
            const transformedChunk = chunk.map((item) => {
                const transformedItem: User = {
                    uid: item.id,
                    email: item.email
                };
                transformedItem.passwordHash = Buffer.from('', 'base64');
                if (item.password) {
                    const base64hash = Buffer.from(item.password, 'hex').toString('base64');
                    transformedItem.passwordHash = Buffer.from(base64hash, 'base64');
                }
                return transformedItem;
            });
            await auth.importUsers(transformedChunk, {
                hash: {
                    algorithm: 'SHA256',
                    rounds: 1
                }
            });
            process.exit(0);
        }
    } catch (e: any) {
        console.log(e.message);
        process.exit(1);
    }
}

bootstrap();
