'use strict';
const { sortByPriority } = require('../../backend/domain');

describe('REQ-SORT-001 – prioritás szerinti rendezés', () => {
  test('HIGH, MEDIUM, LOW sorrend, azonos prioritásnál frissebb ID előbb', () => {
    const tasks = [
      { id: 1, priority: 'LOW' },
      { id: 3, priority: 'HIGH' },
      { id: 2, priority: 'MEDIUM' },
      { id: 4, priority: 'HIGH' }
    ];
    const result = sortByPriority(tasks);
    expect(result.map(task => task.id)).toEqual([4, 3, 2, 1]);
  });
  test('Az eredeti lista érintetlen marad', () => {
    const input = [{ id: 1, priority: 'LOW' }, { id: 2, priority: 'HIGH' }];
    sortByPriority(input);
    expect(input.map(task => task.id)).toEqual([1, 2]);
  });
  test('Üres lista rendezése is helyes', () => {
    expect(sortByPriority([])).toEqual([]);
  });
  test('Ismeretlen prioritás a lista végére kerül', () => {
    const input = [{ id: 1, priority: 'UNKNOWN' }, { id: 2, priority: 'HIGH' }];
    expect(sortByPriority(input).map(task => task.id)).toEqual([2, 1]);
  });
  test('Azonos prioritásnál nagyobb azonosító kerül előre', () => {
    const input = [{ id: 9, priority: 'MEDIUM' }, { id: 12, priority: 'MEDIUM' }];
    expect(sortByPriority(input).map(task => task.id)).toEqual([12, 9]);
  });
});
