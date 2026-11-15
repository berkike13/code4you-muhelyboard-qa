'use strict';
require('dotenv').config();
const { pool } = require('../backend/db');
const { hashPassword } = require('../backend/auth');

(async () => {
  if (process.env.APP_ENV !== 'development' || process.env.DB_NAME !== 'muhelyboard_dev') {
    throw new Error('Seed kizárólag a muhelyboard_dev adatbázisban futtatható.');
  }
  const users = [
    ['admin', 'Admin', 'admin', process.env.DEMO_ADMIN_PASSWORD],
    ['anna', 'Anna', 'member', process.env.DEMO_ANNA_PASSWORD],
    ['nezelo', 'Nézelő', 'viewer', process.env.DEMO_VIEWER_PASSWORD]
  ];
  if (users.some(([, , , password]) =>
    !password || password.includes('choose-your-own') || password.length < 12)) {
    throw new Error('A .env fájlban válassz minden demo felhasználónak legalább 12 karakteres egyedi jelszót.');
  }
  for (const [username, name, role, password] of users) {
    await pool.execute(
      `INSERT INTO users(username, display_name, role, password_hash)
       VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE
       display_name=VALUES(display_name), role=VALUES(role), password_hash=VALUES(password_hash)`,
      [username, name, role, hashPassword(password)]
    );
  }
  console.log('A fejlesztői felhasználók elkészültek: admin / anna / nezelo');
  console.log('Jelszavak nem jelennek meg a terminálban.');
})().catch(err => { console.error('Seed hiba:', err.message); process.exitCode=1; })
  .finally(() => pool.end());
