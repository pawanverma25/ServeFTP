const { defineConfig } = require("eslint/config");
const expo = require("eslint-config-expo/flat");
module.exports = defineConfig([
  {
    ignores: [
      "android/**",
      "**/android/build/**",
      ".tools/**",
      ".artifacts/**",
      "dist/**",
      ".expo/**",
    ],
  },
  expo,
  {
    files: ["src/**/*.{ts,tsx}", "modules/**/*.ts"],
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "import/no-cycle": ["error", { ignoreExternal: true }],
    },
  },
  {
    files: ["src/features/**/*.{ts,tsx}", "src/components/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: ["**/modules/serve", "expo-modules-core"] },
      ],
    },
  },
]);
