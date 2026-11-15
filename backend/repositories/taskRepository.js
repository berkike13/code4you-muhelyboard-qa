'use strict';
function createTaskRepository(pool) {
  return {
    async insert(task) {
      const [result] = await pool.execute(
        'INSERT INTO tasks (title, description, priority, owner_id) VALUES (?, ?, ?, ?)',
        [task.title, task.description, task.priority, task.owner_id]
      );
      return result.insertId;
    }
  };
}
module.exports = { createTaskRepository };
