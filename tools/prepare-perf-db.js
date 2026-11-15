'use strict';
// Csak lokális muhelyboard_test célba ír, többlépcsős ellenőrzés után.
if (process.env.APP_ENV !== 'test' || process.env.DB_NAME !== 'muhelyboard_test') {
  throw new Error('PERF: csak APP_ENV=test + muhelyboard_test engedélyezett.');
}
const { resetTestData, pool } = require('../tests/helpers/testDb');

(async () => {
  const users = await resetTestData();
  for (let i = 1; i <= 60; i++) {
    const title = `Terhelési tesztfeladat ${String(i).padStart(3, '0')}`;
    const priority = i % 3 === 0 ? 'HIGH' : i % 3 === 1 ? 'MEDIUM' : 'LOW';
    await pool.execute(
      'INSERT INTO tasks(title, description, priority, owner_id) VALUES (?, ?, ?, ?)',
      [title, 'Kizárólag mesterséges tesztadat', priority, users.anna]
    );
  }
  const [rows] = await pool.query('SELECT COUNT(*) AS n FROM tasks');
  if (Number(rows[0].n) !== 60) throw new Error('Nem pontosan 60 rekord jött létre.');
  console.log('PERF: muhelyboard_test – pontosan 60 mesterséges feladat előkészítve.');
})().catch(err => { console.error('PERF: előkészítési hiba:', err.message); process.exitCode = 1; })
.finally(async () => { await pool.end(); });
