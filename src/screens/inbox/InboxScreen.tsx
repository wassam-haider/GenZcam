import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { textStyles } from '../../theme/typography';
import { Avatar } from '../../components/common/Avatar';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useAuth } from '../../contexts/AuthContext';
import { subscribeReceivedSnaps, markSnapAsOpened } from '../../services/supabaseService';
import { formatRelativeTime } from '../../utils/dateHelpers';
import { SnapWithSender } from '../../types';

export default function InboxScreen() {
    const { user } = useAuth();
    const navigation = useNavigation();
    const [snaps, setSnaps] = useState<SnapWithSender[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;

        // Real-time subscription to snaps
        const unsubscribe = subscribeReceivedSnaps(
            user.uid,
            (updatedSnaps) => {
                setSnaps(updatedSnaps);
                setLoading(false);
            },
            (error) => {
                console.error("Inbox subscription error (likely missing index):", error);
                setLoading(false); // Stop spinner even on error
            }
        );

        return () => unsubscribe();
    }, [user]);

    const handleSnapPress = (snap: SnapWithSender) => {
        if (snap.status === 'opened') return;

        // Navigate to view snap screen
        (navigation.navigate as any)('ViewSnap', { snapId: snap.id });
    };

    const getStatusIcon = (status: string, mediaType: 'image' | 'video' | 'text') => {
        if (status === 'opened') {
            return <Ionicons name="radio-button-off" size={24} color={colors.textSecondary} />;
        }
        // Delivered/Sent
        let iconColor = colors.snapUnread;
        let iconName = "square";

        if (mediaType === 'video') {
            iconColor = colors.accentPurple;
        } else if (mediaType === 'text') {
            iconColor = '#007AFF'; // Blue for text
            iconName = "chatbubble";
        }

        return <Ionicons name={iconName as any} size={24} color={iconColor} />;
    };

    const getStatusText = (snap: SnapWithSender) => {
        if (snap.status === 'opened') {
            return `Opened • ${formatRelativeTime(snap.createdAt)}`;
        }
        return `New Snap • ${formatRelativeTime(snap.createdAt)}`;
    };

    const renderItem = ({ item }: { item: SnapWithSender }) => (
        <TouchableOpacity
            style={styles.snapItem}
            onPress={() => handleSnapPress(item)}
            activeOpacity={0.7}
        >
            <View style={styles.userInfo}>
                <Avatar source={item.senderAvatar} name={item.senderName} size="md" />
                <View style={styles.textContainer}>
                    <Text style={[textStyles.body, styles.userName]}>{item.senderName}</Text>
                    <View style={styles.statusContainer}>
                        {getStatusIcon(item.status, item.mediaType)}
                        <Text style={[textStyles.caption, styles.statusText]}>
                            {getStatusText(item)}
                        </Text>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={[textStyles.h1, styles.title]}>Chat</Text>
                <TouchableOpacity onPress={() => (navigation.navigate as any)('Friends', { screen: 'Search' })}>
                    <View style={styles.searchButton}>
                        <Ionicons name="search" size={20} color={colors.textSecondary} />
                    </View>
                </TouchableOpacity>
            </View>

            <FlatList
                data={snaps}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    !loading ? (
                        <View style={styles.emptyState}>
                            <Ionicons name="chatbubble-ellipses-outline" size={48} color={colors.textTertiary} />
                            <Text style={[textStyles.body, styles.emptyText]}>No snaps yet</Text>
                            <Text style={[textStyles.caption, styles.emptySubText]}>
                                Add friends to start snapping!
                            </Text>
                        </View>
                    ) : null
                }
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: spacing.screenPadding,
        paddingVertical: spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: colors.divider,
    },
    title: {
        color: colors.text,
    },
    searchButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: colors.backgroundSecondary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: {
        paddingBottom: spacing['4xl'],
    },
    snapItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: spacing.screenPadding,
        paddingVertical: spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: colors.divider,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    textContainer: {
        marginLeft: spacing.md,
        flex: 1,
    },
    userName: {
        color: colors.text,
        fontWeight: '600',
        marginBottom: 2,
    },
    statusContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
    },
    statusText: {
        color: colors.textSecondary,
    },
    emptyState: {
        alignItems: 'center',
        marginTop: spacing['6xl'],
    },
    emptyText: {
        color: colors.textTertiary,
        marginTop: spacing.md,
        marginBottom: spacing.xs,
    },
    emptySubText: {
        color: colors.textTertiary,
    },
});
