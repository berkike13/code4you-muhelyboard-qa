'use strict';

const el = id => document.getElementById(id);
let currentUser = null;

function message(text, kind = 'info') {
  const node = el('feedback');
  node.textContent = text; // Külső adatból sosem építünk HTML-kódot.
  node.className = `alert alert-${kind}`;
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    credentials: 'same-origin'
  });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`);
  return data;
}

function showUser(user) {
  currentUser = user;
  el('loginView').hidden = Boolean(user);
  el('boardView').hidden = !user;
  el('createPanel').hidden = !user || user.role === 'viewer';
  if (user) el('identity').textContent = `${user.name} (${user.role})`;
}

function makeButton(text, className, action) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.textContent = text;
  button.addEventListener('click', action);
  return button;
}

function addTaskCard(task) {
  const item = document.createElement('article');
  item.className = 'task-card';
  const heading = document.createElement('h3');
  heading.className = 'h6';
  heading.textContent = task.title;
  const paragraph = document.createElement('p');
  paragraph.className = 'task-description';
  paragraph.textContent = task.description || 'Nincs leírás.';
  const meta = document.createElement('p');
  meta.className = 'task-meta';
  meta.textContent = `#${task.id} · ${task.owner_name || task.owner_id} · ${task.priority} · ${task.status}`;
  item.append(heading, paragraph, meta);

  const allowed = currentUser.role === 'admin' ||
    (currentUser.role === 'member' && Number(task.owner_id) === Number(currentUser.id));
  if (allowed) {
    const next = { TODO: 'IN_PROGRESS', IN_PROGRESS: 'DONE', DONE: 'IN_PROGRESS' }[task.status];
    const nextButton = makeButton(`Állapot: ${next}`, 'btn btn-sm btn-outline-primary me-2', async () => {
      try {
        await api(`/api/tasks/${task.id}`, { method: 'PATCH', body: JSON.stringify({ status: next }) });
        message('Állapot frissítve.', 'success');
        await loadTasks();
      } catch (err) { message(err.message, 'danger'); }
    });
    const renameButton = makeButton('Átnevezés', 'btn btn-sm btn-outline-secondary me-2', async () => {
      const title = window.prompt('Új cím (3–80 kódpont):', task.title);
      if (title === null) return;
      try {
        await api(`/api/tasks/${task.id}`, { method: 'PATCH', body: JSON.stringify({ title }) });
        message('Cím módosítva.', 'success');
        await loadTasks();
      } catch (err) { message(err.message, 'danger'); }
    });
    item.append(nextButton, renameButton);
  }
  if (currentUser.role === 'admin') {
    item.append(makeButton('Archiválás', 'btn btn-sm btn-outline-danger', async () => {
      if (!window.confirm(`Archiválod ezt a feladatot: ${task.title}?`)) return;
      try {
        await api(`/api/tasks/${task.id}`, { method: 'DELETE' });
        message('A feladat archiválva.', 'success');
        await loadTasks();
      } catch (err) { message(err.message, 'danger'); }
    }));
  }
  el('tasks').append(item);
}

async function loadTasks() {
  el('tasks').replaceChildren();
  const params = new URLSearchParams({
    search: el('search').value, status: el('status').value,
    priority: el('priority').value, sort: el('sort').value
  });
  const data = await api(`/api/tasks?${params}`);
  if (data.tasks.length === 0) {
    const empty = document.createElement('p');
    empty.textContent = 'Nincs a szűrésnek megfelelő feladat.';
    el('tasks').append(empty);
    return;
  }
  data.tasks.forEach(addTaskCard);
}

el('loginForm').addEventListener('submit', async event => {
  event.preventDefault();
  try {
    const data = await api('/api/login', {
      method: 'POST', body: JSON.stringify({ username: el('username').value, password: el('password').value })
    });
    showUser(data.user);
    el('password').value = '';
    message('Sikeres bejelentkezés.', 'success');
    await loadTasks();
  } catch (err) { message(err.message, 'danger'); }
});

el('createForm').addEventListener('submit', async event => {
  event.preventDefault();
  try {
    await api('/api/tasks', { method: 'POST', body: JSON.stringify({
      title: el('taskTitle').value, description: el('taskDescription').value,
      priority: el('taskPriority').value
    }) });
    el('createForm').reset();
    message('Feladat létrehozva.', 'success');
    await loadTasks();
  } catch (err) { message(err.message, 'danger'); }
});

el('filterForm').addEventListener('submit', async event => {
  event.preventDefault();
  try { await loadTasks(); } catch (err) { message(err.message, 'danger'); }
});

el('logoutBtn').addEventListener('click', async () => {
  try {
    await api('/api/logout', { method: 'POST' });
    showUser(null);
    el('tasks').replaceChildren();
    message('Kijelentkeztél.', 'info');
  } catch (err) { message(err.message, 'danger'); }
});

(async () => {
  try {
    const { user } = await api('/api/me');
    showUser(user);
    message('MűhelyBoard használatra kész.', 'success');
    await loadTasks();
  } catch (err) {
    showUser(null);
    message('Jelentkezz be a MűhelyBoard használatához.');
  }
})();
