const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Prioritize 'cjs' to ensure proper Firebase module resolution
config.resolver.sourceExts = ['cjs', 'json', 'jsx', 'js', 'mjs', 'ts', 'tsx'];

module.exports = config;
