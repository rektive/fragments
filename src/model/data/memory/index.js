const MemoryDB = require('./memory-db');

const data = new MemoryDB();
const metadata = new MemoryDB();

function writeFragment(fragment) {
  const serialized = JSON.stringify(fragment);
  return metadata.put(fragment.ownerId, fragment.id, serialized);
}

async function readFragment(ownerId, id) {
  const serialized = await metadata.get(ownerId, id);
  return typeof serialized === 'string' ? JSON.parse(serialized) : serialized;
}

function writeFragmentData(ownerId, id, buffer) {
  return data.put(ownerId, id, buffer);
}

function readFragmentData(ownerId, id) {
  return data.get(ownerId, id);
}

async function listFragments(ownerId, expand = false) {
  const fragments = await metadata.query(ownerId);

  if (!fragments || fragments.length === 0) {
    return [];
  }

  if (expand) {
    return fragments.map((fragment) =>
      typeof fragment === 'string' ? JSON.parse(fragment) : fragment
    );
  }

  return fragments.map((fragment) => {
    const parsed = typeof fragment === 'string' ? JSON.parse(fragment) : fragment;
    return parsed.id;
  });
}

function deleteFragment(ownerId, id) {
  return Promise.all([
    metadata.del(ownerId, id),
    data.del(ownerId, id),
  ]);
}

module.exports = {
  listFragments,
  writeFragment,
  readFragment,
  writeFragmentData,
  readFragmentData,
  deleteFragment,
};