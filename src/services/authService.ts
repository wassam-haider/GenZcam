import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    sendPasswordResetEmail,
    User,
    updateProfile,
} from 'firebase/auth';
import { doc, setDoc, Timestamp } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth, db } from '../../firebase.config';
import { UserProfile } from '../types';

const AUTH_TOKEN_KEY = '@genzcam_auth_token';

// Register new user
export const registerUser = async (
    email: string,
    password: string,
    displayName: string
): Promise<User> => {
    try {
        // Create user in Firebase Auth
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Update display name
        await updateProfile(user, { displayName });

        // Create user profile in Firestore
        const userProfile: UserProfile = {
            uid: user.uid,
            email: user.email!,
            displayName,
            friends: [],
            createdAt: Timestamp.now(),
            lastActive: Timestamp.now(),
        };

        await setDoc(doc(db, 'users', user.uid), userProfile);

        // Save auth token
        await AsyncStorage.setItem(AUTH_TOKEN_KEY, user.uid);

        return user;
    } catch (error: any) {
        console.error('Error registering user:', error);
        throw new Error(getAuthErrorMessage(error.code));
    }
};

// Login user
export const loginUser = async (email: string, password: string): Promise<User> => {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Save auth token
        await AsyncStorage.setItem(AUTH_TOKEN_KEY, user.uid);

        // Update last active
        await setDoc(
            doc(db, 'users', user.uid),
            { lastActive: Timestamp.now() },
            { merge: true }
        );

        return user;
    } catch (error: any) {
        console.error('Error logging in:', error);
        throw new Error(getAuthErrorMessage(error.code));
    }
};

// Logout user
export const logoutUser = async (): Promise<void> => {
    try {
        await signOut(auth);
        await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
    } catch (error) {
        console.error('Error logging out:', error);
        throw error;
    }
};

// Send password reset email
export const resetPassword = async (email: string): Promise<void> => {
    try {
        await sendPasswordResetEmail(auth, email);
    } catch (error: any) {
        console.error('Error sending password reset email:', error);
        throw new Error(getAuthErrorMessage(error.code));
    }
};

// Check if user is logged in
export const checkAuthToken = async (): Promise<string | null> => {
    try {
        return await AsyncStorage.getItem(AUTH_TOKEN_KEY);
    } catch (error) {
        console.error('Error checking auth token:', error);
        return null;
    }
};

// Get user-friendly error messages
const getAuthErrorMessage = (errorCode: string): string => {
    switch (errorCode) {
        case 'auth/email-already-in-use':
            return 'This email is already registered';
        case 'auth/invalid-email':
            return 'Invalid email address';
        case 'auth/operation-not-allowed':
            return 'Operation not allowed';
        case 'auth/weak-password':
            return 'Password is too weak';
        case 'auth/user-disabled':
            return 'This account has been disabled';
        case 'auth/user-not-found':
            return 'No account found with this email';
        case 'auth/wrong-password':
            return 'Incorrect password';
        case 'auth/invalid-credential':
            return 'Invalid email or password';
        case 'auth/too-many-requests':
            return 'Too many attempts. Please try again later';
        default:
            return 'An error occurred. Please try again';
    }
};
