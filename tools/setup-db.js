'use strict';
require('dotenv').config();
const fs = require('node:fs');
const path = require('node:path');
const mysql = require('mysql2/promise');

(async () => {
  const config = {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD || ''
  };
  const connection = await mysql.createConnection(config);
  try {
    const sql = fs.readFileSync(path.join(__dirname, '..', 'database', 'schema.sql'), 'utf8');
    const statements = sql.split(';').map(x => x.trim()).filter(Boolean);
    if (statements.length !== 3) throw new Error('A sémafájl eltér a várt három CREATE TABLE utasítástól.');
    for (const db of ['muhelyboard_dev', 'muhelyboard_test']) {
      await connection.query(`CREATE DATABASE IF NOT EXISTS \`${db}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
      await connection.query(`USE \`${db}\``);
      for (const statement of statements) await connection.query(statement);
      console.log(`Séma elkészült: ${db}`);
    }
  } finally { await connection.end(); }
})().catch(err => { console.error('DB-előkészítési hiba:', err.message); process.exitCode = 1; });
