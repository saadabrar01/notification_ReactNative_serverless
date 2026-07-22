const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const projectRoot = path.resolve(process.cwd());
const config = getDefaultConfig(projectRoot);

// Exclude native Android/iOS compilation directories from watch list to prevent watch crashes on Windows
config.resolver.blockList = [
  ...(config.resolver.blockList || []),
  /node_modules[\\/]react-native-reanimated[\\/]android[\\/]/,
  /node_modules[\\/]react-native-reanimated[\\/]ios[\\/]/,
];

module.exports = config;
