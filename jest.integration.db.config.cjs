'use strict';
module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/tests/integration/**/*.db.test.js'],
  testTimeout: 25000,
  maxWorkers: 1,
  coverageProvider: 'v8'
};
