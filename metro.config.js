const { getDefaultConfig } = require("expo/metro-config");
const config = getDefaultConfig(__dirname);
const exclusions = config.resolver.blockList ?? [];
const root = __dirname.replace(/[.*+?^$()|[\]{}\\]/g, "\\$&");
config.resolver.blockList = [
  ...[exclusions].flat(),
  new RegExp("^" + root + "[\\\\/]\\.(tools|artifacts)[\\\\/]"),
];
module.exports = config;
