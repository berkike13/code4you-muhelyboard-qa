'use strict';
const { pool } = require('../../backend/db');
const { hashPassword } = require('../../backend/auth');

// Ezt a jelszót csak az izolált, minden teszt előtt újraépített test DB használja.
const TEST_PASSWORD = 'ONLY-TEST-2026-Strong-Password';

async function assertTestDatabase(connection) {
  if (process.env.APP_ENV !== 'test' || process.env.DB_NAME !== 'muhelyboard_test') {
    throw new Error('VESZÉLY: a teszt csak APP_ENV=test és DB_NAME=muhelyboard_test mellett futhat.');
  }
  const [rows] = await connection.query('SELECT DATABASE() AS current_database');
  if (rows[0]?.current_database !== 'muhelyboard_test') {
    throw new Error('VESZÉLY: nem a muhelyboard_test adatbázishoz kapcsolódtál.');
  }
}

// A séma már az L04 db:setup parancsával létrejött.
// NINCS DROP DATABASE, TRUNCATE vagy FOREIGN_KEY_CHECKS kikapcsolás!
async function resetTestData() {
  const conn = await pool.getConnection();
  try {
    await assertTestDatabase(conn);
    await conn.beginTransaction();
    try {
      await conn.query('DELETE FROM task_events');
      await conn.query('DELETE FROM tasks');
      await conn.query('DELETE FROM users');
      const users = {};
      for (const [username, role, name] of [
        ['anna', 'member', 'Anna'],
        ['bela', 'member', 'Béla'],
        ['admin', 'admin', 'Admin'],
        ['nezelo', 'viewer', 'Nézelő']
      ]) {
        const [result] = await conn.execute(
          'INSERT INTO users(username, display_name, role, password_hash) VALUES (?, ?, ?, ?)',
          [username, name, role, hashPassword(TEST_PASSWORD)]
        );
        users[username] = result.insertId;
      }
      await conn.commit();
      return users;
    } catch (error) {
      await conn.rollback();
      throw error;
    }
  } finally {
    conn.release();
  }
}

async function taskCount() {
  const [rows] = await pool.query('SELECT COUNT(*) AS n FROM tasks');
  return Number(rows[0].n);
}

module.exports = { TEST_PASSWORD, assertTestDatabase, resetTestData, taskCount, pool };
