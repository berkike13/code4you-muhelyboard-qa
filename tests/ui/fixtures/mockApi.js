'use strict';
// Kizárólag az UI viselkedését izoláló tesztdupla.
// Az API és a MySQL valódi működését az L08/L09/L13 ellenőrzi.
function demoTasks() {
  return [
    { id:1, title:'Sprintterv', description:'Backlog rendezése', owner_id:2, owner_name:'Anna', priority:'HIGH', status:'TODO' },
    { id:2, title:'API ellenőrzés', description:'Státuszkódok', owner_id:1, owner_name:'Admin', priority:'LOW', status:'DONE' },
    { id:3, title:'UI ellenőrzés', description:'Mobilnézet', owner_id:2, owner_name:'Anna', priority:'MEDIUM', status:'IN_PROGRESS' }
  ];
}
async function registerMockApi(page, options = {}) {
  const accounts = {
    admin: { id:1, name:'Admin', role:'admin' },
    member: { id:2, name:'Anna', role:'member' },
    viewer: { id:3, name:'Vendég', role:'viewer' }
  };
  let currentUser = options.loggedInAs ? accounts[options.loggedInAs] : null;
  let tasks = (options.tasks || demoTasks()).map(task => ({ ...task }));
  let nextId = Math.max(0, ...tasks.map(task => task.id)) + 1;
  let failNextList = false;
  const reply = (route, status, data) => route.fulfill({
    status, contentType:'application/json; charset=utf-8',
    body:JSON.stringify(data)
  });
  await page.route('**/api/**', async route => {
    const req = route.request();
    const url = new URL(req.url());
    const method = req.method();
    const pathname = url.pathname;
    const payload = ['POST','PATCH'].includes(method) ? req.postDataJSON() : {};
    if (pathname === '/api/me' && method === 'GET') {
      return currentUser ? reply(route,200,{user:currentUser}) : reply(route,401,{error:'Nincs bejelentkezés.'});
    }
    if (pathname === '/api/login' && method === 'POST') {
      const user = accounts[payload.username];
      if (!user || payload.password !== 'demo-pass') return reply(route,401,{error:'Hibás bejelentkezés.'});
      currentUser = user;
      return reply(route,200,{user});
    }
    if (pathname === '/api/logout' && method === 'POST') {
      currentUser = null;
      return reply(route,204,null);
    }
    if (!currentUser) return reply(route,401,{error:'Jelentkezz be.'});
    if (pathname === '/api/tasks' && method === 'GET') {
      if (failNextList) {
        failNextList = false;
        return reply(route,503,{error:'Ideiglenes API-hiba.'});
      }
      let result = tasks.filter(task => {
        const search = (url.searchParams.get('search') || '').toLocaleLowerCase('hu');
        return task.title.toLocaleLowerCase('hu').includes(search) &&
          (!url.searchParams.get('status') || task.status === url.searchParams.get('status')) &&
          (!url.searchParams.get('priority') || task.priority === url.searchParams.get('priority'));
      });
      if (url.searchParams.get('sort') === 'priority') {
        const order = { HIGH:0, MEDIUM:1, LOW:2 };
        result.sort((a,b) => order[a.priority] - order[b.priority]);
      } else result.sort((a,b) => b.id - a.id);
      return reply(route,200,{tasks:result});
    }
    if (pathname === '/api/tasks' && method === 'POST') {
      if (currentUser.role === 'viewer') return reply(route,403,{error:'Nincs jogosultság.'});
      const title = String(payload.title || '').trim();
      if ([...title].length < 3 || [...title].length > 80) return reply(route,400,{error:'A cím 3–80 kódpont lehet.'});
      const task = { id:nextId++, title, description:payload.description || '',
        priority:payload.priority || 'MEDIUM', status:'TODO',
        owner_id:currentUser.id, owner_name:currentUser.name };
      tasks.push(task);
      return reply(route,201,{task});
    }
    const match = pathname.match(/^\/api\/tasks\/(\d+)$/);
    if (match && method === 'PATCH') {
      const task = tasks.find(item => item.id === Number(match[1]));
      if (!task) return reply(route,404,{error:'Nincs ilyen feladat.'});
      if (currentUser.role !== 'admin' && task.owner_id !== currentUser.id) {
        return reply(route,403,{error:'Nincs jogosultság.'});
      }
      if ('status' in payload) task.status = payload.status;
      if ('title' in payload) task.title = payload.title;
      return reply(route,200,{task});
    }
    if (match && method === 'DELETE') {
      if (currentUser.role !== 'admin') return reply(route,403,{error:'Nincs jogosultság.'});
      tasks = tasks.filter(item => item.id !== Number(match[1]));
      return reply(route,204,null);
    }
    return reply(route,404,{error:'Nem létező tesztvégpont.'});
  });
  return {
    snapshot: () => tasks.map(task => ({ ...task })),
    failNextList: () => { failNextList = true; }
  };
}
module.exports = { registerMockApi, demoTasks };
