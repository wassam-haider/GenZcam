import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { textStyles } from '../../theme/typography';
import { Input } from '../../components/common/Input';
import { Avatar } from '../../components/common/Avatar';
import { Button } from '../../components/common/Button';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useAuth } from '../../contexts/AuthContext';
import { searchUsersByEmail, getUserProfile } from '../../services/userService';
import { sendFriendRequest, getFriends } from '../../services/friendService';
import { UserProfile } from '../../types';

export default function SearchScreen() {
    const { user } = useAuth();
    const navigation = useNavigation();
    const [searchQuery, setSearchQuery] = useState('');
    const [results, setResults] = useState<UserProfile[]>([]);
    const [loading, setLoading] = useState(false);
    const [sendingRequest, setSendingRequest] = useState<string | null>(null);
    const [currentUserFriends, setCurrentUserFriends] = useState<string[]>([]);

    useEffect(() => {
        // Fetch current user's friends to check status relative to search results
        if (user?.uid) {
            getUserProfile(user.uid).then(profile => {
                if (profile) setCurrentUserFriends(profile.friends || []);
            });
        }
    }, [user]);

    const handleSearch = async () => {
        if (!searchQuery.trim()) return;

        setLoading(true);
        try {
            // Don't show current user in results
            const searchResults = await searchUsersByEmail(searchQuery);
            setResults(searchResults.filter(u => u.uid !== user?.uid));
        } catch (error) {
            console.error('Search error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSendRequest = async (receiverId: string) => {
        if (!user) return;
        setSendingRequest(receiverId);
        try {
            await sendFriendRequest(user.uid, receiverId);
            // Ideally show a toast or change button state locally
        } catch (error) {
            console.error('Send request error:', error);
            // Handle error (e.g. already sent)
        } finally {
            setSendingRequest(null);
        }
    };

    const renderItem = ({ item }: { item: UserProfile }) => {
        const isFriend = currentUserFriends.includes(item.uid);
        // Note: We'd also ideally check if a request is already pending

        return (
            <View style={styles.userItem}>
                <View style={styles.userInfo}>
                    <Avatar source={item.avatarUrl} name={item.displayName} size="md" />
                    <View style={styles.textContainer}>
                        <Text style={[textStyles.body, styles.userName]}>{item.displayName}</Text>
                        <Text style={[textStyles.caption, styles.userEmail]}>{item.email}</Text>
                    </View>
                </View>

                {isFriend ? (
                    <View style={styles.friendBadge}>
                        <Ionicons name="checkmark-circle" size={20} color={colors.success} />
                        <Text style={[textStyles.caption, styles.friendText]}>Friends</Text>
                    </View>
                ) : (
                    <Button
                        title="Add"
                        size="sm"
                        variant="secondary"
                        onPress={() => handleSendRequest(item.uid)}
                        loading={sendingRequest === item.uid}
                        leftIcon={<Ionicons name="person-add" size={16} color={colors.text} />}
                    />
                )}
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={[textStyles.h2, styles.title]}>Find Friends</Text>
            </View>

            <View style={styles.searchContainer}>
                <Input
                    placeholder="Search by email..."
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    onSubmitEditing={handleSearch}
                    leftIcon="search"
                    returnKeyType="search"
                    containerStyle={styles.searchInput}
                />
            </View>

            {loading ? (
                <LoadingSpinner />
            ) : (
                <FlatList
                    data={results}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.uid}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        searchQuery.length > 0 && !loading ? (
                            <View style={styles.emptyState}>
                                <Ionicons name="search-outline" size={48} color={colors.textTertiary} />
                                <Text style={[textStyles.body, styles.emptyText]}>No users found</Text>
                            </View>
                        ) : null
                    }
                />
            )}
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
    searchContainer: {
        paddingHorizontal: spacing.screenPadding,
        marginBottom: spacing.md,
    },
    searchInput: {
        marginBottom: 0,
    },
    listContent: {
        paddingHorizontal: spacing.screenPadding,
        paddingBottom: spacing['4xl'],
    },
    userItem: {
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
    friendBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
    },
    friendText: {
        color: colors.success,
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
