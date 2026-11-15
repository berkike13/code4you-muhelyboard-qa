import http from 'k6/http';
import { check, sleep } from 'k6';

// A célpont szándékosan rögzített; csak a saját gépünkön futó alkalmazást mérjük.
const BASE = 'http://127.0.0.1:4175';
export const options = {
  vus: 1,
  iterations: 3,
  thresholds: {
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.99'],
    http_req_duration: ['p(95)<1500'] // oktatási induló küszöb, nem SLA
  }
};

export function setup() {
  if (!__ENV.PERF_PASSWORD) throw new Error('Hiányzik a PERF_PASSWORD mesterséges tesztjelszó.');
  const login = http.post(`${BASE}/api/login`, JSON.stringify({
    username: 'anna', password: __ENV.PERF_PASSWORD
  }), { headers: { 'Content-Type': 'application/json' } });
  if (login.status !== 200 || !login.cookies.mb_session?.[0]?.value) {
    throw new Error(`Nem sikerült a tesztfiók bejelentkezése: HTTP ${login.status}`);
  }
  return { cookie: login.cookies.mb_session[0].value };
}

export default function (state) {
  const res = http.get(`${BASE}/api/tasks`, {
    headers: { Cookie: `mb_session=${state.cookie}` },
    tags: { endpoint: 'tasks-list' }
  });
  check(res, {
    'HTTP 200': r => r.status === 200,
    'tasks tömb létezik': r => r.status === 200 && Array.isArray(r.json('tasks'))
  });
  sleep(0.5); // nem végtelen sebességű, emberfeletti ciklus
}
