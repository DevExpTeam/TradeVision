export const firebaseErrors = {
    'auth/invalid-credential': 'Invalid credential',
    'auth/user-not-found': 'No user found with this email.',
    'auth/wrong-password': 'Incorrect password, try again.',
    'auth/user-disabled': 'This user has been disabled.',
    'auth/too-many-requests': 'Too many attempts. Try again later.',
    'auth/network-request-failed': 'Network error. Check your connection and try again.',
    'auth/email-already-in-use': 'This email is already in use.',
    'auth/invalid-email': 'The email address is not valid.',
    'auth/operation-not-allowed':
        'Operation not allowed. Please enable email/password accounts in the Firebase Console.',
    'auth/weak-password': 'The password is too weak. Please use a stronger password.',
    'auth/account-exists-with-different-credential':
        'An account already exists with the same email address but different sign-in credentials. Sign in using a provider associated with this email address.',
    'auth/cancelled-popup-request': 'Only one pop-up request is allowed at a time.',
    'auth/popup-blocked': 'The pop-up was blocked by the browser. Please allow pop-up windows and try again.',
    'auth/popup-closed-by-user': 'The pop-up was closed by the user before finalizing the sign in.',
    'auth/unauthorized-domain':
        'The application domain is not authorized for OAuth operations for your Firebase project. Check the domain in the Firebase console.',
    default: 'Something was wrong. Please try again.'
};

export const firebaseCustomErrors = {
    linking: 'Use one of the options below to access your account',
    default: 'Something was wrong. Please try again.'
};

export enum AuthMethods {
    signUpWithCreds = 'signUpWithCreds',
    signUpWithProvider = 'signUpWithProvider',
    signInWithProvider = 'signInWithProvider'
}
