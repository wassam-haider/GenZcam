import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity, Share } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { textStyles } from '../../theme/typography';
import { Button } from '../../components/common/Button';
import { Avatar } from '../../components/common/Avatar';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useAuth } from '../../contexts/AuthContext';
import { getUserProfile, uploadAvatar, deleteAvatar } from '../../services/userService';
import { getSnapScore } from '../../services/supabaseService';
import { logoutUser } from '../../services/authService';
import { UserProfile } from '../../types';

export default function ProfileScreen() {
    const { user } = useAuth();
    const navigation = useNavigation();
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [snapScore, setSnapScore] = useState(0);

    useEffect(() => {
        fetchProfile();
        if (user) {
            getSnapScore(user.uid).then(setSnapScore);
        }
    }, [user]);

    const fetchProfile = async () => {
        if (!user) return;
        try {
            const userProfile = await getUserProfile(user.uid);
            setProfile(userProfile);
        } catch (error) {
            console.error('Error fetching profile:', error);
        } finally {
            setLoading(false);
        }
    };
    // ... (rest of component) ...
    // ... inside return ...
    <View style={styles.statItem}>
        <Text style={[textStyles.h3, styles.statValue]}>{snapScore}</Text>
        <Text style={[textStyles.caption, styles.statLabel]}>Snaps</Text>
    </View>

    const handlePickImage = async () => {
        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (permissionResult.granted === false) {
            Alert.alert('Permission to access camera roll is required!');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        if (!result.canceled && result.assets && result.assets.length > 0) {
            handleUploadAvatar(result.assets[0].uri);
        }
    };

    const handleUploadAvatar = async (uri: string) => {
        if (!user) return;
        setUploading(true);
        try {
            const downloadURL = await uploadAvatar(user.uid, uri);
            setProfile(prev => prev ? { ...prev, avatarUrl: downloadURL } : null);
            Alert.alert('Success', 'Profile picture updated successfully');
        } catch (error) {
            Alert.alert('Error', 'Failed to upload profile picture');
            console.error(error);
        } finally {
            setUploading(false);
        }
    };

    const handleLogout = async () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await logoutUser();
                        } catch (error) {
                            console.error(error);
                        }
                    }
                },
            ]
        );
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.loadingContainer}>
                <LoadingSpinner />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.header}>
                    <Text style={[textStyles.h2, styles.title]}>Profile</Text>
                    <TouchableOpacity
                        style={styles.settingsButton}
                        onPress={() => { /* Navigate to Settings */ }}
                    >
                        <Ionicons name="settings-outline" size={24} color={colors.text} />
                    </TouchableOpacity>
                </View>

                <View style={styles.profileHeader}>
                    <TouchableOpacity onPress={handlePickImage} disabled={uploading}>
                        <Avatar
                            source={profile?.avatarUrl}
                            name={profile?.displayName}
                            size="2xl"
                        />
                        <View style={styles.editBadge}>
                            <Ionicons name="camera" size={16} color={colors.textInverse} />
                        </View>
                    </TouchableOpacity>
                    {uploading && <LoadingSpinner size="small" style={styles.uploadSpinner} />}

                    <Text style={[textStyles.h2, styles.name]}>
                        {profile?.displayName || user?.displayName || 'User'}
                    </Text>
                    <Text style={[textStyles.body, styles.email]}>
                        {profile?.email || user?.email}
                    </Text>
                </View>

                <View style={styles.statsContainer}>
                    <View style={styles.statItem}>
                        <Text style={[textStyles.h3, styles.statValue]}>
                            {profile?.friends?.length || 0}
                        </Text>
                        <Text style={[textStyles.caption, styles.statLabel]}>Friends</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        {/* Placeholder for "Snap Score" or similar metric */}
                        <Text style={[textStyles.h3, styles.statValue]}>0</Text>
                        <Text style={[textStyles.caption, styles.statLabel]}>Snaps</Text>
                    </View>
                </View>

                <View style={styles.actionsContainer}>
                    {/* Future feature: Edit Profile Info */}
                    <Button
                        title="Edit Profile"
                        variant="secondary"
                        onPress={() => {
                            if (profile) {
                                (navigation as any).navigate('EditProfile', { profile });
                            }
                        }}
                        style={styles.actionButton}
                        leftIcon={<Ionicons name="pencil" size={20} color={colors.text} />}
                    />

                    <Button
                        title="Share Profile"
                        variant="secondary"
                        onPress={async () => {
                            try {
                                await Share.share({
                                    message: `Check out my profile on GenzCam! My email is ${profile?.email || user?.email}`,
                                    url: 'https://genzcam.app', // Placeholder URL
                                });
                            } catch (error: any) {
                                Alert.alert('Error', error.message);
                            }
                        }}
                        style={styles.actionButton}
                        leftIcon={<Ionicons name="share-social" size={20} color={colors.text} />}
                    />

                    <Button
                        title="Log Out"
                        variant="danger"
                        onPress={handleLogout}
                        style={[styles.actionButton, styles.logoutButton]}
                        leftIcon={<Ionicons name="log-out-outline" size={20} color={colors.white} />}
                    />
                </View>
            </ScrollView>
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
    scrollContent: {
        padding: spacing.screenPadding,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing['3xl'],
    },
    title: {
        color: colors.text,
    },
    settingsButton: {
        padding: spacing.xs,
    },
    profileHeader: {
        alignItems: 'center',
        marginBottom: spacing['4xl'],
    },
    editBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: colors.primary,
        padding: spacing.xs,
        borderRadius: spacing.borderRadius.full,
        borderWidth: 2,
        borderColor: colors.background,
    },
    uploadSpinner: {
        marginTop: spacing.sm,
    },
    name: {
        color: colors.text,
        marginTop: spacing.md,
        marginBottom: spacing.xs,
    },
    email: {
        color: colors.textSecondary,
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        backgroundColor: colors.backgroundSecondary,
        borderRadius: spacing.borderRadius.lg,
        padding: spacing.md,
        marginBottom: spacing['4xl'],
    },
    statItem: {
        alignItems: 'center',
        flex: 1,
    },
    statDivider: {
        width: 1,
        backgroundColor: colors.divider,
    },
    statValue: {
        color: colors.primary,
    },
    statLabel: {
        color: colors.textSecondary,
    },
    actionsContainer: {
        gap: spacing.md,
    },
    actionButton: {
        justifyContent: 'flex-start',
        paddingHorizontal: spacing.lg,
    },
    logoutButton: {
        marginTop: spacing.xl,
    },
});
