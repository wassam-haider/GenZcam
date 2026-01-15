import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { textStyles } from '../../theme/typography';
import { Avatar } from '../../components/common/Avatar';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useAuth } from '../../contexts/AuthContext';
import { getFriends } from '../../services/friendService';
import { sendSnap, uploadSnapMedia } from '../../services/supabaseService';
import { compressImage } from '../../utils/mediaCompression';
import { Friend } from '../../types';

type SendToScreenRouteProp = RouteProp<{
    SendTo: {
        mediaType: 'image' | 'video';
        uri: string;
        caption?: string;
    };
}, 'SendTo'>;

export default function SendToScreen() {
    const { user } = useAuth();
    const navigation = useNavigation();
    const route = useRoute<SendToScreenRouteProp>();
    const { mediaType, uri, caption } = route.params;

    const [friends, setFriends] = useState<Friend[]>([]);
    const [selectedFriends, setSelectedFriends] = useState<Set<string>>(new Set());
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        fetchFriends();
    }, [user]);

    const fetchFriends = async () => {
        if (!user) return;
        try {
            const friendsList = await getFriends(user.uid);
            setFriends(friendsList);
        } catch (error) {
            console.error('Error fetching friends:', error);
        } finally {
            setLoading(false);
        }
    };

    const toggleSelection = (friendId: string) => {
        const newSelection = new Set(selectedFriends);
        if (newSelection.has(friendId)) {
            newSelection.delete(friendId);
        } else {
            newSelection.add(friendId);
        }
        setSelectedFriends(newSelection);
    };

    const handleSend = async () => {
        if (selectedFriends.size === 0 || !user) return;

        setSending(true);
        try {
            // 1. Optimize Media (for images)
            let finalUri = uri;
            if (mediaType === 'image') {
                finalUri = await compressImage(uri);
            }

            // 2. Upload Media
            const downloadUrl = await uploadSnapMedia(finalUri, user.uid, mediaType);

            // 3. Send Snap to each recipient
            // We process sequentially or in parallel. Parallel is faster.
            const sendPromises = Array.from(selectedFriends).map(receiverId =>
                sendSnap(user.uid, {
                    receiverId,
                    mediaUrl: downloadUrl,
                    mediaType,
                    caption,
                    duration: 10, // Default duration, could be customizable
                })
            );

            await Promise.all(sendPromises);

            // 4. Success & Navigate
            Alert.alert('Sent!', 'Your snap has been sent.', [
                {
                    text: 'OK',
                    onPress: () => {
                        // Return to Camera root or Inbox
                        navigation.navigate('Inbox' as never);
                    }
                }
            ]);

        } catch (error) {
            console.error('Error sending snap:', error);
            Alert.alert('Error', 'Failed to send snap. Please try again.');
        } finally {
            setSending(false);
        }
    };

    const filteredFriends = friends.filter(friend =>
        friend.displayName.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const renderItem = ({ item }: { item: Friend }) => {
        const isSelected = selectedFriends.has(item.uid);
        return (
            <TouchableOpacity onPress={() => toggleSelection(item.uid)} style={styles.friendItem}>
                <View style={styles.friendInfo}>
                    <Avatar source={item.avatarUrl} name={item.displayName} size="md" />
                    <Text style={[textStyles.body, styles.friendName]}>{item.displayName}</Text>
                </View>
                <Ionicons
                    name={isSelected ? "checkbox" : "square-outline"}
                    size={24}
                    color={isSelected ? colors.primary : colors.textSecondary}
                />
            </TouchableOpacity>
        );
    };

    if (sending) {
        return (
            <SafeAreaView style={styles.loadingContainer}>
                <LoadingSpinner size="large" />
                <Text style={[textStyles.body, styles.sendingText]}>Sending Snap...</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={28} color={colors.text} />
                </TouchableOpacity>
                <Text style={[textStyles.h3, styles.title]}>Send To</Text>
                <View style={{ width: 28 }} />
            </View>

            <View style={styles.searchContainer}>
                <Input
                    placeholder="Search friends..."
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    leftIcon="search"
                />
            </View>

            {loading ? (
                <LoadingSpinner />
            ) : (
                <FlatList
                    data={filteredFriends}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.uid}
                    contentContainerStyle={styles.listContent}
                />
            )}

            <View style={styles.footer}>
                <Button
                    title={`Send${selectedFriends.size > 0 ? ` (${selectedFriends.size})` : ''}`}
                    onPress={handleSend}
                    disabled={selectedFriends.size === 0}
                    rightIcon={<Ionicons name="send" size={20} color={colors.textInverse} />}
                    style={styles.sendButton}
                />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    loadingContainer: {
        flex: 1,
        backgroundColor: colors.background,
        justifyContent: 'center',
        alignItems: 'center',
    },
    sendingText: {
        color: colors.text,
        marginTop: spacing.md,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: spacing.screenPadding,
        paddingVertical: spacing.md,
    },
    backButton: {
        padding: spacing.xs,
    },
    title: {
        color: colors.text,
    },
    searchContainer: {
        paddingHorizontal: spacing.screenPadding,
        marginBottom: spacing.sm,
    },
    listContent: {
        paddingHorizontal: spacing.screenPadding,
        paddingBottom: 100,
    },
    friendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: colors.divider,
    },
    friendInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    friendName: {
        color: colors.text,
        marginLeft: spacing.md,
        fontWeight: '500',
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: spacing.screenPadding,
        backgroundColor: 'rgba(0,0,0,0.8)', // Semi-transparent black
        borderTopWidth: 1,
        borderTopColor: colors.divider,
    },
    sendButton: {
        width: '100%',
    },
});
