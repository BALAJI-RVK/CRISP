import { body, query, param } from 'express-validator';
const severities = ['low','medium','high','critical'];
const statuses = ['open','investigating','resolved'];
const allowed = ['title','description','errorMessage','severity','status','tags','rootCause','resolution','preventionNotes'];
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
  for (const [field,max] of [['errorMessage',10000],['rootCause',5000],['resolution',5000],['preventionNotes',5000]]) checks.push(body(field).optional().isString().withMessage(`${field} must be text.`).bail().isLength({max}).withMessage(`${field} is too long.`));
  checks.push(body('severity').optional().isIn(severities).withMessage('Unsupported severity.'), body('status').optional().isIn(statuses).withMessage('Unsupported status.'));
  checks.push(body('tags').optional().isArray({max:10}).withMessage('Tags must be an array with at most 10 items.'), body('tags.*').optional().isString().withMessage('Each tag must be text.').bail().trim().notEmpty().withMessage('Tags cannot be empty.').isLength({max:30}).withMessage('Tags must be 30 characters or fewer.'));
  return checks;
}
export const timelineValidator = [body().custom(value => { if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Request body must be a JSON object.'); if (Object.keys(value).some(key => key !== 'note')) throw new Error('Only note can be submitted.'); return true; }), body('note').isString().withMessage('Note must be text.').bail().trim().notEmpty().withMessage('Note cannot be empty.').isLength({max:3000}).withMessage('Note is too long.')];

const similarFields = ['title','errorMessage','description','tags'];
export const similarIncidentValidator = [
  body().custom(value => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Request body must be a JSON object.');
    const unknown = Object.keys(value).filter(key => !similarFields.includes(key));
    if (unknown.length) throw new Error(`Unsupported field: ${unknown.join(', ')}.`);
    const hasText = ['title','errorMessage','description'].some(field => typeof value[field] === 'string' && value[field].trim());
    const hasTags = Array.isArray(value.tags) && value.tags.some(tag => typeof tag === 'string' && tag.trim());
    if (!hasText && !hasTags) throw new Error('Enter a title, error message, description, or tag to find similar incidents.');
    return true;
  }),
  body('title').optional().isString().withMessage('Title must be text.').bail().isLength({max:120}).withMessage('Title is too long.'),
  body('errorMessage').optional().isString().withMessage('Error message must be text.').bail().isLength({max:10000}).withMessage('Error message is too long.'),
  body('description').optional().isString().withMessage('Description must be text.').bail().isLength({max:5000}).withMessage('Description is too long.'),
  body('tags').optional().isArray({max:10}).withMessage('Tags must be an array with at most 10 items.'),
  body('tags.*').optional().isString().withMessage('Each tag must be text.').bail().trim().isLength({max:30}).withMessage('Tags must be 30 characters or fewer.')
];
