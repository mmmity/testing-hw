import http from 'k6/http';
import { check } from 'k6';

export default function smoke() {
  const response = http.get('http://localhost:3333/api/quotes');

  check(response, {
    'status is 200': (res) => res.status === 200,
    'quotes is a nonempty array': (res) => {
      try {
        const quotes = res.json('quotes');
        return Array.isArray(quotes) && quotes.length > 0;
      } catch {
        return false;
      }
    },
  });
}
