import { Timestamp } from 'firebase/firestore';

export type SnapStatus = 'sent' | 'delivered' | 'opened' | 'expired';
export type MediaType = 'image' | 'video' | 'text';

export interface Snap {
    id: string;
    senderId: string;
    receiverId: string;
    mediaUrl: string;
    mediaType: MediaType;
    caption?: string;
    content?: string;
    duration: number; // Viewing time in seconds
    status: SnapStatus;
    createdAt: Timestamp;
    expiresAt: Timestamp; // Auto-calculated (createdAt + 24h)
    openedAt?: Timestamp;
}

export interface SnapWithSender extends Snap {
    senderName: string;
    senderAvatar?: string;
}

// For creating a new snap
export interface CreateSnapData {
    receiverId: string;
    mediaUrl: string;
    mediaType: MediaType;
    caption?: string;
    content?: string;
    duration: number;
}
