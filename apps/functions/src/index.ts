import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import axios from 'axios';

admin.initializeApp();

export const createUser = functions.auth.user().onCreate(async (user) => {
    try {
        const { email, uid, displayName } = user;
        const apiUrl = `${process.env.SERVER_URL}/v1/user/create_user_without_password`; // The URL of the API
        await axios.post(apiUrl, {
            email: email,
            uid: uid,
            name: displayName
        }, {
            headers: {
                'Authorization': `Bearer ${process.env.SECRET_INTEGRATION_KEY}`,
                'Content-Type': 'application/json'
            }
        });
    } catch (error) {
        throw new functions.https.HttpsError("internal", 'onCreate User operation failed' + error, error);
    }
});
