'use strict';
const {
  validateTitle, validatePriority, validateDescription,
  canCreate, canEdit, canArchive, validateTransition
} = require('../../backend/domain');

describe('REQ-TASK-001 – feladatcím ekvivalenciaosztályai és határai', () => {
  test.each([
    ['2 kódpont', 'A'.repeat(2), false],
    ['3 kódpont', 'A'.repeat(3), true],
    ['4 kódpont', 'A'.repeat(4), true],
    ['79 kódpont', 'A'.repeat(79), true],
    ['80 kódpont', 'A'.repeat(80), true],
    ['81 kódpont', 'A'.repeat(81), false],
    ['üres', '', false],
    ['csak szóköz', '   ', false],
    ['null', null, false],
    ['szám', 123, false],
    ['tömb', ['abc'], false],
    ['három emoji', '😀😀😀', true]
  ])('[%s] bemenet=%p, várt=%s', (name, input, expected) => {
    const result = validateTitle(input);
    expect(result.ok).toBe(expected);
    if (expected) expect(result.value).toBe(input.trim());
    else expect(typeof result.message).toBe('string');
  });

  test('A trim a visszaadott címen is megtörténik', () => {
    expect(validateTitle('  Anna   ')).toEqual({ ok: true, value: 'Anna' });
  });

  test('A nulla karakteres cím nem változtat bemeneti állapoton', () => {
    const source = '   ';
    validateTitle(source);
    expect(source).toBe('   ');
  });
});

describe('Prioritás és leírás – különálló validátorok', () => {
  test.each(['LOW', 'MEDIUM', 'HIGH'])('%s engedélyezett', priority => {
    expect(validatePriority(priority)).toBe(true);
  });
  test.each(['URGENT', 'medium', null, 1, ''])('%p elutasított', priority => {
    expect(validatePriority(priority)).toBe(false);
  });
  test.each([
    ['', true], ['A'.repeat(1000), true], ['A'.repeat(1001), false],
    [null, false], [12, false]
  ])('Leírás %p → %s', (value, result) => {
    expect(validateDescription(value)).toBe(result);
  });
});

describe('REQ-AUTH-001 – szerep × tulajdonos × művelet', () => {
  test.each([
    ['viewer', 2, 2, false], ['viewer', 2, 3, false],
    ['member', 2, 2, true], ['member', 2, 3, false],
    ['admin', 1, 2, true], ['admin', 1, 1, true]
  ])('canEdit(%s,%i,%i) → %s', (role, id, owner, expected) => {
    expect(canEdit(role, id, owner)).toBe(expected);
  });
  test.each([
    ['viewer', false], ['member', true], ['admin', true]
  ])('canCreate(%s) → %s', (role, expected) => {
    expect(canCreate(role)).toBe(expected);
  });
  test.each([
    ['viewer', false], ['member', false], ['admin', true]
  ])('canArchive(%s) → %s', (role, expected) => {
    expect(canArchive(role)).toBe(expected);
  });
});

describe('REQ-STATUS-001 – állapotátmeneti döntési tábla', () => {
  test.each([
    ['TODO', 'TODO', { ok: true, changed: false }],
    ['TODO', 'IN_PROGRESS', { ok: true, changed: true }],
    ['TODO', 'DONE', { ok: false, code: 409 }],
    ['IN_PROGRESS', 'TODO', { ok: false, code: 409 }],
    ['IN_PROGRESS', 'IN_PROGRESS', { ok: true, changed: false }],
    ['IN_PROGRESS', 'DONE', { ok: true, changed: true }],
    ['DONE', 'TODO', { ok: false, code: 409 }],
    ['DONE', 'IN_PROGRESS', { ok: true, changed: true }],
    ['DONE', 'DONE', { ok: true, changed: false }],
    ['TODO', 'CANCELLED', { ok: false, code: 400 }]
  ])('%s → %s', (current, target, expected) => {
    expect(validateTransition(current, target)).toEqual(expected);
  });
});
