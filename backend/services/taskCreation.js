'use strict';
const {
  validateTitle, validatePriority, validateDescription, canCreate
} = require('../domain');

function createTaskService(repository) {
  if (!repository || typeof repository.insert !== 'function') {
    throw new TypeError('A szolgáltatáshoz feladattároló szükséges.');
  }
  return {
    async create(input, user) {
      if (!user || !canCreate(user.role)) {
        return { status: 403, error: 'Nincs jogosultság a létrehozáshoz.' };
      }
      const title = validateTitle(input?.title);
      const description = input?.description ?? '';
      const priority = input?.priority ?? 'MEDIUM';
      if (!title.ok) return { status: 400, error: title.message };
      if (!validateDescription(description)) {
        return { status: 400, error: 'A leírás legfeljebb 1000 karakter lehet.' };
      }
      if (!validatePriority(priority)) {
        return { status: 400, error: 'Hibás prioritás.' };
      }
      const data = { title: title.value, description, priority, owner_id: user.id };
      const id = await repository.insert(data);
      return { status: 201, task: { id, ...data, status: 'TODO' } };
    }
  };
}

module.exports = { createTaskService };
