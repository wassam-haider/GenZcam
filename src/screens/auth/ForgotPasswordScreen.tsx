import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { textStyles } from '../../theme/typography';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { resetPassword } from '../../services/authService';
import { validateEmail } from '../../utils/validation';

export default function ForgotPasswordScreen() {
    const navigation = useNavigation();
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | undefined>(undefined);
    const [success, setSuccess] = useState(false);

    const handleResetPassword = async () => {
        const emailValidation = validateEmail(email);

        if (!emailValidation.isValid) {
            setError(emailValidation.error);
            return;
        }

        setError(undefined);
        setLoading(true);

        try {
            await resetPassword(email);
            setSuccess(true);
            Alert.alert(
                'Email Sent',
                'Check your email for instructions to reset your password.',
                [{ text: 'OK', onPress: () => navigation.goBack() }]
            );
        } catch (error: any) {
            Alert.alert('Error', error.message);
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
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <View style={styles.header}>
                        <Text style={[textStyles.h2, styles.title]}>Reset Password</Text>
                        <Text style={[textStyles.body, styles.subtitle]}>
                            Enter your email to receive reset instructions
                        </Text>
                    </View>

                    <View style={styles.form}>
                        <Input
                            label="Email"
                            placeholder="Enter your email"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            error={error}
                            leftIcon="mail"
                        />

                        <Button
                            title="Send Reset Link"
                            onPress={handleResetPassword}
                            loading={loading}
                            style={styles.resetButton}
                        />
                    </View>

                    <View style={styles.footer}>
                        <Button
                            title="Back to Login"
                            variant="ghost"
                            onPress={() => navigation.goBack()}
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
    scrollContent: {
        flexGrow: 1,
        padding: spacing.screenPadding,
        justifyContent: 'center',
    },
    header: {
        alignItems: 'center',
        marginBottom: spacing['3xl'],
    },
    title: {
        color: colors.primary,
        marginBottom: spacing.sm,
    },
    subtitle: {
        color: colors.textSecondary,
        textAlign: 'center',
    },
    form: {
        marginBottom: spacing['3xl'],
    },
    resetButton: {
        marginTop: spacing.md,
    },
    footer: {
        alignItems: 'center',
    },
});
