const stopWords = new Set([
  'a','an','and','are','as','at','be','been','but','by','for','from','had','has','have',
  'in','into','is','it','its','of','on','or','our','that','the','then','there','this',
  'to','was','we','were','when','with','you','your','again','error','issue','failed','failure'
]);

export function extractKeywords(value = '') {
  if (typeof value !== 'string') return [];
  return [...new Set((value.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu) || [])
    .filter(word => word.length > 1 && !stopWords.has(word)))];
}

function shared(left, right) {
  const rightWords = new Set(right);
  return left.filter(word => rightWords.has(word));
}

function normalizedTags(tags = []) {
  return [...new Set(tags.filter(tag => typeof tag === 'string').map(tag => tag.trim().toLowerCase()).filter(Boolean))];
}

export function scoreSimilarIncident(input, incident) {
  const title = shared(extractKeywords(input.title), extractKeywords(incident.title));
  const errorMessage = shared(extractKeywords(input.errorMessage), extractKeywords(incident.errorMessage));
  const description = shared(extractKeywords(input.description), extractKeywords(incident.description));
  const incidentTags = new Set(normalizedTags(incident.tags));
  const tags = normalizedTags(input.tags).filter(tag => incidentTags.has(tag));
  const matchingKeywords = [...new Set([...title, ...errorMessage, ...tags, ...description])];
  const score = title.length * 3 + errorMessage.length * 3 + tags.length * 2 + description.length;
  return { score, matchingKeywords };
}

export function findSimilarIncidents(input, incidents, limit = 3) {
  return incidents.map(incident => ({ incident, ...scoreSimilarIncident(input, incident) }))
    .filter(match => match.score > 0)
    .sort((left, right) => right.score - left.score
      || Number(right.incident.status === 'resolved') - Number(left.incident.status === 'resolved')
      || new Date(right.incident.updatedAt || 0) - new Date(left.incident.updatedAt || 0))
    .slice(0, Math.min(3, Math.max(0, limit)))
    .map(({ incident, matchingKeywords }) => ({
      _id: incident._id,
      title: incident.title,
      status: incident.status,
      severity: incident.severity,
      matchingKeywords
    }));
}
