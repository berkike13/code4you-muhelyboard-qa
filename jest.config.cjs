'use strict';
module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/tests/unit/**/*.test.js'],
  collectCoverageFrom: [
    'backend/domain.js',
    'backend/auth.js',
    'backend/services/taskCreation.js'
  ],
  coverageProvider: 'v8',
  coverageDirectory: 'coverage'
};
