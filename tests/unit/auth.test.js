'use strict';
const { hashPassword, verifyPassword, createSessionStore, readSessionCookie } = require('../../backend/auth');

describe('Jelszóellenőrzés', () => {
  test('Azonos jelszó igaz; eltérő hamis', () => {
    const stored = hashPassword('oktatasra-egyedi-12345');
    expect(verifyPassword('oktatasra-egyedi-12345', stored)).toBe(true);
    expect(verifyPassword('hibas-jelszo-12345', stored)).toBe(false);
  });
  test('Azonos jelszó külön sóval eltérő hash-t eredményez', () => {
    expect(hashPassword('ugyanaz-a-jelszo')).not.toBe(hashPassword('ugyanaz-a-jelszo'));
  });
  test.each(['', 'bad', null, 'x:y'])('Hibás tárolt hash %p → false', stored => {
    expect(verifyPassword('xyz', stored)).toBe(false);
  });
});

describe('Munkamenet (oktatási, memóriabeli)', () => {
  test('Token létrehozható, kiolvasható, törölhető', () => {
    const sessions = createSessionStore();
    const token = sessions.add({ id: 7, role: 'member' });
    expect(readSessionCookie(`x=1; mb_session=${token}`)).toBe(token);
    expect(sessions.get(token)).toEqual({ id: 7, role: 'member' });
    sessions.delete(token);
    expect(sessions.get(token)).toBeNull();
  });
  test('Lejárt token nem jogosít', () => {
    jest.useFakeTimers();
    try {
      jest.setSystemTime(new Date('2026-01-01T10:00:00Z'));
      const sessions = createSessionStore();
      const token = sessions.add({ id: 7 });
      jest.setSystemTime(new Date('2026-01-01T18:00:01Z'));
      expect(sessions.get(token)).toBeNull();
    } finally { jest.useRealTimers(); }
  });
  test('Szemét cookie nem elfogadható', () => {
    expect(readSessionCookie('mb_session=NOT_A_TOKEN')).toBeNull();
  });
});
