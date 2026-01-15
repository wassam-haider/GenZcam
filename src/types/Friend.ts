import { Timestamp } from 'firebase/firestore';

export type FriendRequestStatus = 'pending' | 'accepted' | 'rejected';

export interface FriendRequest {
    id: string;
    senderId: string;
    receiverId: string;
    status: FriendRequestStatus;
    createdAt: Timestamp;
}

export interface FriendRequestWithUser extends FriendRequest {
    userName: string;
    userEmail: string;
    userAvatar?: string;
}

export interface Friend {
    uid: string;
    displayName: string;
    email: string;
    avatarUrl?: string;
    isOnline: boolean;
    lastActive: Timestamp;
}
