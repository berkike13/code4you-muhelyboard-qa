import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE = 'http://127.0.0.1:4175'; // helyi gép; nincs külső domain
export const options = {
  scenarios: {
    classroom_load: {
      executor: 'constant-vus',
      vus: 3, // szándékosan kis terhelés; nem stresszteszt
      duration: '15s',
      gracefulStop: '5s'
    }
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.99'],
    'http_req_duration{endpoint:tasks-list}': ['p(95)<1200']
  }
};

export function setup() {
  if (!__ENV.PERF_PASSWORD) throw new Error('Hiányzik a PERF_PASSWORD mesterséges tesztjelszó.');
  const response = http.post(`${BASE}/api/login`, JSON.stringify({
    username: 'anna', password: __ENV.PERF_PASSWORD
  }), { headers: { 'Content-Type': 'application/json' } });
  if (response.status !== 200 || !response.cookies.mb_session?.[0]?.value) {
    throw new Error(`Sikertelen bejelentkezés: HTTP ${response.status}`);
  }
  return { cookie: response.cookies.mb_session[0].value };
}

export default function (state) {
  const response = http.get(`${BASE}/api/tasks?sort=newest`, {
    headers: { Cookie: `mb_session=${state.cookie}` },
    tags: { endpoint: 'tasks-list' },
    timeout: '5s'
  });
  check(response, {
    'válasz 200': r => r.status === 200,
    '60 mesterséges feladat': r => r.status === 200 && r.json('tasks')?.length === 60
  });
  sleep(1);
}
