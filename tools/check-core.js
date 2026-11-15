'use strict';
const assert = require('node:assert/strict');
const {
  validateTitle, validatePriority, validateDescription,
  canCreate, canEdit, canArchive, validateTransition
} = require('../backend/domain');
const { hashPassword, verifyPassword, createSessionStore, readSessionCookie } = require('../backend/auth');

let count = 0;
function check(name, fn) { fn(); console.log(`OK ${++count}: ${name}`); }
for (const len of [2, 3, 4, 79, 80, 81]) {
  check(`Címhossz ${len}`, () => assert.equal(validateTitle('A'.repeat(len)).ok, len >= 3 && len <= 80));
}
check('Trim', () => assert.equal(validateTitle('  Anna  ').value, 'Anna'));
check('Csak szóköz', () => assert.equal(validateTitle('   ').ok, false));
check('Null típus', () => assert.equal(validateTitle(null).ok, false));
check('Unicode emoji kódpont', () => assert.equal(validateTitle('😀😀😀').ok, true));
check('Érvényes prioritás', () => assert.equal(validatePriority('HIGH'), true));
check('Hibás prioritás', () => assert.equal(validatePriority('URGENT'), false));
check('Hibás leírástípus', () => assert.equal(validateDescription(8), false));
check('Viewer nem hoz létre', () => assert.equal(canCreate('viewer'), false));
check('Member létrehoz', () => assert.equal(canCreate('member'), true));
check('Member csak sajátot ír', () => assert.equal(canEdit('member', 2, 4), false));
check('Admin másét is írja', () => assert.equal(canEdit('admin', 1, 4), true));
check('Archiválás csak admin', () => assert.equal(canArchive('member'), false));
check('Tiltott közvetlen ugrás', () => assert.deepEqual(validateTransition('TODO', 'DONE'), { ok: false, code: 409 }));
check('Megengedett ugrás', () => assert.deepEqual(validateTransition('IN_PROGRESS', 'DONE'), { ok: true, changed: true }));
check('Azonos állapot nem esemény', () => assert.deepEqual(validateTransition('TODO', 'TODO'), { ok: true, changed: false }));
check('Ismeretlen státusz = 400', () => assert.equal(validateTransition('TODO', 'NOPE').code, 400));
const hash = hashPassword('very-long-unique-example');
check('Jelszóhash egyezik', () => assert.equal(verifyPassword('very-long-unique-example', hash), true));
check('Jelszóhash eltérés', () => assert.equal(verifyPassword('wrong-secret', hash), false));
const sessions = createSessionStore();
const token = sessions.add({id: 1});
check('Cookie azonosító kiolvasása', () => assert.equal(readSessionCookie(`x=1; mb_session=${token}`), token));
check('Session aktiválása', () => assert.equal(sessions.get(token).id, 1));
sessions.delete(token);
check('Session megszüntetése', () => assert.equal(sessions.get(token), null));
console.log(`ÖSSZESEN: ${count}/${count} belső ellenőrzés sikeres.`);
