import { body, query, param } from 'express-validator';
const severities = ['low','medium','high','critical'];
const statuses = ['open','investigating','resolved'];
const allowed = ['title','description','errorMessage','severity','status','tags','rootCause','resolution'];
export const listValidators = [query('search').optional().isString().withMessage('Search must be text.'), query('status').optional().isIn(statuses).withMessage('Unsupported status.'), query('severity').optional().isIn(severities).withMessage('Unsupported severity.'), query('tag').optional().isString().trim().notEmpty().isLength({max:30}).withMessage('Tag must be 1–30 characters.')];
export const idValidator = [param('id').isMongoId().withMessage('Invalid incident ID.')];
export function validateIncidentBody({partial=false}={}) {
  const checks = [body().custom((value,{req}) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Request body must be a JSON object.');
    const unknown = Object.keys(value).filter(key => !allowed.includes(key));
    if (unknown.length) throw new Error(`Unsupported or protected field: ${unknown.join(', ')}.`);
    if (partial && Object.keys(value).length === 0) throw new Error('Provide at least one field to update.');
    return true;
  })];
  for (const field of ['title','description']) {
    const rule = body(field);
    checks.push(partial ? rule.optional().isString().withMessage(`${field} must be text.`).bail().trim().notEmpty().withMessage(`${field} cannot be empty.`).isLength({max:field==='title'?120:5000}).withMessage(`${field} is too long.`) : rule.exists().withMessage(`${field} is required.`).bail().isString().withMessage(`${field} must be text.`).bail().trim().notEmpty().withMessage(`${field} is required.`).isLength({max:field==='title'?120:5000}).withMessage(`${field} is too long.`));
  }
  for (const [field,max] of [['errorMessage',10000],['rootCause',5000],['resolution',5000]]) checks.push(body(field).optional().isString().withMessage(`${field} must be text.`).bail().isLength({max}).withMessage(`${field} is too long.`));
  checks.push(body('severity').optional().isIn(severities).withMessage('Unsupported severity.'), body('status').optional().isIn(statuses).withMessage('Unsupported status.'));
  checks.push(body('tags').optional().isArray({max:10}).withMessage('Tags must be an array with at most 10 items.'), body('tags.*').optional().isString().withMessage('Each tag must be text.').bail().trim().notEmpty().withMessage('Tags cannot be empty.').isLength({max:30}).withMessage('Tags must be 30 characters or fewer.'));
  return checks;
}
export const timelineValidator = [body().custom(value => { if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Request body must be a JSON object.'); if (Object.keys(value).some(key => key !== 'note')) throw new Error('Only note can be submitted.'); return true; }), body('note').isString().withMessage('Note must be text.').bail().trim().notEmpty().withMessage('Note cannot be empty.').isLength({max:3000}).withMessage('Note is too long.')];
