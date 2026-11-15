'use strict';

const STATUSES = Object.freeze(['TODO', 'IN_PROGRESS', 'DONE']);
const PRIORITIES = Object.freeze(['LOW', 'MEDIUM', 'HIGH']);

function validateTitle(rawTitle) {
  if (typeof rawTitle !== 'string') {
    return { ok: false, message: 'A cím szöveg kell legyen.' };
  }
  const title = rawTitle.trim();
  const size = Array.from(title).length; // Unicode-kódpontok, nem UTF-16 kódegységek
  if (size < 3 || size > 80) {
    return { ok: false, message: 'A cím 3–80 karakterből állhat.' };
  }
  return { ok: true, value: title };
}

function validatePriority(value) {
  return typeof value === 'string' && PRIORITIES.includes(value);
}

function validateDescription(value) {
  return typeof value === 'string' && Array.from(value).length <= 1000;
}

function canCreate(role) {
  return role === 'member' || role === 'admin';
}

function canEdit(role, userId, ownerId) {
  return role === 'admin' || (role === 'member' && Number(userId) === Number(ownerId));
}

function canArchive(role) {
  return role === 'admin';
}

function validateTransition(from, to) {
  if (!STATUSES.includes(to)) return { ok: false, code: 400 };
  if (from === to) return { ok: true, changed: false };
  const transitions = {
    TODO: ['IN_PROGRESS'],
    IN_PROGRESS: ['DONE'],
    DONE: ['IN_PROGRESS']
  };
  if (!transitions[from]?.includes(to)) return { ok: false, code: 409 };
  return { ok: true, changed: true };
}

// REQ-SORT-001: prioritás szerint, azonos szinten frissebb ID elöl.
const PRIORITY_ORDER = Object.freeze({ HIGH: 0, MEDIUM: 1, LOW: 2 });
function sortByPriority(tasks) {
  return [...tasks].sort((left, right) => {
    const rankLeft = PRIORITY_ORDER[left.priority] ?? 99;
    const rankRight = PRIORITY_ORDER[right.priority] ?? 99;
    return rankLeft - rankRight || right.id - left.id;
  });
}

module.exports = {
  STATUSES, PRIORITIES, validateTitle, validatePriority,
  validateDescription, canCreate, canEdit, canArchive, validateTransition, sortByPriority
};
