const { getDefaultConfig } = require("expo-router/config");

const config = getDefaultConfig(__dirname);

// CHAT_BACKEND folder ko source Extractor se block list me daal dein
config.resolver.blacklistRE = /CHAT_BACKEND\/.*/;

module.exports = config;
