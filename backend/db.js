'use strict';
require('dotenv').config();
const mysql = require('mysql2/promise');

const database = process.env.DB_NAME;
if (!['development', 'test'].includes(process.env.APP_ENV)) {
  throw new Error('Ez oktatási alkalmazás. Csak development és test mód támogatott.');
}
if (!['muhelyboard_dev', 'muhelyboard_test'].includes(database)) {
  throw new Error('Tiltott DB_NAME. Csak muhelyboard_dev / muhelyboard_test engedélyezett.');
}
if (process.env.APP_ENV === 'development' && database !== 'muhelyboard_dev') {
  throw new Error('Fejlesztői módban a muhelyboard_dev adatbázis kötelező.');
}
if (process.env.APP_ENV === 'test' && database !== 'muhelyboard_test') {
  throw new Error('Tesztmódban a muhelyboard_test adatbázis kötelező.');
}

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD || '',
  database,
  waitForConnections: true,
  connectionLimit: 5,
  charset: 'utf8mb4'
});

module.exports = { pool };
