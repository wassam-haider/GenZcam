import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { textStyles } from '../../theme/typography';
import { Avatar } from '../../components/common/Avatar';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { useAuth } from '../../contexts/AuthContext';
import { getFriends, removeFriend } from '../../services/friendService';
import { Friend } from '../../types';

export default function FriendsListScreen() {
    const { user } = useAuth();
    const navigation = useNavigation();
    const [friends, setFriends] = useState<Friend[]>([]);
    const [filteredFriends, setFilteredFriends] = useState<Friend[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const fetchFriends = async () => {
        if (!user) return;
        try {
            const friendsList = await getFriends(user.uid);
            setFriends(friendsList);
            setFilteredFriends(friendsList);
        } catch (error) {
            console.error('Error fetching friends:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchFriends();
        }, [user])
    );

    const handleRefresh = () => {
        setRefreshing(true);
        fetchFriends();
    };

    const handleSearch = (text: string) => {
        setSearchQuery(text);
        if (!text.trim()) {
            setFilteredFriends(friends);
        } else {
            const lowerText = text.toLowerCase();
            setFilteredFriends(
                friends.filter(
                    (friend) =>
                        friend.displayName.toLowerCase().includes(lowerText) ||
                        friend.email.toLowerCase().includes(lowerText)
                )
            );
        }
    };

    const confirmRemoveFriend = (friend: Friend) => {
        Alert.alert(
            'Remove Friend',
            `Are you sure you want to remove ${friend.displayName}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Remove',
                    style: 'destructive',
                    onPress: () => handleRemoveFriend(friend.uid),
                },
            ]
        );
    };

    const handleRemoveFriend = async (friendId: string) => {
        if (!user) return;
        try {
            await removeFriend(user.uid, friendId);
            // Optimistic update
            setFriends((prev) => prev.filter((f) => f.uid !== friendId));
            setFilteredFriends((prev) => prev.filter((f) => f.uid !== friendId));
        } catch (error) {
            console.error('Error removing friend:', error);
            Alert.alert('Error', 'Failed to remove friend');
        }
    };


    // Brainrot suffixes
    const BRAINROT_SUFFIXES = [
        "Chimpanzini Bananini",
        "Tung Tung Tung Sahur",
        "Bombardiro Crocodilo",
        "Ballerina Cappuccina",
        "Lirili Larila",
        "Trippi Troppi"
    ];

    const getBrainrotName = (name: string, uid: string) => {
        // Simple hash to ensure consistent suffix for same user
        let hash = 0;
        for (let i = 0; i < uid.length; i++) {
            hash = uid.charCodeAt(i) + ((hash << 5) - hash);
        }
        const index = Math.abs(hash) % BRAINROT_SUFFIXES.length;
        const suffix = BRAINROT_SUFFIXES[index];
        return `${name} the ${suffix}`;
    };

    const renderItem = ({ item }: { item: Friend }) => (
        <View style={styles.friendItem}>
            <View style={styles.userInfo}>
                <Avatar source={item.avatarUrl} name={item.displayName} size="md" />
                <View style={styles.textContainer}>
                    {/* Upside down name with brainrot suffix */}
                    <Text
                        style={[
                            textStyles.body,
                            styles.userName,
                            { transform: [{ rotate: '180deg' }] }
                        ]}
                    >
                        {getBrainrotName(item.displayName, item.uid)}
                    </Text>
                    <Text style={[textStyles.caption, styles.userEmail]}>{item.email}</Text>
                </View>
            </View>

            <View style={styles.actionContainer}>
                {/* Placeholder for future "Snap" button */}
                <Button
                    title="Chat"
                    size="sm"
                    onPress={() => (navigation as any).navigate('Inbox', {
                        screen: 'Chat',
                        params: {
                            friendId: item.uid,
                            friendName: item.displayName,
                            friendAvatar: item.avatarUrl
                        }
                    })}
                    style={styles.actionButton}
                    leftIcon={<Ionicons name="chatbubble" size={16} color={colors.textInverse} />}
                />

                <Button
                    title=""
                    variant="ghost"
                    size="sm"
                    onPress={() => confirmRemoveFriend(item)}
                    leftIcon={<Ionicons name="close" size={20} color={colors.textSecondary} />}
                    style={styles.removeButton}
                />
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={[textStyles.h2, styles.title]}>My Friends</Text>
                <View style={styles.headerButtons}>
                    <Button
                        title=""
                        variant="ghost"
                        onPress={() => navigation.navigate('FriendRequests' as never)} // Adding navigation type assertion
                        leftIcon={<Ionicons name="person-add-outline" size={24} color={colors.text} />}
                    />
                    <Button
                        title=""
                        variant="ghost"
                        onPress={() => navigation.navigate('Search' as never)}
                        leftIcon={<Ionicons name="search" size={24} color={colors.text} />}
                    />
                </View>
            </View>

            <View style={styles.searchContainer}>
                <Input
                    placeholder="Filter friends..."
                    value={searchQuery}
                    onChangeText={handleSearch}
                    leftIcon="search"
                    containerStyle={styles.searchInput}
                />
            </View>

            <FlatList
                data={filteredFriends}
                renderItem={renderItem}
                keyExtractor={(item) => item.uid}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />
                }
                ListEmptyComponent={
                    !loading ? (
                        <View style={styles.emptyState}>
                            <Ionicons name="people" size={48} color={colors.textTertiary} />
                            <Text style={[textStyles.body, styles.emptyText]}>
                                {searchQuery ? 'No friends found matching your search' : 'No friends yet'}
                            </Text>
                            {!searchQuery && (
                                <Button
                                    title="Find Friends"
                                    variant="secondary"
                                    onPress={() => navigation.navigate('Search' as never)}
                                    style={styles.findFriendsButton}
                                />
                            )}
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
        paddingTop: spacing.md,
        marginBottom: spacing.sm,
    },
    headerButtons: {
        flexDirection: 'row',
    },
    title: {
        color: colors.text,
    },
    searchContainer: {
        paddingHorizontal: spacing.screenPadding,
        marginBottom: spacing.xs,
    },
    searchInput: {
        marginBottom: 0,
    },
    listContent: {
        paddingHorizontal: spacing.screenPadding,
        paddingBottom: spacing['4xl'],
    },
    friendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: colors.backgroundSecondary,
        padding: spacing.md,
        borderRadius: spacing.borderRadius.lg,
        marginBottom: spacing.sm,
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
    },
    userEmail: {
        color: colors.textSecondary,
    },
    actionContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
    },
    actionButton: {
        paddingHorizontal: spacing.md,
    },
    removeButton: {
        paddingHorizontal: spacing.xs,
    },
    emptyState: {
        alignItems: 'center',
        marginTop: spacing['6xl'],
    },
    emptyText: {
        color: colors.textTertiary,
        marginTop: spacing.sm,
        marginBottom: spacing.lg,
        textAlign: 'center',
    },
    findFriendsButton: {
        minWidth: 150,
    },
});
