import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { textStyles } from '../../theme/typography';
import { Avatar } from '../../components/common/Avatar';
import { Button } from '../../components/common/Button';
import { useAuth } from '../../contexts/AuthContext';
import {
    getReceivedFriendRequests,
    acceptFriendRequest,
    rejectFriendRequest,
    subscribeFriendRequests
} from '../../services/friendService';
import { FriendRequestWithUser } from '../../types';

export default function FriendRequestsScreen() {
    const { user } = useAuth();
    const [requests, setRequests] = useState<FriendRequestWithUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState<string | null>(null);

    useEffect(() => {
        if (!user) return;

        // Real-time subscription to friend requests
        const unsubscribe = subscribeFriendRequests(user.uid, (updatedRequests) => {
            setRequests(updatedRequests);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user]);

    const handleAccept = async (requestId: string) => {
        setProcessingId(requestId);
        try {
            await acceptFriendRequest(requestId);
        } catch (error) {
            console.error('Error accepting request:', error);
        } finally {
            setProcessingId(null);
        }
    };

    const handleReject = async (requestId: string) => {
        setProcessingId(requestId);
        try {
            await rejectFriendRequest(requestId);
        } catch (error) {
            console.error('Error rejecting request:', error);
        } finally {
            setProcessingId(null);
        }
    };

    const renderItem = ({ item }: { item: FriendRequestWithUser }) => (
        <View style={styles.requestItem}>
            <View style={styles.userInfo}>
                <Avatar source={item.userAvatar} name={item.userName} size="md" />
                <View style={styles.textContainer}>
                    <Text style={[textStyles.body, styles.userName]}>{item.userName}</Text>
                    <Text style={[textStyles.caption, styles.userEmail]}>{item.userEmail}</Text>
                </View>
            </View>

            <View style={styles.actionContainer}>
                <Button
                    title="Accept"
                    size="sm"
                    onPress={() => handleAccept(item.id)}
                    loading={processingId === item.id}
                    style={styles.actionButton}
                />
                <Button
                    title="Ignore"
                    size="sm"
                    variant="ghost"
                    onPress={() => handleReject(item.id)}
                    disabled={processingId === item.id}
                    style={styles.actionButton}
                />
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={[textStyles.h2, styles.title]}>Friend Requests</Text>
            </View>

            <FlatList
                data={requests}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    !loading ? (
                        <View style={styles.emptyState}>
                            <Ionicons name="people-outline" size={48} color={colors.textTertiary} />
                            <Text style={[textStyles.body, styles.emptyText]}>No pending requests</Text>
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
        paddingHorizontal: spacing.screenPadding,
        paddingTop: spacing.md,
        marginBottom: spacing.md,
    },
    title: {
        color: colors.text,
    },
    listContent: {
        paddingHorizontal: spacing.screenPadding,
        paddingBottom: spacing['4xl'],
    },
    requestItem: {
        backgroundColor: colors.backgroundSecondary,
        padding: spacing.md,
        borderRadius: spacing.borderRadius.lg,
        marginBottom: spacing.sm,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing.md,
    },
    textContainer: {
        marginLeft: spacing.md,
        flex: 1,
    },
    userName: {
        color: colors.text,
        fontWeight: '600',
    },
    userEmail: {
        color: colors.textSecondary,
    },
    actionContainer: {
        flexDirection: 'row',
        gap: spacing.sm,
        justifyContent: 'flex-end',
    },
    actionButton: {
        minWidth: 80,
    },
    emptyState: {
        alignItems: 'center',
        marginTop: spacing['6xl'],
    },
    emptyText: {
        color: colors.textTertiary,
        marginTop: spacing.sm,
    },
});
