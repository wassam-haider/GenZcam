// Spacing system based on 4px base unit
const BASE_UNIT = 4;

export const spacing = {
    // Base spacing values
    xs: BASE_UNIT, // 4px
    sm: BASE_UNIT * 2, // 8px
    md: BASE_UNIT * 3, // 12px
    lg: BASE_UNIT * 4, // 16px
    xl: BASE_UNIT * 5, // 20px
    '2xl': BASE_UNIT * 6, // 24px
    '3xl': BASE_UNIT * 8, // 32px
    '4xl': BASE_UNIT * 10, // 40px
    '5xl': BASE_UNIT * 12, // 48px
    '6xl': BASE_UNIT * 16, // 64px

    // Specific use cases
    screenPadding: BASE_UNIT * 4, // 16px
    cardPadding: BASE_UNIT * 4, // 16px
    buttonPadding: BASE_UNIT * 3, // 12px
    inputPadding: BASE_UNIT * 3, // 12px

    // Border radius
    borderRadius: {
        none: 0,
        sm: BASE_UNIT, // 4px
        md: BASE_UNIT * 2, // 8px
        lg: BASE_UNIT * 3, // 12px
        xl: BASE_UNIT * 4, // 16px
        '2xl': BASE_UNIT * 6, // 24px
        full: 9999,
    },

    // Icon sizes
    iconSize: {
        xs: BASE_UNIT * 4, // 16px
        sm: BASE_UNIT * 5, // 20px
        md: BASE_UNIT * 6, // 24px
        lg: BASE_UNIT * 8, // 32px
        xl: BASE_UNIT * 10, // 40px
        '2xl': BASE_UNIT * 12, // 48px
    },

    // Avatar sizes
    avatarSize: {
        xs: BASE_UNIT * 6, // 24px
        sm: BASE_UNIT * 8, // 32px
        md: BASE_UNIT * 10, // 40px
        lg: BASE_UNIT * 12, // 48px
        xl: BASE_UNIT * 16, // 64px
        '2xl': BASE_UNIT * 20, // 80px
    },

    // Button heights
    buttonHeight: {
        sm: BASE_UNIT * 8, // 32px
        md: BASE_UNIT * 11, // 44px
        lg: BASE_UNIT * 13, // 52px
    },

    // Input heights
    inputHeight: {
        sm: BASE_UNIT * 8, // 32px
        md: BASE_UNIT * 11, // 44px
        lg: BASE_UNIT * 13, // 52px
    },
};

export type SpacingKey = keyof typeof spacing;
