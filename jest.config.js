const { paths } = require("./tsconfig.json").compilerOptions;
module.exports = {
  preset: "jest-expo",
  // Transform the ESM dependencies used by the SVG selector stack.
  transformIgnorePatterns: require("jest-expo/jest-preset").transformIgnorePatterns.map(
    (pattern) =>
      pattern.replace(
        "(.pnpm|",
        "(.pnpm|css-select|css-what|boolbase|domhandler|domutils|dom-serializer|domelementtype|entities|nth-check|",
      ),
  ),
  roots: ["<rootDir>/src", "<rootDir>/tests"],
  setupFilesAfterEnv: ["<rootDir>/tests/setup.ts"],
  moduleNameMapper: Object.fromEntries(
    Object.entries(paths).map(([key, [dir]]) => [
      "^" + key.replace("*", "(.*)") + "$",
      "<rootDir>/" + dir.slice(2).replace("*", "$1"),
    ]),
  ),
  clearMocks: true,
  testTimeout: 20000,
  coverageDirectory: ".artifacts/coverage",
  collectCoverageFrom: ["src/**/*.{ts,tsx}", "!src/**/index.ts", "!src/**/*.d.ts"],
  coverageThreshold: {
    "./src/services/storage/": { lines: 90 },
    "./src/services/logging/": { lines: 90 },
    "./src/features/logs/utils/": { lines: 90 },
    "./src/services/server/": { lines: 80 },
    "./src/store/": { lines: 80 },
    "./src/hooks/": { lines: 80 },
    "./src/features/logs/hooks/": { lines: 80 },
    "./src/components/": { lines: 70 },
  },
  coverageReporters: ["text-summary", "json-summary", "lcov"],
};
