import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { formatIncidentInsights } from '../utils/incidentInsights.js';

describe('engineering insights formatting', () => {
  it('calculates resolution rate and includes elapsed time from the aggregation', () => {
    const result = formatIncidentInsights({
      summary: [{ total: 4, active: 2, resolved: 2 }],
      resolutionTime: [{ averageMs: 7200000, count: 2 }],
      severity: [{ _id: 'high', count: 2 }],
      tags: [{ tag: 'mongodb', count: 3 }]
    });
    assert.equal(result.resolutionRate, 50);
    assert.equal(result.averageElapsedResolutionMs, 7200000);
    assert.equal(result.resolvedWithTimestamps, 2);
    assert.equal(result.severityDistribution.find(item => item.severity === 'high').count, 2);
    assert.deepEqual(result.topTags, [{ tag: 'mongodb', count: 3 }]);
  });

  it('handles an empty collection and missing resolution timestamps without dividing by zero', () => {
    const result = formatIncidentInsights({ summary: [], resolutionTime: [], severity: [], tags: [] });
    assert.equal(result.total, 0);
    assert.equal(result.resolutionRate, 0);
    assert.equal(result.averageElapsedResolutionMs, null);
    assert.equal(result.resolvedWithTimestamps, 0);
    assert.ok(result.severityDistribution.every(item => item.count === 0));
  });
});
