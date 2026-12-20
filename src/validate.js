const resource = 'tasks';
const filterField = 'status';
const variant = 0;
const statuses = ['todo', 'in-progress', 'done'];

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00.000Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// Whitelist variant fields and accumulate every invalid/missing field.
function validate(body, partial = false) {
  const errors = [];
  const fields = {};
  const rules = {
    title: {
      required: true,
      valid: value => typeof value === 'string' && value.trim().length >= 1 && value.length <= 100,
      message: 'title must be a string, 1–100 characters'
    },
    description: {
      valid: value => typeof value === 'string',
      message: 'description must be a string'
    },
    status: {
      required: true,
      valid: value => statuses.includes(value),
      message: 'status must be one of: todo, in-progress, done'
    },
    dueDate: {
      valid: validDate,
      message: 'dueDate must be a valid date in YYYY-MM-DD format'
    }
  };

  for (const [field, rule] of Object.entries(rules)) {
    if (!Object.hasOwn(body, field)) {
      if (!partial && rule.required) errors.push(field + ' is required');
      continue;
    }
    const value = body[field];
    if (!rule.valid(value)) errors.push(rule.message);
    else fields[field] = value;
  }
  // Client-provided id, createdAt, updatedAt and unknown fields are ignored.
  return { fields, errors };
}

module.exports = { resource, filterField, variant, validate };
