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
import { loginUser } from '../../services/authService';
import { validateEmail, validatePassword } from '../../utils/validation';

// Define navigation types inline or import from separate file
type AuthStackParamList = {
    Login: undefined;
    Register: undefined;
    ForgotPassword: undefined;
};

type LoginScreenNavigationProp = StackNavigationProp<AuthStackParamList, 'Login'>;

export default function LoginScreen() {
    const navigation = useNavigation<LoginScreenNavigationProp>();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

    const handleLogin = async () => {
        // Validate inputs
        const emailValidation = validateEmail(email);
        const passwordValidation = validatePassword(password);

        if (!emailValidation.isValid || !passwordValidation.isValid) {
            setErrors({
                email: emailValidation.error,
                password: passwordValidation.error,
            });
            return;
        }

        setErrors({});
        setLoading(true);

        try {
            await loginUser(email, password);
            // Navigation will be handled by the auth listener in RootNavigator
        } catch (error: any) {
            Alert.alert('Login Failed', error.message);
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
                        <Text style={[textStyles.h1, styles.title]}>GenzCam</Text>
                        <Text style={[textStyles.bodyLarge, styles.subtitle]}>
                            Log in to start snapping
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
                            error={errors.email}
                            leftIcon="mail"
                        />

                        <Input
                            label="Password"
                            placeholder="Enter your password"
                            value={password}
                            onChangeText={setPassword}
                            isPassword
                            error={errors.password}
                            leftIcon="lock-closed"
                        />

                        <Button
                            title="Log In"
                            onPress={handleLogin}
                            loading={loading}
                            style={styles.loginButton}
                        />

                        <Button
                            title="Forgot Password?"
                            variant="ghost"
                            onPress={() => navigation.navigate('ForgotPassword')}
                            style={styles.forgotButton}
                        />
                    </View>

                    <View style={styles.footer}>
                        <Text style={[textStyles.body, styles.footerText]}>
                            New to GenzCam?
                        </Text>
                        <Button
                            title="Sign Up"
                            variant="secondary"
                            onPress={() => navigation.navigate('Register')}
                            style={styles.signupButton}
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
        marginBottom: spacing['4xl'],
    },
    title: {
        color: colors.primary,
        marginBottom: spacing.sm,
    },
    subtitle: {
        color: colors.textSecondary,
    },
    form: {
        marginBottom: spacing['4xl'],
    },
    loginButton: {
        marginTop: spacing.md,
    },
    forgotButton: {
        marginTop: spacing.sm,
    },
    footer: {
        alignItems: 'center',
    },
    footerText: {
        color: colors.textSecondary,
        marginBottom: spacing.md,
    },
    signupButton: {
        width: '100%',
    },
});
