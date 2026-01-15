import React from 'react';
import {
    TouchableOpacity,
    Text,
    StyleSheet,
    ActivityIndicator,
    ViewStyle,
    TextStyle,
    TouchableOpacityProps,
    StyleProp,
} from 'react-native';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { textStyles } from '../../theme/typography';

interface ButtonProps extends TouchableOpacityProps {
    title: string;
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline';
    size?: 'sm' | 'md' | 'lg';
    loading?: boolean;
    disabled?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
    style?: StyleProp<ViewStyle>;
    textStyle?: TextStyle;
}

export const Button: React.FC<ButtonProps> = ({
    title,
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    leftIcon,
    rightIcon,
    style,
    textStyle,
    ...props
}) => {
    const getBackgroundColor = () => {
        if (disabled) return colors.buttonDisabled;
        switch (variant) {
            case 'primary':
                return colors.buttonPrimary;
            case 'secondary':
                return colors.buttonSecondary;
            case 'danger':
                return colors.buttonDanger;
            case 'outline':
            case 'ghost':
                return 'transparent';
            default:
                return colors.buttonPrimary;
        }
    };

    const getTextColor = () => {
        if (disabled) return colors.textSecondary;
        switch (variant) {
            case 'primary':
                return colors.textInverse; // Black text on yellow button
            case 'secondary':
            case 'ghost':
            case 'outline':
                return colors.text;
            case 'danger':
                return colors.white;
            default:
                return colors.textInverse;
        }
    };

    const getBorderColor = () => {
        if (variant === 'outline') {
            return disabled ? colors.buttonDisabled : colors.text;
        }
        return 'transparent';
    };

    const getHeight = () => {
        switch (size) {
            case 'sm':
                return spacing.buttonHeight.sm;
            case 'lg':
                return spacing.buttonHeight.lg;
            default:
                return spacing.buttonHeight.md;
        }
    };

    return (
        <TouchableOpacity
            style={[
                styles.container,
                {
                    backgroundColor: getBackgroundColor(),
                    height: getHeight(),
                    borderColor: getBorderColor(),
                    borderWidth: variant === 'outline' ? 1 : 0,
                },
                style,
            ]}
            disabled={disabled || loading}
            activeOpacity={0.7}
            {...props}
        >
            {loading ? (
                <ActivityIndicator color={getTextColor()} />
            ) : (
                <>
                    {leftIcon && <React.Fragment>{leftIcon}</React.Fragment>}
                    <Text
                        style={[
                            styles.text,
                            textStyles.button,
                            { color: getTextColor(), marginLeft: leftIcon ? spacing.sm : 0, marginRight: rightIcon ? spacing.sm : 0 },
                            textStyle,
                        ]}
                    >
                        {title}
                    </Text>
                    {rightIcon && <React.Fragment>{rightIcon}</React.Fragment>}
                </>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: spacing.borderRadius.full,
        paddingHorizontal: spacing.lg,
    },
    text: {
        textAlign: 'center',
    },
});
