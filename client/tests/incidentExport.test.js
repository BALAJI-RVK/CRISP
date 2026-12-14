import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createIncidentMarkdown } from '../src/services/incidentExport.js';

describe('incident Markdown export', () => {
  it('includes case details, timestamps, timeline, and prevention notes', () => {
    const markdown = createIncidentMarkdown({
      _id: '507f1f77bcf86cd799439011', title: 'Mongo timeout', description: 'API could not connect.',
      errorMessage: 'timeout', status: 'resolved', severity: 'high', tags: ['mongodb'],
      timeline: [{ createdAt: '2026-12-14T10:00:00.000Z', note: 'Checked the logs.' }],
      rootCause: 'Missing route.', resolution: 'Added route.', preventionNotes: 'Add a startup check.',
      createdAt: '2026-12-14T09:00:00.000Z', resolvedAt: '2026-12-14T11:00:00.000Z'
    });
    assert.match(markdown, /# Mongo timeout/);
    assert.match(markdown, /## Investigation timeline[\s\S]*Checked the logs\./);
    assert.match(markdown, /## Lessons for next time[\s\S]*Add a startup check\./);
    assert.match(markdown, /## Root cause[\s\S]*Missing route\./);
    assert.match(markdown, /## Resolution[\s\S]*Added route\./);
  });

  it('chooses a longer fence when multiline error text contains backtick fences', () => {
    const error = 'first line\n```js\nthrow new Error();\n```';
    const markdown = createIncidentMarkdown({ title: 'Fence', errorMessage: error, timeline: [] });
    const fence = '````';
    assert.ok(markdown.includes(`${fence}\n${error}\n${fence}`));
  });
});
