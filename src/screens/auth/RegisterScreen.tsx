import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { textStyles } from '../../theme/typography';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { registerUser } from '../../services/authService';
import { validateEmail, validatePassword, validateDisplayName, validateConfirmPassword } from '../../utils/validation';

type AuthStackParamList = {
    Login: undefined;
    Register: undefined;
};

type RegisterScreenNavigationProp = StackNavigationProp<AuthStackParamList, 'Register'>;

export default function RegisterScreen() {
    const navigation = useNavigation<RegisterScreenNavigationProp>();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [displayName, setDisplayName] = useState('');
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<{
        email?: string;
        password?: string;
        confirmPassword?: string;
        displayName?: string;
    }>({});

    const handleRegister = async () => {
        // Validate inputs
        const emailValidation = validateEmail(email);
        const passwordValidation = validatePassword(password);
        const confirmPasswordValidation = validateConfirmPassword(password, confirmPassword);
        const displayNameValidation = validateDisplayName(displayName);

        if (
            !emailValidation.isValid ||
            !passwordValidation.isValid ||
            !confirmPasswordValidation.isValid ||
            !displayNameValidation.isValid
        ) {
            setErrors({
                email: emailValidation.error,
                password: passwordValidation.error,
                confirmPassword: confirmPasswordValidation.error,
                displayName: displayNameValidation.error,
            });
            return;
        }

        setErrors({});
        setLoading(true);

        try {
            await registerUser(email, password, displayName);
            // Navigation handled by auth listener
        } catch (error: any) {
            Alert.alert('Registration Failed', error.message);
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
                        <Text style={[textStyles.h2, styles.title]}>Create Account</Text>
                        <Text style={[textStyles.body, styles.subtitle]}>
                            Sign up to connect with friends
                        </Text>
                    </View>

                    <View style={styles.form}>
                        <Input
                            label="Display Name"
                            placeholder="Your name"
                            value={displayName}
                            onChangeText={setDisplayName}
                            error={errors.displayName}
                            leftIcon="person"
                        />

                        <Input
                            label="Email"
                            placeholder="Enter your email"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            error={errors.email}
                            leftIcon="mail"
                        />

                        <Input
                            label="Password"
                            placeholder="Create a password"
                            value={password}
                            onChangeText={setPassword}
                            isPassword
                            error={errors.password}
                            leftIcon="lock-closed"
                        />

                        <Input
                            label="Confirm Password"
                            placeholder="Confirm your password"
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            isPassword
                            error={errors.confirmPassword}
                            leftIcon="lock-closed"
                        />

                        <Button
                            title="Sign Up"
                            onPress={handleRegister}
                            loading={loading}
                            style={styles.registerButton}
                        />
                    </View>

                    <View style={styles.footer}>
                        <Text style={[textStyles.body, styles.footerText]}>
                            Already have an account?
                        </Text>
                        <Button
                            title="Log In"
                            variant="ghost"
                            onPress={() => navigation.navigate('Login')}
                            style={styles.loginButton}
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
    },
    form: {
        marginBottom: spacing['3xl'],
    },
    registerButton: {
        marginTop: spacing.md,
    },
    footer: {
        alignItems: 'center',
    },
    footerText: {
        color: colors.textSecondary,
        marginBottom: spacing.sm,
    },
    loginButton: {
        marginTop: spacing.xs,
    },
});
