// Central theme export
export { colors } from './colors';
export { typography, textStyles } from './typography';
export { spacing } from './spacing';

// Theme object combining all design tokens
import { colors } from './colors';
import { typography, textStyles } from './typography';
import { spacing } from './spacing';

export const theme = {
    colors,
    typography,
    textStyles,
    spacing,
};

export type Theme = typeof theme;
