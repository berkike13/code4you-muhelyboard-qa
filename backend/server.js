'use strict';
require('dotenv').config();
const { pool } = require('./db');
const { createApp } = require('./app');

const port = Number(process.env.PORT || 3000);
(async () => {
  await pool.query('SELECT 1');
  const app = createApp(pool);
  const server = app.listen(port, '127.0.0.1', () => {
    console.log(`MűhelyBoard: http://127.0.0.1:${port}`);
  });
  async function shutdown() {
    server.close(async () => { await pool.end(); process.exit(0); });
  }
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
})().catch(err => {
  console.error('Indítási hiba: ellenőrizd a Laragont, a MySQL-t és a .env fájlt.', err.message);
  process.exitCode = 1;
  pool.end().catch(() => {});
});
