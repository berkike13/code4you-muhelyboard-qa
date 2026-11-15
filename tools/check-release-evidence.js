'use strict';
const fs = require('node:fs');
const path = require('node:path');

// Ez KIZÁRÓLAG a bizonyíték-nyilvántartás TELJESSÉGÉT ellenőrzi.
// Sem a tesztek valódi lefutását, sem a megadott URL-ek hitelességét nem bizonyítja.
const root = path.join(__dirname, '..');
const file = path.join(root, 'docs', '11-final', 'evidence-register.json');
const expected = [
  'UNIT', 'API', 'MYSQL', 'SECURITY', 'UI', 'E2E', 'UAT', 'PERF', 'CI'
];

function check() {
  const register = JSON.parse(fs.readFileSync(file, 'utf8'));
  const items = Array.isArray(register.items) ? register.items : [];
  const issues = [];
  for (const id of expected) {
    const entries = items.filter(item => item.id === id);
    if (entries.length !== 1) {
      issues.push(`${id}: pontosan egy bejegyzés szükséges.`);
      continue;
    }
    const item = entries[0];
    if (item.status !== 'PASS') issues.push(`${id}: státusz ${item.status || 'HIÁNYZIK'}.`);
    if (!String(item.evidence || '').trim()) issues.push(`${id}: nincs bizonyítékhivatkozás.`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(item.date || ''))) {
      issues.push(`${id}: hiányzik az érvényes formátumú dátum (ÉÉÉÉ-HH-NN).`);
    }
  }
  if (items.length !== expected.length) issues.push('Váratlan vagy hiányzó követelménysor.');
  if (issues.length) {
    console.error(`KIADÁSI BIZONYÍTÉK: BLOCKED (${issues.length} hiány)`);
    issues.forEach(issue => console.error(' - ' + issue));
    process.exitCode = 1;
    return;
  }
  console.log('BIZONYÍTÉKREGISZTER: szerkezetileg teljes.');
  console.log('FIGYELEM: ez nem bizonyítja a futások hitelességét. Tanári/PO ellenőrzés kell.');
}
check();
