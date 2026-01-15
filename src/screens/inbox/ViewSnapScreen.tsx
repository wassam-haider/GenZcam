import React, { useState, useEffect, useRef } from 'react';
import { View, Image, Text, StyleSheet, TouchableOpacity, Dimensions, Animated, Easing } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Video, ResizeMode } from 'expo-av';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { getSnap, markSnapAsOpened, deleteSnap } from '../../services/supabaseService';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Snap } from '../../types';

type InboxStackParamList = {
    InboxRoot: undefined;
    ViewSnap: { snapId: string };
};

type ViewSnapScreenRouteProp = RouteProp<InboxStackParamList, 'ViewSnap'>;

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function ViewSnapScreen() {
    const navigation = useNavigation();
    const route = useRoute<ViewSnapScreenRouteProp>();
    const { snapId } = route.params;

    const [snap, setSnap] = useState<Snap | null>(null);
    const [loading, setLoading] = useState(true);
    const [timeLeft, setTimeLeft] = useState(0);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        fetchSnap();
    }, [snapId]);

    const fetchSnap = async () => {
        try {
            const snapData = await getSnap(snapId);
            if (snapData) {
                setSnap(snapData);
                setTimeLeft(snapData.duration);

                // Mark as opened immediately when loaded
                await markSnapAsOpened(snapId);
            } else {
                // Snap not found or expired
                navigation.goBack();
            }
        } catch (error) {
            console.error('Error fetching snap:', error);
            navigation.goBack();
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!loading && snap && timeLeft > 0) {
            timerRef.current = setInterval(() => {
                setTimeLeft((prev) => {
                    if (prev <= 1) {
                        handleSnapFinished();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [loading, snap]);

    const [showExplosion, setShowExplosion] = useState(false);
    const scaleAnim = useRef(new Animated.Value(0)).current;

    const handleSnapFinished = async () => {
        if (timerRef.current) clearInterval(timerRef.current);

        // Show explosion
        setShowExplosion(true);

        // Animate explosion
        Animated.sequence([
            Animated.spring(scaleAnim, {
                toValue: 1.2,
                friction: 2,
                tension: 100,
                useNativeDriver: true,
            }),
            Animated.timing(scaleAnim, {
                toValue: 1,
                duration: 200,
                useNativeDriver: true,
            })
        ]).start();

        // Wait for explosion effect (e.g. 1.5s) before deleting and going back
        setTimeout(async () => {
            try {
                // Background delete
                deleteSnap(snapId);
                navigation.goBack();
            } catch (error) {
                console.error('Error finishing snap:', error);
                navigation.goBack();
            }
        }, 1500);
    };

    const handleTap = () => {
        if (!showExplosion) {
            handleSnapFinished();
        }
    };

    if (loading || !snap) {
        return (
            <View style={styles.loadingContainer}>
                <LoadingSpinner />
            </View>
        );
    }

    if (showExplosion) {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <Animated.Image
                    source={require('../../../assets/boom.png')}
                    style={{
                        width: SCREEN_WIDTH * 0.8,
                        height: SCREEN_WIDTH * 0.8,
                        transform: [{ scale: scaleAnim }]
                    }}
                    resizeMode="contain"
                />
                <Text style={{ color: 'yellow', fontSize: 32, fontWeight: 'bold', marginTop: 20 }}>SNAP DELETED!</Text>
            </View>
        );
    }

    return (
        <TouchableOpacity style={styles.container} activeOpacity={1} onPress={handleTap}>
            {snap.mediaType === 'image' ? (
                <Image source={{ uri: snap.mediaUrl }} style={styles.media} resizeMode="cover" />
            ) : snap.mediaType === 'video' ? (
                <Video
                    source={{ uri: snap.mediaUrl }}
                    style={styles.media}
                    resizeMode={ResizeMode.COVER}
                    shouldPlay
                    isLooping={false}
                    onPlaybackStatusUpdate={(status) => {
                        if (status.isLoaded && status.didJustFinish) {
                            handleSnapFinished();
                        }
                    }}
                />
            ) : (
                <View style={[styles.media, { backgroundColor: '#007AFF', justifyContent: 'center', alignItems: 'center' }]}>
                    <Text style={{ color: 'white', fontSize: 24, padding: 40, textAlign: 'center' }}>{snap.content || snap.caption}</Text>
                </View>
            )}

            <SafeAreaView style={styles.overlay}>
                <View style={styles.header}>
                    <View style={styles.timerContainer}>
                        <Text style={styles.timerText}>{timeLeft}</Text>
                    </View>
                </View>

                {snap.caption && (
                    <View style={styles.captionContainer}>
                        <Text style={styles.captionText}>{snap.caption}</Text>
                    </View>
                )}
            </SafeAreaView>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.black,
    },
    loadingContainer: {
        flex: 1,
        backgroundColor: colors.black,
        justifyContent: 'center',
        alignItems: 'center',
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
    header: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        padding: spacing.md,
    },
    timerContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: colors.white,
    },
    timerText: {
        color: colors.white,
        fontWeight: 'bold',
        fontSize: 16,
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
});
