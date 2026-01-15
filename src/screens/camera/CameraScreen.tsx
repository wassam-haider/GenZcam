import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Platform } from 'react-native';
import { CameraView, useCameraPermissions, useMicrophonePermissions, CameraType, FlashMode } from 'expo-camera';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

export default function CameraScreen() {
    const [cameraPermission, requestCameraPermission] = useCameraPermissions();
    const [micPermission, requestMicPermission] = useMicrophonePermissions();

    const [facing, setFacing] = useState<CameraType>('back');
    const [flash, setFlash] = useState<FlashMode>('off');
    const [mode, setMode] = useState<'picture' | 'video'>('picture');
    const [isRecording, setIsRecording] = useState(false);
    const [recordingRequest, setRecordingRequest] = useState(false);

    const cameraRef = useRef<CameraView>(null);
    const navigation = useNavigation();
    const isFocused = useIsFocused();

    useEffect(() => {
        // Trigger recording when mode switches to video and request is active
        if (mode === 'video' && recordingRequest && cameraRef.current) {
            (async () => {
                try {
                    setIsRecording(true);
                    const video = await cameraRef.current?.recordAsync({
                        maxDuration: 5,
                    });

                    if (video) {
                        (navigation.navigate as any)('Preview', {
                            mediaType: 'video',
                            uri: video.uri
                        });
                    }
                } catch (error) {
                    console.error('Failed to record video:', error);
                } finally {
                    setIsRecording(false);
                    setRecordingRequest(false);
                    setMode('picture'); // Switch back to picture mode
                }
            })();
        }
    }, [mode, recordingRequest]);

    if (!cameraPermission || !micPermission) {
        // Permissions are still loading
        return <View style={styles.container} />;
    }

    if (!cameraPermission.granted || !micPermission.granted) {
        // Permissions are not granted yet
        return (
            <View style={styles.container}>
                <SafeAreaView style={styles.permissionContainer}>
                    <Text style={styles.permissionText}>We need your permission to access the camera and microphone</Text>
                    <TouchableOpacity
                        style={styles.permissionButton}
                        onPress={async () => {
                            await requestCameraPermission();
                            await requestMicPermission();
                        }}
                    >
                        <Text style={styles.permissionButtonText}>Grant Permissions</Text>
                    </TouchableOpacity>
                </SafeAreaView>
            </View>
        );
    }

    const toggleCameraFacing = () => {
        setFacing(current => (current === 'back' ? 'front' : 'back'));
    };

    const toggleFlash = () => {
        // Cycles through: off -> on -> auto
        setFlash(current => {
            if (current === 'off') return 'on';
            if (current === 'on') return 'auto';
            return 'off';
        });
    };

    const getFlashIcon = () => {
        switch (flash) {
            case 'on': return 'flash';
            case 'auto': return 'flash-outline'; // Or custom auto icon
            default: return 'flash-off';
        }
    };

    const takePicture = async () => {
        if (cameraRef.current && mode === 'picture') {
            try {
                const photo = await cameraRef.current.takePictureAsync({
                    quality: 0.8,
                    skipProcessing: true, // Faster capture
                });

                if (photo) {
                    (navigation.navigate as any)('Preview', {
                        mediaType: 'image',
                        uri: photo.uri
                    });
                }
            } catch (error) {
                console.error('Failed to take picture:', error);
                Alert.alert('Error', 'Failed to take picture');
            }
        }
    };

    const startRecording = () => {
        setRecordingRequest(true);
        setMode('video');
    };

    const stopRecording = () => {
        if (cameraRef.current && isRecording) {
            cameraRef.current.stopRecording();
            // Cleanup happens in the effect's async block after recordAsync resolves
        } else {
            // If we didn't start recording yet (short press), cancel request
            setRecordingRequest(false);
            setMode('picture');
        }
    };

    // Only render camera when focused to avoid performance issues
    if (!isFocused) {
        return <View style={styles.container} />;
    }

    return (
        <View style={styles.container}>
            <CameraView
                style={styles.camera}
                facing={facing}
                flash={flash}
                ref={cameraRef}
                mode={mode} // Dynamic mode
            />
            <SafeAreaView style={styles.uiContainer}>
                <View style={styles.topControls}>
                    <TouchableOpacity style={styles.controlButton} onPress={() => navigation.navigate('Profile' as never)}>
                        <Ionicons name="person-circle" size={32} color={colors.white} />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.controlButton} onPress={toggleFlash}>
                        <Ionicons name={getFlashIcon()} size={28} color={flash === 'off' ? colors.white : colors.primary} />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.controlButton} onPress={toggleCameraFacing}>
                        <Ionicons name="camera-reverse" size={28} color={colors.white} />
                    </TouchableOpacity>
                </View>

                <View style={styles.bottomControls}>
                    <TouchableOpacity
                        style={styles.captureButtonOuter}
                        onPress={takePicture}
                        onLongPress={startRecording}
                        onPressOut={stopRecording}
                        delayLongPress={300} // Reduced delay for better responsiveness
                    >
                        <View
                            style={[
                                styles.captureButtonInner,
                                isRecording && styles.recordingButton
                            ]}
                        />
                    </TouchableOpacity>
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
    camera: {
        ...StyleSheet.absoluteFillObject,
    },
    permissionContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing.xl,
    },
    permissionText: {
        color: colors.white,
        fontSize: 18,
        textAlign: 'center',
        marginBottom: spacing.lg,
    },
    permissionButton: {
        backgroundColor: colors.primary,
        paddingHorizontal: spacing.xl,
        paddingVertical: spacing.md,
        borderRadius: spacing.borderRadius.full,
    },
    permissionButtonText: {
        color: colors.textInverse,
        fontWeight: 'bold',
        fontSize: 16,
    },
    uiContainer: {
        flex: 1,
        justifyContent: 'space-between',
        zIndex: 1, // Ensure UI is on top
    },
    topControls: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: spacing.md,
        paddingTop: spacing.sm,
    },
    controlButton: {
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.3)',
        borderRadius: 22,
    },
    bottomControls: {
        alignItems: 'center',
        paddingBottom: spacing['4xl'],
    },
    captureButtonOuter: {
        width: 80,
        height: 80,
        borderRadius: 40,
        borderWidth: 6,
        borderColor: colors.white,
        justifyContent: 'center',
        alignItems: 'center',
    },
    captureButtonInner: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: colors.white,
    },
    recordingButton: {
        width: 30,
        height: 30,
        borderRadius: 4,
        backgroundColor: colors.error,
    },
});
