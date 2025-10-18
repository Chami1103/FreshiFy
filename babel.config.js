// babel.config.js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"], // expo-router included here automatically
    plugins: [
      [
        "module-resolver",
        {
          root: ["."],
          alias: { "@": "./" },
          extensions: [
            ".ios.js",
            ".android.js",
            ".js",
            ".ts",
            ".tsx",
            ".json",
          ],
        },
      ],
      // ✅ Reanimated plugin replaced by React Native Worklets (new architecture)
      "react-native-worklets/plugin",
    ],
  };
};



