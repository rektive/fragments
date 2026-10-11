const {
  writeFragment,
  readFragment,
  writeFragmentData,
  readFragmentData,
  listFragments,
  deleteFragment,
} = require('../../src/model/data/memory');

describe('memory/index.js data strategy', () => {
  const fragment = {
    ownerId: 'user123',
    id: 'frag123',
    type: 'text/plain',
    size: 5,
  };
  const dataBuffer = Buffer.from('hello');

  test('writeFragment() and readFragment() work correctly', async () => {
    await writeFragment(fragment);
    const result = await readFragment(fragment.ownerId, fragment.id);
    expect(result).toEqual(fragment);
  });

  test('writeFragmentData() and readFragmentData() work correctly', async () => {
    await writeFragmentData(fragment.ownerId, fragment.id, dataBuffer);
    const result = await readFragmentData(fragment.ownerId, fragment.id);
    expect(result).toEqual(dataBuffer);
  });

  test('listFragments() returns IDs when expand is false', async () => {
    await writeFragment(fragment);
    const results = await listFragments(fragment.ownerId, false);
    expect(results).toContain(fragment.id);
  });

  test('listFragments() returns empty array for non-existent user', async () => {
    const results = await listFragments('unknownUser', false);
    expect(results).toEqual([]);
  });

  test('deleteFragment() removes metadata and data', async () => {
    await writeFragment(fragment);
    await writeFragmentData(fragment.ownerId, fragment.id, dataBuffer);

    await deleteFragment(fragment.ownerId, fragment.id);

    const meta = await readFragment(fragment.ownerId, fragment.id);
    const data = await readFragmentData(fragment.ownerId, fragment.id);
    expect(meta).toBeUndefined();
    expect(data).toBeUndefined();
  });
});