'use strict';
// A Jest folyamat test módot kap. A fejlesztő .env fájlhoz nem nyúlunk.
const { spawnSync } = require('node:child_process');
const env = { ...process.env, APP_ENV: 'test', DB_NAME: 'muhelyboard_test' };
const jestBin = require.resolve('jest/bin/jest');
const result = spawnSync(process.execPath,
  [jestBin, '--config', 'jest.security.db.config.cjs', '--runInBand'],
  { cwd: process.cwd(), env, stdio: 'inherit' }
);
if (result.error) {
  console.error('Nem indult el a biztonsági tesztcsomag:', result.error.message);
  process.exitCode = 1;
} else {
  process.exitCode = result.status ?? 1;
}
