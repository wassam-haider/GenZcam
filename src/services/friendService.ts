import {
    collection,
    doc,
    addDoc,
    getDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    query,
    where,
    or,
    and,
    Timestamp,
    arrayUnion,
    arrayRemove,
    onSnapshot,
    Unsubscribe,
} from 'firebase/firestore';
import { db } from '../../firebase.config';
import { FriendRequest, FriendRequestWithUser, Friend } from '../types';
import { getUserProfile, getUserProfiles } from './userService';

// Send friend request
export const sendFriendRequest = async (
    senderId: string,
    receiverId: string
): Promise<string> => {
    try {
        // Check if request already exists
        const existingRequest = await getFriendRequest(senderId, receiverId);
        if (existingRequest) {
            throw new Error('Friend request already sent');
        }

        // Check if already friends
        const senderProfile = await getUserProfile(senderId);
        if (senderProfile?.friends?.includes(receiverId)) {
            throw new Error('Already friends');
        }

        const friendRequest: Omit<FriendRequest, 'id'> = {
            senderId,
            receiverId,
            status: 'pending',
            createdAt: Timestamp.now(),
        };

        const docRef = await addDoc(collection(db, 'friendRequests'), friendRequest);
        return docRef.id;
    } catch (error) {
        console.error('Error sending friend request:', error);
        throw error;
    }
};

// Get friend request between two users
const getFriendRequest = async (
    userId1: string,
    userId2: string
): Promise<FriendRequest | null> => {
    try {
        const requestsRef = collection(db, 'friendRequests');

        // Query 1: userId1 -> userId2
        const q1 = query(
            requestsRef,
            where('senderId', '==', userId1),
            where('receiverId', '==', userId2),
            where('status', '==', 'pending')
        );

        // Query 2: userId2 -> userId1
        const q2 = query(
            requestsRef,
            where('senderId', '==', userId2),
            where('receiverId', '==', userId1),
            where('status', '==', 'pending')
        );

        const [snapshot1, snapshot2] = await Promise.all([
            getDocs(q1),
            getDocs(q2)
        ]);

        if (!snapshot1.empty) {
            const doc = snapshot1.docs[0];
            return { id: doc.id, ...doc.data() } as FriendRequest;
        }

        if (!snapshot2.empty) {
            const doc = snapshot2.docs[0];
            return { id: doc.id, ...doc.data() } as FriendRequest;
        }

        return null;
    } catch (error) {
        console.error('Error getting friend request:', error);
        return null;
    }
};

// Accept friend request
export const acceptFriendRequest = async (requestId: string): Promise<void> => {
    try {
        const requestDoc = await getDoc(doc(db, 'friendRequests', requestId));

        if (!requestDoc.exists()) {
            throw new Error('Friend request not found');
        }

        const request = requestDoc.data() as FriendRequest;

        // 1. Update request status FIRST to ensure the action is recorded
        await updateDoc(doc(db, 'friendRequests', requestId), {
            status: 'accepted',
        });

        // 2. Update receiver's (current user) friends array
        // We do this separately so if the sender update fails, this still succeeds
        try {
            await updateDoc(doc(db, 'users', request.receiverId), {
                friends: arrayUnion(request.senderId),
            });
        } catch (error) {
            console.error('Error updating receiver friend list:', error);
            // Don't throw here, critical part (status) is done.
        }

        // 3. Try to update sender's friends array
        // This fails if security rules don't allow writing to other users
        try {
            await updateDoc(doc(db, 'users', request.senderId), {
                friends: arrayUnion(request.receiverId),
            });
        } catch (error) {
            console.warn('Could not update sender friend list (likely permission issue). Sender must sync later.', error);
            // Do NOT throw, as we want the request to be considered "accepted"
        }

    } catch (error) {
        console.error('Error accepting friend request:', error);
        throw error;
    }
};

// Reject friend request
export const rejectFriendRequest = async (requestId: string): Promise<void> => {
    try {
        await updateDoc(doc(db, 'friendRequests', requestId), {
            status: 'rejected',
        });
    } catch (error) {
        console.error('Error rejecting friend request:', error);
        throw error;
    }
};

// Cancel friend request (for sender)
export const cancelFriendRequest = async (requestId: string): Promise<void> => {
    try {
        await deleteDoc(doc(db, 'friendRequests', requestId));
    } catch (error) {
        console.error('Error canceling friend request:', error);
        throw error;
    }
};

// Get received friend requests
export const getReceivedFriendRequests = async (
    userId: string
): Promise<FriendRequestWithUser[]> => {
    try {
        const requestsRef = collection(db, 'friendRequests');
        const q = query(
            requestsRef,
            where('receiverId', '==', userId),
            where('status', '==', 'pending')
        );

        const querySnapshot = await getDocs(q);
        const requests = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
        })) as FriendRequest[];

        // Fetch sender profiles
        const requestsWithUsers = await Promise.all(
            requests.map(async (request) => {
                const senderProfile = await getUserProfile(request.senderId);
                return {
                    ...request,
                    userName: senderProfile?.displayName || 'Unknown',
                    userEmail: senderProfile?.email || '',
                    userAvatar: senderProfile?.avatarUrl,
                };
            })
        );

        return requestsWithUsers;
    } catch (error) {
        console.error('Error getting received friend requests:', error);
        throw error;
    }
};

// Get sent friend requests
export const getSentFriendRequests = async (
    userId: string
): Promise<FriendRequestWithUser[]> => {
    try {
        const requestsRef = collection(db, 'friendRequests');
        const q = query(
            requestsRef,
            where('senderId', '==', userId),
            where('status', '==', 'pending')
        );

        const querySnapshot = await getDocs(q);
        const requests = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
        })) as FriendRequest[];

        // Fetch receiver profiles
        const requestsWithUsers = await Promise.all(
            requests.map(async (request) => {
                const receiverProfile = await getUserProfile(request.receiverId);
                return {
                    ...request,
                    userName: receiverProfile?.displayName || 'Unknown',
                    userEmail: receiverProfile?.email || '',
                    userAvatar: receiverProfile?.avatarUrl,
                };
            })
        );

        return requestsWithUsers;
    } catch (error) {
        console.error('Error getting sent friend requests:', error);
        throw error;
    }
};

// Get user's friends
export const getFriends = async (userId: string): Promise<Friend[]> => {
    try {
        const userProfile = await getUserProfile(userId);
        const friendIds = new Set<string>(userProfile?.friends || []);

        // Fallback: Query accepted friend requests to ensure we don't miss friends
        // due to permission errors preventing the 'friends' array update on the other side.
        const requestsRef = collection(db, 'friendRequests');

        // Accepted requests where I sent them
        const sentQuery = query(
            requestsRef,
            where('senderId', '==', userId),
            where('status', '==', 'accepted')
        );

        // Accepted requests where I received them
        const receivedQuery = query(
            requestsRef,
            where('receiverId', '==', userId),
            where('status', '==', 'accepted')
        );

        const [sentSnap, receivedSnap] = await Promise.all([
            getDocs(sentQuery),
            getDocs(receivedQuery)
        ]);

        sentSnap.docs.forEach(doc => {
            const data = doc.data();
            if (data.receiverId) friendIds.add(data.receiverId);
        });

        receivedSnap.docs.forEach(doc => {
            const data = doc.data();
            if (data.senderId) friendIds.add(data.senderId);
        });

        if (friendIds.size === 0) {
            return [];
        }

        const friendProfiles = await getUserProfiles(Array.from(friendIds));

        return friendProfiles.map(profile => ({
            uid: profile.uid,
            displayName: profile.displayName,
            email: profile.email,
            avatarUrl: profile.avatarUrl,
            isOnline: false, // TODO: Implement presence detection
            lastActive: profile.lastActive,
        }));
    } catch (error) {
        console.error('Error getting friends:', error);
        throw error;
    }
};

// Remove friend
export const removeFriend = async (userId: string, friendId: string): Promise<void> => {
    try {
        // Remove from both users' friends arrays
        await updateDoc(doc(db, 'users', userId), {
            friends: arrayRemove(friendId),
        });

        await updateDoc(doc(db, 'users', friendId), {
            friends: arrayRemove(userId),
        });
    } catch (error) {
        console.error('Error removing friend:', error);
        throw error;
    }
};

// Subscribe to friend requests (real-time)
export const subscribeFriendRequests = (
    userId: string,
    callback: (requests: FriendRequestWithUser[]) => void
): Unsubscribe => {
    const requestsRef = collection(db, 'friendRequests');
    const q = query(
        requestsRef,
        where('receiverId', '==', userId),
        where('status', '==', 'pending')
    );

    return onSnapshot(q, async (snapshot) => {
        const requests = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
        })) as FriendRequest[];

        const requestsWithUsers = await Promise.all(
            requests.map(async (request) => {
                const senderProfile = await getUserProfile(request.senderId);
                return {
                    ...request,
                    userName: senderProfile?.displayName || 'Unknown',
                    userEmail: senderProfile?.email || '',
                    userAvatar: senderProfile?.avatarUrl,
                };
            })
        );

        callback(requestsWithUsers);
    });
};
