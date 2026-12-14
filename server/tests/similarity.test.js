import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { extractKeywords, findSimilarIncidents } from '../utils/incidentSimilarity.js';

describe('similar incident matching', () => {
  const base = { _id: 'one', title: 'MongoDB connection timeout', description: 'Service cannot connect to database', errorMessage: 'ECONNREFUSED', tags: ['mongodb'], status: 'open', updatedAt: '2026-01-01' };

  it('normalizes words and removes common or insignificant terms', () => {
    assert.deepEqual(extractKeywords('The MongoDB timeout failed again!'), ['mongodb','timeout']);
  });

  it('returns relevant incidents with matching terms and excludes unrelated records', () => {
    const input = { title: 'MongoDB timeout', description: '', errorMessage: '', tags: [] };
    const results = findSimilarIncidents(input, [base, { ...base, _id: 'two', title: 'React form duplicate', tags: ['react'] }]);
    assert.equal(results.length, 1);
    assert.equal(results[0]._id, 'one');
    assert.deepEqual(results[0].matchingKeywords, ['mongodb','timeout']);
  });

  it('returns no matches when every candidate has a zero score', () => {
    assert.deepEqual(findSimilarIncidents({ title: 'TLS certificate mismatch', tags: [] }, [base]), []);
  });

  it('caps results at three and prefers resolved incidents on equal scores', () => {
    const candidates = [0,1,2,3,4].map(index => ({ ...base, _id: String(index), title: 'MongoDB connection timeout', status: index === 4 ? 'resolved' : 'open' }));
    const results = findSimilarIncidents({ title: 'MongoDB connection timeout' }, candidates, 10);
    assert.equal(results.length, 3);
    assert.equal(results[0].status, 'resolved');
  });
});
