
import { supabase } from '../supabase';
import { Snap, CreateSnapData, SnapWithSender } from '../types';
import { getUserProfile } from './userService';
import { Timestamp } from 'firebase/firestore';
// @ts-ignore
import * as FileSystem from 'expo-file-system/legacy';
import { decode } from 'base64-arraybuffer';

// Helper to convert Supabase date string to Firebase Timestamp (for compatibility)
const toTimestamp = (dateString: string): Timestamp => {
    return Timestamp.fromDate(new Date(dateString));
};

// Create and send snap
export const sendSnap = async (
    senderId: string,
    snapData: CreateSnapData
): Promise<string> => {
    try {
        const { data, error } = await supabase
            .from('snaps')
            .insert({
                sender_id: senderId,
                receiver_id: snapData.receiverId,
                media_url: snapData.mediaUrl,
                media_type: snapData.mediaType,
                content: snapData.content,
                caption: snapData.caption,
                duration: snapData.duration,
                status: 'sent'
            })
            .select()
            .single();

        if (error) throw error;
        return data.id;
    } catch (error) {
        console.error('Error sending snap:', error);
        throw error;
    }
};


// Upload media to Supabase Storage
export const uploadSnapMedia = async (
    uri: string,
    senderId: string,
    mediaType: 'image' | 'video'
): Promise<string> => {
    try {
        console.log(`[Upload] Starting upload for ${mediaType} from URI:`, uri);

        // Create unique filename
        const timestamp = Date.now();
        const extension = mediaType === 'image' ? 'jpg' : 'mp4';
        const filename = `${senderId}_${timestamp}.${extension}`;
        const path = `${filename}`;

        // Read file as Base64 because fetch(uri).blob() is flaky on some React Native/Expo versions
        const base64 = await FileSystem.readAsStringAsync(uri, {
            encoding: 'base64',
        });

        const arrayBuffer = decode(base64);

        const { data, error } = await supabase.storage
            .from('snaps')
            .upload(path, arrayBuffer, {
                contentType: mediaType === 'image' ? 'image/jpeg' : 'video/mp4',
                upsert: false
            });

        if (error) throw error;

        // Get public URL
        const { data: { publicUrl } } = supabase.storage
            .from('snaps')
            .getPublicUrl(path);

        console.log(`[Upload] Success, publicUrl: ${publicUrl}`);
        return publicUrl;
    } catch (error: any) {
        console.error('[Upload] Error uploading snap media:', error);
        throw error;
    }
};

// Get snap by ID
export const getSnap = async (snapId: string): Promise<Snap | null> => {
    try {
        const { data, error } = await supabase
            .from('snaps')
            .select('*')
            .eq('id', snapId)
            .single();

        if (error) {
            console.error('Error fetching snap:', error);
            return null;
        }

        // Map snake_case to camelCase and convert timestamps
        return {
            id: data.id,
            senderId: data.sender_id,
            receiverId: data.receiver_id,
            mediaUrl: data.media_url,
            mediaType: data.media_type,
            content: data.content,
            caption: data.caption,
            duration: data.duration,
            status: data.status,
            createdAt: toTimestamp(data.created_at),
            expiresAt: toTimestamp(data.expires_at),
            openedAt: data.opened_at ? toTimestamp(data.opened_at) : undefined,
        } as Snap;
    } catch (error) {
        console.error('Error getting snap:', error);
        throw error;
    }
};

// Get user's received snaps (one-time fetch)
export const getReceivedSnaps = async (userId: string): Promise<SnapWithSender[]> => {
    try {
        const { data, error } = await supabase
            .from('snaps')
            .select('*')
            .eq('receiver_id', userId)
            .in('status', ['sent', 'delivered'])
            .order('created_at', { ascending: false });

        if (error) throw error;

        const snaps = data.map((item: any) => ({
            id: item.id,
            senderId: item.sender_id,
            receiverId: item.receiver_id,
            mediaUrl: item.media_url,
            mediaType: item.media_type,
            content: item.content,
            caption: item.caption,
            duration: item.duration,
            status: item.status,
            createdAt: toTimestamp(item.created_at),
            expiresAt: toTimestamp(item.expires_at),
            openedAt: item.opened_at ? toTimestamp(item.opened_at) : undefined,
        })) as Snap[];

        // Filter expired (though DB might auto-clean, good to check)
        const now = new Date();
        const validSnaps = snaps.filter(snap => snap.expiresAt.toDate() > now);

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
        const { error } = await supabase
            .from('snaps')
            .update({
                status: 'opened',
                opened_at: new Date().toISOString()
            })
            .eq('id', snapId);

        if (error) throw error;

        // Ephemeral: We will delete it in the UI flow after viewing, 
        // OR we can trigger a deletion here if that's the desired flow.
        // User req: "When a receiver opens a message: a) Mark message as opened ... c) delete"
        // Usually we wait until they finish viewing to delete.
    } catch (error) {
        console.error('Error marking snap as opened:', error);
        throw error;
    }
};

// Delete snap (Database + Storage)
export const deleteSnap = async (snapId: string): Promise<void> => {
    try {
        const snap = await getSnap(snapId);
        if (!snap) return;

        // Delete from Storage
        if (snap.mediaUrl) {
            // Extract filename from URL
            // URL format: .../snaps/filename.jpg
            const urlParts = snap.mediaUrl.split('/');
            const filename = urlParts[urlParts.length - 1];

            const { error: storageError } = await supabase.storage
                .from('snaps')
                .remove([filename]);

            if (storageError) console.warn('Error deleting media:', storageError);
        }

        // Delete from DB
        const { error } = await supabase
            .from('snaps')
            .delete()
            .eq('id', snapId);

        if (error) throw error;
    } catch (error) {
        console.error('Error deleting snap:', error);
        throw error;
    }
};

// Subscribe to received snaps
export const subscribeReceivedSnaps = (
    userId: string,
    callback: (snaps: SnapWithSender[]) => void,
    onError?: (error: any) => void
): () => void => {

    // Initial fetch
    getReceivedSnaps(userId).then(callback).catch(err => {
        if (onError) onError(err);
    });

    // Real-time subscription
    const subscription = supabase
        .channel('public:snaps')
        .on(
            'postgres_changes',
            {
                event: '*',
                schema: 'public',
                table: 'snaps',
                filter: `receiver_id=eq.${userId}`
            },
            async (payload) => {
                // Should debounce or just re-fetch all for simplicity
                console.log('Real-time update received:', payload.eventType);
                try {
                    const snaps = await getReceivedSnaps(userId);
                    callback(snaps);
                } catch (err) {
                    if (onError) onError(err);
                }
            }
        )
        .subscribe();

    return () => {
        supabase.removeChannel(subscription);
    };
};

// --- Requirement Helpers ---

// Send text message
export const sendTextMessage = async (senderId: string, receiverId: string, text: string): Promise<string> => {
    return sendSnap(senderId, {
        receiverId,
        mediaUrl: '',
        mediaType: 'text',
        content: text, // Logic should map this to 'content' column if we added it, but schema has 'content'. 
        // Wait, my sendSnap uses 'caption' for 'content' or I need to update sendSnap to handle 'content'.
        // The user schema request included 'content'. My sendSnap insert used 'caption'.
        // I should update sendSnap to accept/use 'content'.
        caption: text, // Fallback or if using caption field
        duration: 10,
    });
};

// Send image snap
export const sendImageSnap = async (senderId: string, receiverId: string, imageUri: string, caption?: string): Promise<string> => {
    // 1. Upload
    const mediaUrl = await uploadSnapMedia(imageUri, senderId, 'image');
    // 2. Send
    return sendSnap(senderId, {
        receiverId,
        mediaUrl,
        mediaType: 'image',
        caption,
        duration: 10
    });
};

// Mark as opened and delete
export const markMessageAsOpenedAndDelete = async (messageId: string): Promise<void> => {
    await markSnapAsOpened(messageId);
    // Determine if we delete immediately or let the UI handle it. 
    // Requirement 14: "When a receiver opens a message: ... b) Automatically delete"
    // So we should delete here.
    await deleteSnap(messageId);
};

// Get snap score (sent + received)
export const getSnapScore = async (userId: string): Promise<number> => {
    try {
        const { count: sentCount, error: sentError } = await supabase
            .from('snaps')
            .select('*', { count: 'exact', head: true })
            .eq('sender_id', userId);

        if (sentError) throw sentError;

        const { count: receivedCount, error: receivedError } = await supabase
            .from('snaps')
            .select('*', { count: 'exact', head: true })
            .eq('receiver_id', userId);

        if (receivedError) throw receivedError;

        return (sentCount || 0) + (receivedCount || 0);
    } catch (error) {
        console.error('Error getting snap score:', error);
        return 0;
    }
};

// Subscribe to chat messages between two users (sent and received)
export const subscribeToChat = (
    userId: string,
    friendId: string,
    callback: (messages: SnapWithSender[]) => void
): () => void => {
    // Initial fetch
    const fetchChat = async () => {
        const { data, error } = await supabase
            .from('snaps')
            .select('*')
            .or(`and(sender_id.eq.${userId},receiver_id.eq.${friendId}),and(sender_id.eq.${friendId},receiver_id.eq.${userId})`)
            .in('status', ['sent', 'delivered', 'opened'])
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching chat:', error);
            return;
        }

        const messages = data.map((item: any) => ({
            id: item.id,
            senderId: item.sender_id,
            receiverId: item.receiver_id,
            mediaUrl: item.media_url,
            mediaType: item.media_type,
            content: item.content,
            caption: item.caption,
            duration: item.duration,
            status: item.status,
            createdAt: toTimestamp(item.created_at),
            expiresAt: toTimestamp(item.expires_at),
        }));

        callback(messages as SnapWithSender[]);
    };

    fetchChat();

    const subscription = supabase
        .channel(`chat:${userId}:${friendId}`)
        .on(
            'postgres_changes',
            {
                event: '*',
                schema: 'public',
                table: 'snaps',
            },
            (payload) => {
                const newRecord = payload.new as any;
                const isRelevant =
                    (newRecord.sender_id === userId && newRecord.receiver_id === friendId) ||
                    (newRecord.sender_id === friendId && newRecord.receiver_id === userId);

                if (isRelevant) {
                    fetchChat();
                }
            }
        )
        .subscribe();

    return () => {
        supabase.removeChannel(subscription);
    };
};
