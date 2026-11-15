'use strict';
const { spawnSync } = require('node:child_process');

// Soha nem módosítjuk a tanuló .env fájlját és a fejlesztői adatbázist.
// A tesztfolyamatban a környezeti változók felülírják a .env dev értékeit.
const testEnv = {
  ...process.env,
  APP_ENV: 'test',
  DB_NAME: 'muhelyboard_test'
};
console.log('Izolált MySQL-integrációs teszt: APP_ENV=test, DB_NAME=muhelyboard_test');
const jestBin = require.resolve('jest/bin/jest');
const result = spawnSync(
  process.execPath,
  [jestBin, '--config', 'jest.integration.db.config.cjs', '--runInBand'],
  { cwd: process.cwd(), env: testEnv, stdio: 'inherit' }
);
if (result.error) {
  console.error('A tesztfolyamat nem indult el:', result.error.message);
  process.exitCode = 1;
} else {
  process.exitCode = result.status ?? 1;
}
