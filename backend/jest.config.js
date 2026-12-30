export default {
  testEnvironment: "node",
  testMatch: ["**/tests/**/*.test.js"],
  transform: {},
  verbose: true,
  clearMocks: true,
  setupFilesAfterEnv: ["<rootDir>/tests/setup.js"],
};