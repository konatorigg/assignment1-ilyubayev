const { randomUUID } = require('crypto');
const { readAll, mutate } = require('./storage');
const { resource, filterField, variant, validate } = require('./validate');
const { HttpError, sendJson, parseBody } = require('./utils');

const base = '/api/' + resource;
const endpoints = [
  'GET /',
  'GET ' + base + '?' + filterField + '=<value>',
  'GET ' + base + '/:id',
  'POST ' + base,
  'PUT ' + base + '/:id',
  'PATCH ' + base + '/:id',
  'DELETE ' + base + '/:id'
];

function info(req, res) {
  sendJson(res, 200, {
    data: {
      fullName: 'Ali Ilyubayev',
      group: 'SE-2532',
      variant,
      resource,
      endpoints
    }
  });
}

async function list(req, res, url) {
  let records = await readAll();
  if (url.searchParams.has(filterField)) {
    const value = url.searchParams.get(filterField).toLowerCase();
    records = records.filter(record =>
      typeof record[filterField] === 'string' &&
      record[filterField].toLowerCase() === value
    );
  }
  sendJson(res, 200, { count: records.length, data: records });
}

function findIndex(records, id) {
  const index = records.findIndex(record => record.id === id);
  if (index === -1) throw new HttpError(404, 'Record not found');
  return index;
}

async function getOne(req, res, id) {
  const records = await readAll();
  sendJson(res, 200, { data: records[findIndex(records, id)] });
}

function validated(body, partial = false) {
  const { fields, errors } = validate(body, partial);
  if (errors.length) throw new HttpError(400, 'Validation failed', errors);
  return fields;
}

async function create(req, res) {
  const fields = validated(await parseBody(req));
  const now = new Date().toISOString();
  const record = { id: randomUUID(), ...fields, createdAt: now, updatedAt: now };
  await mutate(records => { records.push(record); });
  sendJson(res, 201, { data: record }, { Location: base + '/' + record.id });
}

async function update(req, res, id, partial) {
  // Check existence before reading/validating the body, as required.
  findIndex(await readAll(), id);
  const fields = validated(await parseBody(req), partial);
  const record = await mutate(records => {
    const index = findIndex(records, id);
    const old = records[index];
    const next = {
      ...(partial ? old : { id: old.id, createdAt: old.createdAt }),
      ...fields,
      updatedAt: new Date().toISOString()
    };
    records[index] = next;
    return next;
  });
  sendJson(res, 200, { data: record });
}

async function remove(req, res, id) {
  await mutate(records => { records.splice(findIndex(records, id), 1); });
  sendJson(res, 204);
}

module.exports = { info, list, getOne, create, update, remove, base };
