const request = require('supertest');
const app = require('../../src/app');

describe('GET /v1/fragments/:id and /v1/fragments/:id/metadata', () => {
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

  test('returns 404 for non-existent fragment metadata', async () => {
    const res = await request(app)
      .get('/v1/fragments/non-existent-id/metadata')
      .auth(user, pass);
    expect(res.statusCode).toBe(404);
  });

  test('authenticated users can retrieve fragment data and metadata by ID', async () => {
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

    const metaRes = await request(app)
      .get(`/v1/fragments/${fragmentId}/metadata`)
      .auth(user, pass);

    expect(metaRes.statusCode).toBe(200);
    expect(metaRes.body.status).toBe('ok');
    expect(metaRes.body.fragment.id).toBe(fragmentId);
    expect(metaRes.body.fragment.type).toBe('text/plain');
  });

  test('returns markdown as markdown and converts markdown to html via Accept header and .html extension', async () => {
    const mdData = '# Hello Markdown';
    const postRes = await request(app)
      .post('/v1/fragments')
      .auth(user, pass)
      .set('Content-Type', 'text/markdown')
      .send(mdData);

    const fragmentId = postRes.body.fragment.id;

    const mdRes = await request(app)
      .get(`/v1/fragments/${fragmentId}`)
      .auth(user, pass)
      .set('Accept', 'text/markdown');

    expect(mdRes.statusCode).toBe(200);
    expect(mdRes.headers['content-type']).toMatch(/text\/markdown/);
    expect(mdRes.text).toBe(mdData);

    const htmlRes = await request(app)
      .get(`/v1/fragments/${fragmentId}`)
      .auth(user, pass)
      .set('Accept', 'text/html');

    expect(htmlRes.statusCode).toBe(200);
    expect(htmlRes.headers['content-type']).toMatch(/text\/html/);
    expect(htmlRes.text).toContain('<h1>Hello Markdown</h1>');

    const extRes = await request(app)
      .get(`/v1/fragments/${fragmentId}.html`)
      .auth(user, pass);

    expect(extRes.statusCode).toBe(200);
    expect(extRes.headers['content-type']).toMatch(/text\/html/);
    expect(extRes.text).toContain('<h1>Hello Markdown</h1>');
  });

  test('returns 415 when requesting an unsupported conversion type', async () => {
    const postRes = await request(app)
      .post('/v1/fragments')
      .auth(user, pass)
      .set('Content-Type', 'text/plain')
      .send('Plain text cannot become HTML');

    const fragmentId = postRes.body.fragment.id;

    const acceptRes = await request(app)
      .get(`/v1/fragments/${fragmentId}`)
      .auth(user, pass)
      .set('Accept', 'text/html');

    expect(acceptRes.statusCode).toBe(415);

    const extRes = await request(app)
      .get(`/v1/fragments/${fragmentId}.html`)
      .auth(user, pass);

    expect(extRes.statusCode).toBe(415);
  });
});
