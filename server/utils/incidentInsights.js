const severityLevels = ['low', 'medium', 'high', 'critical'];

export function formatIncidentInsights(facets = {}) {
  const summary = facets.summary?.[0] || { total: 0, active: 0, resolved: 0 };
  const resolution = facets.resolutionTime?.[0];
  const total = summary.total || 0;
  const resolved = summary.resolved || 0;
  const severityCounts = new Map((facets.severity || []).map(item => [item._id, item.count]));

  return {
    total,
    active: summary.active || 0,
    resolved,
    resolutionRate: total ? Math.round((resolved / total) * 1000) / 10 : 0,
    averageElapsedResolutionMs: Number.isFinite(resolution?.averageMs) ? Math.round(resolution.averageMs) : null,
    resolvedWithTimestamps: resolution?.count || 0,
    severityDistribution: severityLevels.map(severity => ({ severity, count: severityCounts.get(severity) || 0 })),
    topTags: facets.tags || []
  };
}
