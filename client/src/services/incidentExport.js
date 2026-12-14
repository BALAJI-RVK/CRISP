function formatDate(value) {
  if (!value) return 'Not recorded';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Not recorded' : date.toISOString();
}

function codeFence(value) {
  const runs = [...(value.match(/`+/g) || [])].map(run => run.length);
  return '`'.repeat(Math.max(3, ...runs.map(length => length + 1)));
}

export function createIncidentMarkdown(incident) {
  const error = incident.errorMessage || 'Not recorded';
  const fence = codeFence(error);
  const timeline = [...(incident.timeline || [])]
    .sort((left, right) => new Date(left.createdAt) - new Date(right.createdAt))
    .map(entry => `- **${formatDate(entry.createdAt)}** — ${entry.note}`);

  return [
    `# ${incident.title}`,
    '',
    `- **Incident ID:** ${incident._id}`,
    `- **Status:** ${incident.status}`,
    `- **Severity:** ${incident.severity}`,
    `- **Technology tags:** ${(incident.tags || []).join(', ') || 'None'}`,
    `- **Created:** ${formatDate(incident.createdAt)}`,
    `- **Resolved:** ${formatDate(incident.resolvedAt)}`,
    '',
    '## Description',
    '',
    incident.description || 'Not recorded',
    '',
    '## Error message',
    '',
    fence,
    error,
    fence,
    '',
    '## Investigation timeline',
    '',
    ...(timeline.length ? timeline : ['No investigation notes recorded.']),
    '',
    '## Root cause',
    '',
    incident.rootCause || 'Not recorded',
    '',
    '## Resolution',
    '',
    incident.resolution || 'Not recorded',
    '',
    '## Lessons for next time.',
    '',
    incident.preventionNotes || 'Not recorded',
    ''
  ].join('\n');
}

export function downloadIncidentMarkdown(incident) {
  const baseName = (incident.title || 'incident').normalize('NFKD').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'incident';
  const identifier = String(incident._id || 'record').slice(-8).replace(/[^a-z0-9]/gi, '');
  const blob = new Blob([createIncidentMarkdown(incident)], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${baseName}-${identifier || 'record'}.md`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
