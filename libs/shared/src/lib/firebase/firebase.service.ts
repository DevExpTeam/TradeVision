/* eslint-disable @typescript-eslint/no-var-requires */
import { Injectable } from '@nestjs/common';
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import * as admin from 'firebase-admin';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { FirebaseApp, FirebaseError } from 'firebase/app';
import 'firebase/compat/storage';

@Injectable()
export class FirebaseService {
    private readonly app: admin.app.App;
    private readonly firebase: FirebaseApp;

    constructor() {
        if (!admin.apps.length && process.env.FIREBASE_SERVICE_ACCOUNT) {
            this.app = admin.initializeApp({
                credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))
            });
        } else {
            this.app = admin.apps[0];
        }
        this.firebase = firebase.initializeApp({
            apiKey: process.env.FIREBASE_API_KEY,
            authDomain: process.env.FIREBASE_AUTH_DOMAIN,
            projectId: process.env.FIREBASE_PROJECT_ID,
            storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
            messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
            appId: process.env.FIREBASE_APP_ID
        });
    }

    getApp() {
        return this.app;
    }

    getAuth() {
        return admin.auth(this.app);
    }

    async verifyToken(idToken) {
        try {
            await admin.auth().verifyIdToken(idToken);
            return true;
        } catch (error) {
            return false;
        }
    }

    async getFirebaseIdByUID(uid: string) {
        try {
            return await this.getAuth().getUser(uid);
        } catch (error) {
            const firebaseError = error as admin.FirebaseError;
            if (firebaseError.code === 'auth/user-not-found') {
                return null;
            } else {
                throw new Error(firebaseError.message);
            }
        }
    }

    async createUserWithEmail(email) {
        try {
            const userRecord = await admin.auth().createUser({
                email: email,
                emailVerified: true
            });
            return userRecord;
        } catch (error) {
            console.error('Error creating new user:', error);
            throw error;
        }
    }

    async createUserWithEmailAndPassword({ email, password }: { email: string; password: string }) {
        try {
            const userRecord = await this.getAuth().createUser({
                email,
                password
            });
            return userRecord;
        } catch (error) {
            console.error('Error creating user:', error);
            throw error;
        }
    }

    async updateUser(uid: string, email?: string, password?: string): Promise<void> {
        try {
            if (email) {
                // Updating the user's email
                await this.getAuth().updateUser(uid, {
                    email: email
                });
            }
            if (password) {
                // Updating the user's email
                await this.getAuth().updateUser(uid, {
                    password: password
                });
            }
        } catch (error) {
            console.error('Failed to update user:', error);
            throw error;
        }
    }

    async signInWithEmailAndPassword({ email, password }: { email: string; password: string }) {
        try {
            const auth = getAuth(this.firebase);
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            return userCredential.user;
        } catch (error) {
            console.log(error);
        }
    }

    async deleteUser(uid: string) {
        try {
            await this.getAuth().deleteUser(uid);
        } catch (error) {
            console.error('Error deleting user:', error);
        }
    }

    async checkUserExistsByEmail(email: string): Promise<boolean> {
        try {
            await this.getAuth().getUserByEmail(email);
            return true; // User exists
        } catch (error: unknown) {
            const firebaseError = error as FirebaseError;
            if (firebaseError.code === 'auth/user-not-found') {
                console.log('User not found');
                return false; // User does not exist
            } else {
                console.error('Failed to check user:', firebaseError.message);
                throw new Error(firebaseError.message);
            }
        }
    }

    async validateToken(idToken: string): Promise<any> {
        try {
            const decodedToken = await this.getAuth().verifyIdToken(idToken);
            return decodedToken;
        } catch {
            return false;
        }
    }

    async createCustomToken(uid: string): Promise<string> {
        return this.getAuth().createCustomToken(uid);
    }
}
