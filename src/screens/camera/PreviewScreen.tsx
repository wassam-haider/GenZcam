import React, { useState } from 'react';
import { View, Image, StyleSheet, TouchableOpacity, Text, Dimensions, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Video, ResizeMode } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { textStyles } from '../../theme/typography';
import { Button } from '../../components/common/Button';

type PreviewScreenRouteProp = RouteProp<{
    Preview: {
        mediaType: 'image' | 'video';
        uri: string;
    };
}, 'Preview'>;

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function PreviewScreen() {
    const navigation = useNavigation();
    const route = useRoute<PreviewScreenRouteProp>();
    const { mediaType, uri } = route.params;
    const [caption, setCaption] = useState('');
    const [showCaptionInput, setShowCaptionInput] = useState(false);

    // We assume 'SendTo' screen exists in the stack
    const handleSend = () => {
        (navigation.navigate as any)('SendTo', {
            mediaType,
            uri,
            caption: caption.trim() ? caption : undefined,
        });
    };

    const handleRetake = () => {
        // Ideally delete temp file here if needed
        navigation.goBack();
    };

    return (
        <View style={styles.container}>
            {mediaType === 'image' ? (
                <Image source={{ uri }} style={styles.media} resizeMode="cover" />
            ) : (
                <Video
                    source={{ uri }}
                    style={styles.media}
                    resizeMode={ResizeMode.COVER}
                    isLooping
                    shouldPlay
                    isMuted={false}
                />
            )}

            {/* Overlays */}
            <SafeAreaView style={styles.overlay}>
                <View style={styles.topControls}>
                    <TouchableOpacity onPress={handleRetake} style={styles.iconButton}>
                        <Ionicons name="close" size={32} color={colors.white} />
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => setShowCaptionInput(!showCaptionInput)}
                        style={styles.iconButton}
                    >
                        <Ionicons name="text" size={32} color={colors.white} />
                    </TouchableOpacity>
                </View>

                {/* Caption Display (if not editing) */}
                {caption && !showCaptionInput && (
                    <View style={styles.captionContainer}>
                        <Text style={styles.captionText}>{caption}</Text>
                    </View>
                )}

                {/* Caption Input */}
                {showCaptionInput && (
                    <View style={styles.captionInputContainer}>
                        <TextInput
                            style={styles.captionInput}
                            value={caption}
                            onChangeText={setCaption}
                            placeholder="Add a caption..."
                            placeholderTextColor={colors.white}
                            autoFocus
                            multiline
                            onBlur={() => setShowCaptionInput(false)}
                        />
                    </View>
                )}

                <View style={styles.bottomControls}>
                    <Button
                        title="Send To"
                        onPress={handleSend}
                        rightIcon={<Ionicons name="send" size={20} color={colors.textInverse} />}
                        style={styles.sendButton}
                    />
                </View>
            </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.black,
    },
    media: {
        width: SCREEN_WIDTH,
        height: SCREEN_HEIGHT,
        position: 'absolute',
    },
    overlay: {
        flex: 1,
        justifyContent: 'space-between',
    },
    topControls: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: spacing.md,
        paddingTop: spacing.sm,
    },
    iconButton: {
        padding: spacing.sm,
        backgroundColor: 'rgba(0,0,0,0.3)',
        borderRadius: spacing.borderRadius.full,
    },
    captionContainer: {
        backgroundColor: 'rgba(0,0,0,0.5)',
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.lg,
        width: '100%',
        alignItems: 'center',
        position: 'absolute',
        top: SCREEN_HEIGHT / 2,
    },
    captionText: {
        color: colors.white,
        fontSize: 18,
        textAlign: 'center',
    },
    captionInputContainer: {
        backgroundColor: 'rgba(0,0,0,0.7)',
        paddingVertical: spacing.md,
        width: '100%',
        position: 'absolute',
        top: SCREEN_HEIGHT / 2,
    },
    captionInput: {
        color: colors.white,
        fontSize: 18,
        textAlign: 'center',
        paddingHorizontal: spacing.lg,
    },
    bottomControls: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        padding: spacing.lg,
    },
    sendButton: {
        minWidth: 120,
        backgroundColor: colors.primary,
    },
});
