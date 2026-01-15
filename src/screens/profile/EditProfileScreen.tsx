import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { textStyles } from '../../theme/typography';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { useAuth } from '../../contexts/AuthContext';
import { updateUserProfile } from '../../services/userService';
import { UserProfile } from '../../types';

export default function EditProfileScreen() {
    const { user } = useAuth();
    const navigation = useNavigation();
    const route = useRoute();
    const { profile } = route.params as { profile: UserProfile };

    const [displayName, setDisplayName] = useState(profile.displayName);
    const [loading, setLoading] = useState(false);

    const handleSave = async () => {
        if (!user) return;
        if (!displayName.trim()) {
            Alert.alert('Error', 'Display name cannot be empty');
            return;
        }

        setLoading(true);
        try {
            await updateUserProfile(user.uid, { displayName });
            Alert.alert('Success', 'Profile updated successfully');
            navigation.goBack();
        } catch (error) {
            Alert.alert('Error', 'Failed to update profile');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <View style={styles.header}>
                    <Button
                        title=""
                        variant="ghost"
                        onPress={() => navigation.goBack()}
                        leftIcon={<Ionicons name="chevron-back" size={24} color={colors.text} />}
                        style={styles.backButton}
                    />
                    <Text style={[textStyles.h2, styles.title]}>Edit Profile</Text>
                    <View style={styles.headerRight} />
                </View>

                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <View style={styles.form}>
                        <Text style={[textStyles.caption, styles.label]}>DISPLAY NAME</Text>
                        <Input
                            placeholder="Display Name"
                            value={displayName}
                            onChangeText={setDisplayName}
                            autoFocus
                        />

                        <Text style={[textStyles.caption, styles.infoText]}>
                            This is how your friends will see you on GenzCam.
                        </Text>

                        <Button
                            title="Save Changes"
                            onPress={handleSave}
                            loading={loading}
                            style={styles.saveButton}
                        />
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    keyboardView: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
        height: 60,
    },
    backButton: {
        width: 40,
        height: 40,
        paddingHorizontal: 0,
    },
    title: {
        color: colors.text,
    },
    headerRight: {
        width: 40,
    },
    scrollContent: {
        padding: spacing.screenPadding,
    },
    form: {
        gap: spacing.md,
    },
    label: {
        color: colors.textSecondary,
        marginLeft: spacing.xs,
        fontWeight: 'bold',
    },
    infoText: {
        color: colors.textSecondary,
        marginLeft: spacing.xs,
        marginTop: -spacing.xs,
    },
    saveButton: {
        marginTop: spacing.xl,
    },
});
