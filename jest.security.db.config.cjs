'use strict';
module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/tests/security/**/*.db.test.js'],
  testTimeout: 25000,
  maxWorkers: 1,
  coverageProvider: 'v8'
};
