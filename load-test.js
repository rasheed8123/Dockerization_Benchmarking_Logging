import http from 'k6/http';
import { check, sleep } from 'k6';

export let options = {
    scenarios: {
        low_load: {
            executor: 'constant-vus',
            vus: 10,           // 10 concurrent users
            duration: '30s',   // for 30 seconds
        },
        medium_load: {
            executor: 'constant-vus',
            vus: 100,          // 100 concurrent users
            duration: '1m',    // for 1 minute
            startTime: '40s',  // starts after low_load ends
        },
        stress_test: {
            executor: 'ramping-vus',
            startVUs: 100,
            stages: [
                { duration: '2m', target: 500 },  // ramp up to 500 users
                { duration: '3m', target: 500 },  // sustain 500 users
                { duration: '1m', target: 0 },    // ramp down to 0
            ],
            startTime: '1m50s',                  // starts after medium_load ends
        }
    },
    thresholds: {
        http_req_duration: ['p(95)<500'], // 95% of requests should be under 500ms
        http_req_failed: ['rate<0.01'],   // errors <1%
    }
};

export default function () {
    const res = http.get('http://localhost:8000/'); // your FastAPI endpoint
    check(res, {
        'status is 200': (r) => r.status === 200
    });
    sleep(1); // simulate user think time
}
