'use strict';
const { createTaskService } = require('../../backend/services/taskCreation');

describe('REQ-TASK-001 – szolgáltatás izolált tárolóval', () => {
  test('Érvényes adat mentését kérjük, a valós MySQL nélkül', async () => {
    // ARRANGE: a tároló nem valódi DB, hanem ellenőrizhető tesztdupla.
    const repository = { insert: jest.fn().mockResolvedValue(42) };
    const service = createTaskService(repository);
    const actor = { id: 7, role: 'member' };

    // ACT: a szolgáltatásnak adjuk át a bemenetet.
    const result = await service.create({ title: '  Új teszt  ', priority: 'HIGH' }, actor);

    // ASSERT: ellenőrizzük az eredményt és a tároló pontos hívását.
    expect(result).toEqual({ status: 201, task: {
      id: 42, title: 'Új teszt', description: '',
      priority: 'HIGH', owner_id: 7, status: 'TODO'
    }});
    expect(repository.insert).toHaveBeenCalledTimes(1);
    expect(repository.insert).toHaveBeenCalledWith({
      title: 'Új teszt', description: '', priority: 'HIGH', owner_id: 7
    });
  });

  test.each([
    ['viewer', { title: 'Elfogadható' }, 403],
    ['member', { title: 'AB' }, 400],
    ['member', { title: 'Elfogadható', priority: 'URGENT' }, 400],
    ['member', { title: 'Elfogadható', description: 22 }, 400],
    ['member', { title: null }, 400]
  ])('Tiltott vagy hibás: %s / %p → %i, SQL-hívás nélkül', async (role, input, expectedStatus) => {
    const repository = { insert: jest.fn() };
    const service = createTaskService(repository);
    const result = await service.create(input, { id: 7, role });
    expect(result.status).toBe(expectedStatus);
    expect(repository.insert).not.toHaveBeenCalled();
  });

  test('A valódi tároló hibája felfelé terjed, nem hamis 201', async () => {
    const repository = { insert: jest.fn().mockRejectedValue(new Error('DB nem elérhető')) };
    const service = createTaskService(repository);
    await expect(service.create({ title: 'Tesztfeladat' }, { id: 7, role: 'member' }))
      .rejects.toThrow('DB nem elérhető');
  });
});
