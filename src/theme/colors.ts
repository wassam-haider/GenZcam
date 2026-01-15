// Color palette inspired by Snapchat with vibrant yellows and blacks
export const colors = {
  // Primary colors
  primary: '#FFFC00', // Snapchat yellow
  primaryDark: '#F7D000',
  primaryLight: '#FFFF99',
  
  // Background colors
  background: '#000000',
  backgroundSecondary: '#1A1A1A',
  backgroundTertiary: '#2A2A2A',
  
  // Text colors
  text: '#FFFFFF',
  textSecondary: '#B3B3B3',
  textTertiary: '#666666',
  textInverse: '#000000',
  
  // Accent colors
  accent: '#00C3FF', // Bright blue for notifications
  accentPurple: '#9D50BB',
  accentPink: '#FF006E',
  accentGreen: '#00FF87',
  
  // Status colors
  success: '#00FF87',
  error: '#FF006E',
  warning: '#FFB800',
  info: '#00C3FF',
  
  // UI elements
  border: '#333333',
  borderLight: '#4D4D4D',
  divider: '#262626',
  
  // Overlay colors
  overlay: 'rgba(0, 0, 0, 0.7)',
  overlayLight: 'rgba(0, 0, 0, 0.5)',
  overlayDark: 'rgba(0, 0, 0, 0.9)',
  
  // Snap-specific colors
  snapUnread: '#FFFC00',
  snapOpened: '#666666',
  snapExpired: '#FF006E',
  
  // Button colors
  buttonPrimary: '#FFFC00',
  buttonSecondary: '#2A2A2A',
  buttonDanger: '#FF006E',
  buttonDisabled: '#4D4D4D',
  
  // Input colors
  inputBackground: '#1A1A1A',
  inputBorder: '#333333',
  inputBorderFocus: '#FFFC00',
  inputPlaceholder: '#666666',
  
  // Transparent
  transparent: 'transparent',
  
  // White and black
  white: '#FFFFFF',
  black: '#000000',
};

export type ColorKey = keyof typeof colors;
