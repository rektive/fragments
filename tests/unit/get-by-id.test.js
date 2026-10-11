const request = require('supertest');
const app = require('../../src/app');

describe('GET /v1/fragments/:id', () => {
  const user = 'test-user1@fragments-testing.com';
  const pass = 'test-password1';

  test('unauthenticated requests return 401', async () => {
    const res = await request(app).get('/v1/fragments/some-id');
    expect(res.statusCode).toBe(401);
  });

  test('returns 404 for non-existent fragment ID', async () => {
    const res = await request(app)
      .get('/v1/fragments/non-existent-id')
      .auth(user, pass);
    expect(res.statusCode).toBe(404);
  });

  test('authenticated users can retrieve fragment data by ID', async () => {
    const textData = 'Retrieving fragment content';
    const postRes = await request(app)
      .post('/v1/fragments')
      .auth(user, pass)
      .set('Content-Type', 'text/plain')
      .send(textData);

    expect(postRes.statusCode).toBe(201);
    const fragmentId = postRes.body.fragment.id;

    const getRes = await request(app)
      .get(`/v1/fragments/${fragmentId}`)
      .auth(user, pass);

    expect(getRes.statusCode).toBe(200);
    expect(getRes.headers['content-type']).toMatch(/text\/plain/);
    expect(getRes.text).toBe(textData);
  });
});