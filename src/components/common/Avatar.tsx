import React from 'react';
import { View, Text, Image, StyleSheet, ViewStyle, ImageStyle } from 'react-native';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { textStyles } from '../../theme/typography';

interface AvatarProps {
    source?: string; // URL
    name?: string; // For initials
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
    style?: ImageStyle;
}

export const Avatar: React.FC<AvatarProps> = ({
    source,
    name,
    size = 'md',
    style,
}) => {
    const getSize = () => {
        return spacing.avatarSize[size];
    };

    const getFontSize = () => {
        switch (size) {
            case 'xs': return 10;
            case 'sm': return 12;
            case 'md': return 16;
            case 'lg': return 24;
            case 'xl': return 32;
            case '2xl': return 40;
            default: return 16;
        }
    };

    const getInitials = () => {
        if (!name) return '?';
        const parts = name.trim().split(' ');
        if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
        return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
    };

    const dimension = getSize();

    if (source) {
        return (
            <Image
                source={{ uri: source }}
                style={[
                    styles.image,
                    { width: dimension, height: dimension, borderRadius: dimension / 2 },
                    style,
                ]}
            />
        );
    }

    return (
        <View
            style={[
                styles.container,
                {
                    width: dimension,
                    height: dimension,
                    borderRadius: dimension / 2,
                    backgroundColor: colors.backgroundTertiary, // Default background for avatar placeholder
                },
                style,
            ]}
        >
            <Text
                style={[
                    textStyles.body,
                    {
                        fontSize: getFontSize(),
                        color: colors.textSecondary,
                        fontWeight: 'bold',
                    },
                ]}
            >
                {getInitials()}
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.border,
    },
    image: {
        resizeMode: 'cover',
    },
});
