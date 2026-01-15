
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
    orderBy,
    Timestamp,
    onSnapshot,
    Unsubscribe,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from '../../firebase.config';
import { Snap, CreateSnapData, SnapWithSender } from '../types';
import { getUserProfile } from './userService';
import { calculateExpirationTime, hasExpired } from '../utils/dateHelpers';

// Create and send snap
export const sendSnap = async (
    senderId: string,
    snapData: CreateSnapData
): Promise<string> => {
    try {
        const snap: Omit<Snap, 'id'> = {
            senderId,
            receiverId: snapData.receiverId,
            mediaUrl: snapData.mediaUrl,
            mediaType: snapData.mediaType,
            caption: snapData.caption,
            duration: snapData.duration,
            status: 'sent',
            createdAt: Timestamp.now(),
            expiresAt: calculateExpirationTime(),
        };

        const docRef = await addDoc(collection(db, 'snaps'), snap);
        return docRef.id;
    } catch (error) {
        console.error('Error sending snap:', error);
        throw error;
    }
};

// Upload media to Firebase Storage
// Upload media to Firebase Storage
export const uploadSnapMedia = async (
    uri: string,
    senderId: string,
    mediaType: 'image' | 'video'
): Promise<string> => {
    try {
        console.log(`[Upload] Starting upload for ${mediaType} from URI:`, uri);

        // Convert URI to blob
        let blob: Blob;
        try {
            const response = await fetch(uri);
            blob = await response.blob();
            console.log('[Upload] Blob created successfully, size:', blob.size);
        } catch (blobError) {
            console.error('[Upload] Failed to create blob from URI:', blobError);
            throw new Error(`Failed to process file: ${blobError}`);
        }

        // Create unique filename
        const timestamp = Date.now();
        const extension = mediaType === 'image' ? 'jpg' : 'mp4';
        const filename = `${senderId}_${timestamp}.${extension}`;
        const path = `snaps/${filename}`;

        console.log('[Upload] Uploading to path:', path);

        // Create storage reference
        const storageRef = ref(storage, path);

        // Upload file with metadata
        const metadata = {
            contentType: mediaType === 'image' ? 'image/jpeg' : 'video/mp4',
        };

        const snapshot = await uploadBytes(storageRef, blob, metadata);
        console.log('[Upload] Upload completed');

        // Get download URL
        const downloadURL = await getDownloadURL(storageRef);
        console.log('[Upload] Download URL obtained');

        return downloadURL;
    } catch (error: any) {
        console.error('[Upload] Error uploading snap media:', error);
        // Log detailed firebase error info if available
        if (error.code) console.error('[Upload] Error Code:', error.code);
        if (error.serverResponse) console.error('[Upload] Server Response:', error.serverResponse);
        throw error;
    }
};

// Get snap by ID
export const getSnap = async (snapId: string): Promise<Snap | null> => {
    try {
        const snapDoc = await getDoc(doc(db, 'snaps', snapId));

        if (snapDoc.exists()) {
            return { id: snapDoc.id, ...snapDoc.data() } as Snap;
        }

        return null;
    } catch (error) {
        console.error('Error getting snap:', error);
        throw error;
    }
};

// Get user's received snaps
export const getReceivedSnaps = async (userId: string): Promise<SnapWithSender[]> => {
    try {
        const snapsRef = collection(db, 'snaps');
        const q = query(
            snapsRef,
            where('receiverId', '==', userId),
            where('status', 'in', ['sent', 'delivered']),
            orderBy('createdAt', 'desc')
        );

        const querySnapshot = await getDocs(q);
        const snaps = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
        })) as Snap[];

        // Filter out expired snaps and delete them
        const validSnaps = [];
        for (const snap of snaps) {
            if (hasExpired(snap.expiresAt)) {
                await deleteSnap(snap.id);
            } else {
                validSnaps.push(snap);
            }
        }

        // Fetch sender profiles
        const snapsWithSenders = await Promise.all(
            validSnaps.map(async (snap) => {
                const senderProfile = await getUserProfile(snap.senderId);
                return {
                    ...snap,
                    senderName: senderProfile?.displayName || 'Unknown',
                    senderAvatar: senderProfile?.avatarUrl,
                };
            })
        );

        return snapsWithSenders;
    } catch (error) {
        console.error('Error getting received snaps:', error);
        throw error;
    }
};

// Mark snap as opened
export const markSnapAsOpened = async (snapId: string): Promise<void> => {
    try {
        await updateDoc(doc(db, 'snaps', snapId), {
            status: 'opened',
            openedAt: Timestamp.now(),
        });
    } catch (error) {
        console.error('Error marking snap as opened:', error);
        throw error;
    }
};

// Mark snap as delivered
export const markSnapAsDelivered = async (snapId: string): Promise<void> => {
    try {
        await updateDoc(doc(db, 'snaps', snapId), {
            status: 'delivered',
        });
    } catch (error) {
        console.error('Error marking snap as delivered:', error);
        throw error;
    }
};

// Delete snap
export const deleteSnap = async (snapId: string): Promise<void> => {
    try {
        const snap = await getSnap(snapId);

        if (snap) {
            // Delete media from storage
            try {
                const mediaRef = ref(storage, snap.mediaUrl);
                await deleteObject(mediaRef);
            } catch (storageError) {
                console.error('Error deleting media from storage:', storageError);
                // Continue with Firestore deletion even if storage deletion fails
            }

            // Delete snap document
            await deleteDoc(doc(db, 'snaps', snapId));
        }
    } catch (error) {
        console.error('Error deleting snap:', error);
        throw error;
    }
};

// Subscribe to received snaps (real-time)
export const subscribeReceivedSnaps = (
    userId: string,
    callback: (snaps: SnapWithSender[]) => void,
    onError?: (error: any) => void
): Unsubscribe => {
    const snapsRef = collection(db, 'snaps');
    const q = query(
        snapsRef,
        where('receiverId', '==', userId),
        where('status', 'in', ['sent', 'delivered']),
        orderBy('createdAt', 'desc')
    );

    return onSnapshot(q, async (snapshot) => {
        const snaps = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
        })) as Snap[];

        // Filter out expired snaps
        const validSnaps = [];
        for (const snap of snaps) {
            if (hasExpired(snap.expiresAt)) {
                await deleteSnap(snap.id);
            } else {
                validSnaps.push(snap);
            }
        }

        // Fetch sender profiles
        const snapsWithSenders = await Promise.all(
            validSnaps.map(async (snap) => {
                const senderProfile = await getUserProfile(snap.senderId);
                return {
                    ...snap,
                    senderName: senderProfile?.displayName || 'Unknown',
                    senderAvatar: senderProfile?.avatarUrl,
                };
            })
        );

        callback(snapsWithSenders);
    }, (error) => {
        console.error("Error in snaps subscription:", error);
        if (onError) onError(error);
    });
};

// Get unread snap count
export const getUnreadSnapCount = async (userId: string): Promise<number> => {
    try {
        const snapsRef = collection(db, 'snaps');
        const q = query(
            snapsRef,
            where('receiverId', '==', userId),
            where('status', 'in', ['sent', 'delivered'])
        );

        const querySnapshot = await getDocs(q);

        // Filter out expired snaps
        let count = 0;
        for (const doc of querySnapshot.docs) {
            const snap = doc.data() as Snap;
            if (!hasExpired(snap.expiresAt)) {
                count++;
            }
        }

        return count;
    } catch (error) {
        console.error('Error getting unread snap count:', error);
        return 0;
    }
};
