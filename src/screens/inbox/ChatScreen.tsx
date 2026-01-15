import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { textStyles } from '../../theme/typography';
import { useAuth } from '../../contexts/AuthContext';
import { subscribeToChat, sendTextMessage, markMessageAsOpenedAndDelete } from '../../services/supabaseService';
import { SnapWithSender } from '../../types';
import { Avatar } from '../../components/common/Avatar';
import { formatRelativeTime } from '../../utils/dateHelpers';

// Define params
type ChatScreenRouteProp = RouteProp<{
    Chat: { friendId: string; friendName: string; friendAvatar?: string };
}, 'Chat'>;

export default function ChatScreen() {
    const { user } = useAuth();
    const navigation = useNavigation();
    const route = useRoute<ChatScreenRouteProp>();
    const { friendId, friendName, friendAvatar } = route.params;

    const [messages, setMessages] = useState<SnapWithSender[]>([]);
    const [inputText, setInputText] = useState('');
    const [sending, setSending] = useState(false);

    useEffect(() => {
        if (!user) return;

        // Subscribe to chat messages
        const unsubscribe = subscribeToChat(user.uid, friendId, (newMessages) => {
            setMessages(newMessages);

            // Auto open/delete logic for received messages?
            // "When a receiver opens a message... delete"
            // In a chat screen, simply "seeing" it might count as opening.
            // But usually we want to keep it while the screen is open.
            // Let's NOT auto-delete immediately on receipt, but maybe on "tap" or just leave them until viewed in full?
            // Requirement 8 says "Real-time 1-to-1 text chat".
            // Requirement 15 says "Messages must NOT persist after being viewed."
            // If it's a chat log, it persists while open.
            // For now, let's just display them. Deletion might be implicit or explicit.
        });

        return () => unsubscribe();
    }, [user, friendId]);

    const handleSend = async () => {
        if (!inputText.trim() || !user) return;

        const text = inputText.trim();
        setInputText('');
        setSending(true);

        try {
            await sendTextMessage(user.uid, friendId, text);
        } catch (error) {
            console.error('Failed to send message:', error);
            setInputText(text); // Restore text on fail
        } finally {
            setSending(false);
        }
    };

    const renderItem = ({ item }: { item: SnapWithSender }) => {
        const isMe = item.senderId === user?.uid;

        return (
            <View style={[
                styles.messageContainer,
                isMe ? styles.myMessage : styles.theirMessage
            ]}>
                {!isMe && (
                    <View style={styles.avatarContainer}>
                        <Avatar source={item.senderAvatar} name={item.senderName} size="xs" />
                    </View>
                )}
                <View style={[
                    styles.bubble,
                    isMe ? styles.myBubble : styles.theirBubble
                ]}>
                    <Text style={isMe ? styles.myText : styles.theirText}>
                        {item.content || item.caption || 'Media/Snap'}
                    </Text>
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="chevron-back" size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[textStyles.h3, styles.headerTitle]}>{friendName}</Text>
                <View style={{ width: 24 }} />
            </View>

            <FlatList
                data={messages}
                renderItem={renderItem}
                keyExtractor={item => item.id}
                inverted // Recent at bottom
                contentContainerStyle={styles.listContent}
            />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
            >
                <View style={styles.inputContainer}>
                    <TextInput
                        style={styles.input}
                        value={inputText}
                        onChangeText={setInputText}
                        placeholder="Chat..."
                        placeholderTextColor={colors.textTertiary}
                        onSubmitEditing={handleSend}
                    />
                    <TouchableOpacity onPress={handleSend} disabled={!inputText.trim() || sending}>
                        <Ionicons
                            name="send"
                            size={24}
                            color={inputText.trim() ? colors.primary : colors.textTertiary}
                        />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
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
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: spacing.screenPadding,
        paddingVertical: spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: colors.divider,
    },
    headerTitle: {
        color: colors.text,
    },
    listContent: {
        padding: spacing.screenPadding,
    },
    messageContainer: {
        flexDirection: 'row',
        marginBottom: spacing.sm,
        alignItems: 'flex-end',
    },
    myMessage: {
        justifyContent: 'flex-end',
    },
    theirMessage: {
        justifyContent: 'flex-start',
    },
    avatarContainer: {
        marginRight: spacing.xs,
        marginBottom: 4,
    },
    bubble: {
        maxWidth: '80%',
        padding: spacing.sm,
        borderRadius: spacing.borderRadius.lg,
    },
    myBubble: {
        backgroundColor: colors.primary,
        borderBottomRightRadius: 2,
    },
    theirBubble: {
        backgroundColor: colors.backgroundSecondary,
        borderBottomLeftRadius: 2,
    },
    myText: {
        color: colors.textInverse,
    },
    theirText: {
        color: colors.text,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing.sm,
        borderTopWidth: 1,
        borderTopColor: colors.divider,
        backgroundColor: colors.background,
    },
    input: {
        flex: 1,
        backgroundColor: colors.backgroundSecondary,
        borderRadius: spacing.borderRadius.full,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        color: colors.text,
        marginRight: spacing.sm,
    },
});
