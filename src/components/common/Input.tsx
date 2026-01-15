import React, { useState } from 'react';
import {
    TextInput,
    View,
    Text,
    StyleSheet,
    TextInputProps,
    TouchableOpacity,
    ViewStyle,
} from 'react-native';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { textStyles } from '../../theme/typography';
import { Ionicons } from '@expo/vector-icons';

interface InputProps extends TextInputProps {
    label?: string;
    error?: string;
    containerStyle?: ViewStyle;
    isPassword?: boolean;
    leftIcon?: keyof typeof Ionicons.glyphMap;
}

export const Input: React.FC<InputProps> = ({
    label,
    error,
    containerStyle,
    isPassword = false,
    leftIcon,
    onFocus,
    onBlur,
    ...props
}) => {
    const [isFocused, setIsFocused] = useState(false);
    const [secureTextEntry, setSecureTextEntry] = useState(isPassword);

    const handleFocus = (e: any) => {
        setIsFocused(true);
        onFocus?.(e);
    };

    const handleBlur = (e: any) => {
        setIsFocused(false);
        onBlur?.(e);
    };

    const toggleSecureEntry = () => {
        setSecureTextEntry(!secureTextEntry);
    };

    return (
        <View style={[styles.container, containerStyle]}>
            {label && <Text style={styles.label}>{label}</Text>}

            <View
                style={[
                    styles.inputContainer,
                    {
                        borderColor: error
                            ? colors.error
                            : isFocused
                                ? colors.inputBorderFocus
                                : colors.inputBorder,
                    },
                ]}
            >
                {leftIcon && (
                    <Ionicons
                        name={leftIcon}
                        size={20}
                        color={colors.textSecondary}
                        style={styles.leftIcon}
                    />
                )}

                <TextInput
                    style={styles.input}
                    placeholderTextColor={colors.inputPlaceholder}
                    secureTextEntry={secureTextEntry}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    {...props}
                />

                {isPassword && (
                    <TouchableOpacity onPress={toggleSecureEntry} style={styles.rightIcon}>
                        <Ionicons
                            name={secureTextEntry ? 'eye-off' : 'eye'}
                            size={20}
                            color={colors.textSecondary}
                        />
                    </TouchableOpacity>
                )}
            </View>

            {error && <Text style={styles.errorText}>{error}</Text>}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: spacing.md,
    },
    label: {
        ...textStyles.label,
        color: colors.textSecondary,
        marginBottom: spacing.xs,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.inputBackground,
        borderWidth: 1,
        borderRadius: spacing.borderRadius.lg,
        height: spacing.inputHeight.md,
        paddingHorizontal: spacing.md,
    },
    input: {
        flex: 1,
        color: colors.text,
        ...textStyles.body,
        height: '100%',
    },
    leftIcon: {
        marginRight: spacing.sm,
    },
    rightIcon: {
        padding: spacing.xs,
    },
    errorText: {
        ...textStyles.caption,
        color: colors.error,
        marginTop: spacing.xs,
    },
});
