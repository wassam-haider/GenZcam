import {
    doc,
    getDoc,
    setDoc,
    updateDoc,
    collection,
    query,
    where,
    getDocs,
    Timestamp,
} from 'firebase/firestore';
import { db } from '../../firebase.config'; // Removed storage
import { supabase } from '../supabase'; // Import Supabase
import { UserProfile } from '../types';
// @ts-ignore
import * as FileSystem from 'expo-file-system/legacy';
import { decode } from 'base64-arraybuffer';

// Get user profile by UID
export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
    try {
        const userDoc = await getDoc(doc(db, 'users', uid));

        if (userDoc.exists()) {
            return userDoc.data() as UserProfile;
        }

        return null;
    } catch (error) {
        console.error('Error getting user profile:', error);
        throw error;
    }
};

// Get user profile by email
export const getUserByEmail = async (email: string): Promise<UserProfile | null> => {
    try {
        const usersRef = collection(db, 'users');
        const q = query(usersRef, where('email', '==', email.toLowerCase()));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
            return querySnapshot.docs[0].data() as UserProfile;
        }

        return null;
    } catch (error) {
        console.error('Error getting user by email:', error);
        throw error;
    }
};

// Search users by email (for friend search)
export const searchUsersByEmail = async (searchTerm: string): Promise<UserProfile[]> => {
    try {
        const usersRef = collection(db, 'users');
        const q = query(
            usersRef,
            where('email', '>=', searchTerm.toLowerCase()),
            where('email', '<=', searchTerm.toLowerCase() + '\uf8ff')
        );
        const querySnapshot = await getDocs(q);

        return querySnapshot.docs.map(doc => doc.data() as UserProfile);
    } catch (error) {
        console.error('Error searching users:', error);
        throw error;
    }
};

// Update user profile
export const updateUserProfile = async (
    uid: string,
    updates: Partial<UserProfile>
): Promise<void> => {
    try {
        const userRef = doc(db, 'users', uid);
        await updateDoc(userRef, {
            ...updates,
            lastActive: Timestamp.now(),
        });
    } catch (error) {
        console.error('Error updating user profile:', error);
        throw error;
    }
};

// Upload user avatar
// Upload user avatar
export const uploadAvatar = async (uid: string, uri: string): Promise<string> => {
    try {
        console.log(`[Avatar] Uploading for ${uid}`);

        // Convert URI to blob
        // const response = await fetch(uri);
        // const blob = await response.blob();

        const filename = `${uid}_${Date.now()}.jpg`;

        const base64 = await FileSystem.readAsStringAsync(uri, {
            encoding: 'base64',
        });
        const arrayBuffer = decode(base64);

        // Upload to Supabase
        const { data, error } = await supabase.storage
            .from('avatars')
            .upload(filename, arrayBuffer, {
                contentType: 'image/jpeg',
                upsert: true
            });

        if (error) throw error;

        // Get public URL
        const { data: { publicUrl } } = supabase.storage
            .from('avatars')
            .getPublicUrl(filename);

        console.log(`[Avatar] Uploaded to ${publicUrl}`);

        // Update user profile in Firestore
        await updateUserProfile(uid, { avatarUrl: publicUrl });

        return publicUrl;
    } catch (error) {
        console.error('Error uploading avatar:', error);
        throw error;
    }
};

// Delete user avatar
// Delete user avatar
export const deleteAvatar = async (uid: string): Promise<void> => {
    try {
        // We might not know the exact filename if it has a timestamp.
        // Ideally we would parse it from the current profile url.
        // For now, if we can't delete the old file, just updating the profile is enough.

        // Remove avatar URL from user profile
        await updateUserProfile(uid, { avatarUrl: '' }); // Or undefined/null
    } catch (error) {
        console.error('Error deleting avatar:', error);
        throw error;
    }
};

// Update last active timestamp
export const updateLastActive = async (uid: string): Promise<void> => {
    try {
        const userRef = doc(db, 'users', uid);
        await setDoc(userRef, {
            lastActive: Timestamp.now(),
        }, { merge: true });
    } catch (error) {
        console.error('Error updating last active:', error);
        // Don't throw error for this non-critical operation
    }
};

// Get multiple user profiles
export const getUserProfiles = async (uids: string[]): Promise<UserProfile[]> => {
    try {
        const profiles = await Promise.all(
            uids.map(uid => getUserProfile(uid))
        );

        return profiles.filter(profile => profile !== null) as UserProfile[];
    } catch (error) {
        console.error('Error getting user profiles:', error);
        throw error;
    }
};
