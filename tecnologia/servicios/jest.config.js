/** Service tests with ts-jest, offline: the provider and the token check are replaced. */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  collectCoverageFrom: ['src/**/*.ts', '!src/server.ts', '!src/**/__fixtures__/**'],
  coverageReporters: ['text', 'lcov'],
};
