const fs = require('fs/promises');
const path = require('path');
const { resource } = require('./validate');

const dataFile = path.join(__dirname, '..', 'data', resource + '.json');

// Serialize reads and writes so concurrent requests cannot lose updates.
let queue = Promise.resolve();
function withLock(action) {
  const result = queue.then(action);
  queue = result.catch(() => {});
  return result;
}

async function load() {
  try {
    const text = await fs.readFile(dataFile, 'utf8');
    const records = JSON.parse(text);
    if (!Array.isArray(records)) throw new Error('Data file must be an array');
    return records;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    await fs.mkdir(path.dirname(dataFile), { recursive: true });
    await fs.writeFile(dataFile, '[]\n', 'utf8');
    return [];
  }
}

async function save(records) {
  const temporary = dataFile + '.tmp';
  await fs.writeFile(temporary, JSON.stringify(records, null, 2) + '\n', 'utf8');
  await fs.rename(temporary, dataFile);
}

function readAll() {
  return withLock(load);
}

function mutate(action) {
  return withLock(async () => {
    const records = await load();
    const result = await action(records);
    await save(records);
    return result;
  });
}

module.exports = { readAll, mutate };
