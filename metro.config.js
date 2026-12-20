const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
// Drizzle: permitir importar las migraciones .sql
config.resolver.sourceExts.push('sql');

module.exports = config;
