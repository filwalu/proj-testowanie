import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 10,
  duration: '45s',
  thresholds: {
    http_req_duration: ['p(95)<1500'], // 95% requests < 1.5s
  },
};

const BASE_URL = __ENV.MOODLE_BASE_URL;
const SESSION = __ENV.MOODLE_SESSION;

export default function () {
  const params = {
    headers: {
      'Cookie': `MoodleSession=${SESSION}`,
    },
    redirects: 10,
  };

  // 1. Test course page
  let res = http.get(`${BASE_URL}/course/view.php?id=11871`, params);
  check(res, { 'course 200': (r) => r.status === 200 });

  sleep(1);

  // 2. Resources ids
  const resources = [
    229407,
    226691,
    229345,
    236168,
    237940,
    237945,
  ];

  for (let id of resources) {
    res = http.get(`${BASE_URL}/mod/resource/view.php?id=${id}`, params);
    check(res, { [`resource ${id} 200`]: (r) => r.status === 200 });
    sleep(0.5);
  }

  // 3. Test for assignment page
  res = http.get(`${BASE_URL}/mod/assign/view.php?id=237964`, params);
  check(res, { 'assignment 200': (r) => r.status === 200 });

  sleep(1);
}
