'use strict';
module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/tests/integration/**/*.mock.test.js'],
  clearMocks: true,
  testTimeout: 15000,
  coverageProvider: 'v8'
};
