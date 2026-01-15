import { Timestamp } from 'firebase/firestore';

export interface UserProfile {
    uid: string;
    email: string;
    displayName: string;
    avatarUrl?: string;
    friends: string[]; // Array of friend UIDs
    createdAt: Timestamp;
    lastActive: Timestamp;
}

export interface UserPresence {
    uid: string;
    isOnline: boolean;
    lastSeen: Timestamp;
}

export type UserStatus = 'online' | 'offline';
