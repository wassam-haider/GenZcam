import { Timestamp } from 'firebase/firestore';

// Format timestamp to relative time (e.g., "2 hours ago")
export const formatRelativeTime = (timestamp: Timestamp): string => {
    const now = new Date();
    const date = timestamp.toDate();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) {
        return 'Just now';
    }

    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) {
        return `${diffInMinutes}m ago`;
    }

    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) {
        return `${diffInHours}h ago`;
    }

    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) {
        return `${diffInDays}d ago`;
    }

    const diffInWeeks = Math.floor(diffInDays / 7);
    if (diffInWeeks < 4) {
        return `${diffInWeeks}w ago`;
    }

    return date.toLocaleDateString();
};

// Format timestamp to time string (e.g., "2:30 PM")
export const formatTime = (timestamp: Timestamp): string => {
    const date = timestamp.toDate();
    return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    });
};

// Format timestamp to date string (e.g., "Jan 11, 2026")
export const formatDate = (timestamp: Timestamp): string => {
    const date = timestamp.toDate();
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
};

// Check if timestamp is today
export const isToday = (timestamp: Timestamp): boolean => {
    const today = new Date();
    const date = timestamp.toDate();

    return (
        date.getDate() === today.getDate() &&
        date.getMonth() === today.getMonth() &&
        date.getFullYear() === today.getFullYear()
    );
};

// Check if timestamp is yesterday
export const isYesterday = (timestamp: Timestamp): boolean => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const date = timestamp.toDate();

    return (
        date.getDate() === yesterday.getDate() &&
        date.getMonth() === yesterday.getMonth() &&
        date.getFullYear() === yesterday.getFullYear()
    );
};

// Calculate expiration time (24 hours from now)
export const calculateExpirationTime = (): Timestamp => {
    const expirationDate = new Date();
    expirationDate.setHours(expirationDate.getHours() + 24);
    return Timestamp.fromDate(expirationDate);
};

// Check if snap has expired
export const hasExpired = (expiresAt: Timestamp): boolean => {
    const now = new Date();
    const expirationDate = expiresAt.toDate();
    return now > expirationDate;
};

// Get time remaining until expiration
export const getTimeRemaining = (expiresAt: Timestamp): string => {
    const now = new Date();
    const expirationDate = expiresAt.toDate();
    const diffInSeconds = Math.floor((expirationDate.getTime() - now.getTime()) / 1000);

    if (diffInSeconds <= 0) {
        return 'Expired';
    }

    const hours = Math.floor(diffInSeconds / 3600);
    const minutes = Math.floor((diffInSeconds % 3600) / 60);

    if (hours > 0) {
        return `${hours}h ${minutes}m`;
    }

    return `${minutes}m`;
};
