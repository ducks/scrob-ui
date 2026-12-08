import test from 'node:test';
import assert from 'node:assert/strict';
import { parseRoute } from '../src/lib/routes.js';

test('Scrobservations has a dedicated private route before profile matching', () => {
  for (const path of ['/scrobservations', '/scrobservations/']) {
    assert.deepEqual(parseRoute(path), { type: 'home', view: 'report' });
  }
  assert.deepEqual(parseRoute('/users/scrobservations'), { type: 'profile', username: 'scrobservations' });
});
test('public snapshot URLs use only the new route', () => {
  const token = 'a'.repeat(64);
  for (const suffix of ['', '/']) assert.deepEqual(parseRoute(`/scrobservations/${token}${suffix}`), { type: 'shared-report', token });
  assert.notEqual(parseRoute(`/rewind/${token}`).type, 'shared-report');
  assert.notEqual(parseRoute('/scrobservations/invalid').type, 'shared-report');
});
