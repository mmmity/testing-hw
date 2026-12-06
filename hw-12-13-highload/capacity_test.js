import { check } from 'k6';
import http from 'k6/http';

const BASE_URL = 'http://localhost:3333';

// scenario rates are iterations per second, each full iteration sends two requests
// target rps = (read/s + write/s) * 2
// (200 + 50) * 2 = 500 target requests/s
export const options = {
  maxRedirects: 0,
  scenarios: {
    reads: {
      executor: 'ramping-arrival-rate',
      exec: 'readQuotesAndRatings',
      timeUnit: '1s',
      startRate: 40,
      preAllocatedVUs: 60,
      maxVUs: 300,
      stages: [
        { duration: '25s', target: 40 },
        { duration: '2s', target: 80 },
        { duration: '25s', target: 80 },
        { duration: '2s', target: 140 },
        { duration: '25s', target: 140 },
        { duration: '2s', target: 180 },
        { duration: '25s', target: 180 },
        { duration: '2s', target: 200 },
        { duration: '25s', target: 200 },
      ],
    },
    writes: {
      executor: 'ramping-arrival-rate',
      exec: 'createPizzaAndRating',
      timeUnit: '1s',
      startRate: 10,
      preAllocatedVUs: 20,
      maxVUs: 150,
      stages: [
        { duration: '25s', target: 10 },
        { duration: '2s', target: 20 },
        { duration: '25s', target: 20 },
        { duration: '2s', target: 35 },
        { duration: '25s', target: 35 },
        { duration: '2s', target: 45 },
        { duration: '25s', target: 45 },
        { duration: '2s', target: 50 },
        { duration: '25s', target: 50 },
      ],
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<150', 'p(99)<300'],
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.99'],
  },
};

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function isId(value) {
  return Number.isInteger(value) && value > 0;
}

function request(method, path, status, validateBody, { body, token } = {}) {
  const headers = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Token ${token}`;
  }

  const name = `${method} ${path}`;
  const response = http.request(
    method,
    BASE_URL + path,
    body === undefined ? null : JSON.stringify(body),
    { headers, tags: { name } },
  );

  let data;
  try {
    data = response.json();
  } catch {}

  const ok = check(response, {
    [`${name} returns ${status}`]: (res) => res.status === status,
    [`${name} returns a valid body`]: () => validateBody(data),
  }, { name });

  return { ok, status: response.status, data };
}

export function setup() {
  const credentials = {
    username: `mmmity-${crypto.randomUUID().slice(0, 8)}`,
    password: `pupundel-${crypto.randomUUID()}`,
  };
  const registration = request(
    'POST', '/api/users', 201,
    (data) => isId(data?.id) && data.username === credentials.username,
    { body: credentials },
  );
  if (!registration.ok) {
    throw new Error(`QuickPizza registration failed (HTTP ${registration.status})`);
  }

  const login = request(
    'POST', '/api/users/token/login', 200,
    (data) => typeof data?.token === 'string' && data.token.trim().length > 0,
    { body: credentials },
  );
  if (!login.ok) {
    throw new Error(`QuickPizza login failed (HTTP ${login.status})`);
  }

  return { token: login.data.token };
}

export function readQuotesAndRatings({ token }) {
  request(
    'GET', '/api/quotes', 200,
    (data) => Array.isArray(data?.quotes) && data.quotes.length > 0,
  );
  request(
    'GET', '/api/ratings', 200,
    (data) => Array.isArray(data?.ratings),
    { token },
  );
}

export function createPizzaAndRating({ token }) {
  const recommendation = request(
    'POST', '/api/pizza', 200,
    (data) => isId(data?.pizza?.id),
    {
      token,
      body: {
        maxCaloriesPerSlice: randomInt(400, 1200),
        mustBeVegetarian: Math.random() < 0.5,
        minNumberOfToppings: 2,
        maxNumberOfToppings: randomInt(2, 6),
      },
    },
  );

  if (!recommendation.ok) {
    return;
  }

  const pizzaId = recommendation.data.pizza.id;
  const stars = randomInt(1, 5);
  request(
    'POST', '/api/ratings', 201,
    (data) => isId(data?.id) && data.pizza_id === pizzaId && data.stars === stars,
    { token, body: { pizza_id: pizzaId, stars } },
  );
}
