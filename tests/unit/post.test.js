const request = require('supertest');
const app = require('../../src/app');
const { Fragment } = require('../../src/model/fragment');

describe('POST /v1/fragments', () => {
  const user = 'test-user1@fragments-testing.com';
  const pass = 'test-password1';

  test('unauthenticated requests are rejected with 401', async () => {
    const res = await request(app).post('/v1/fragments').send('Hello World');
    expect(res.statusCode).toBe(401);
  });

  test('authenticated users can create a plain text fragment', async () => {
    const textData = 'Hello Fragment Server';
    const res = await request(app)
      .post('/v1/fragments')
      .auth(user, pass)
      .set('Content-Type', 'text/plain')
      .send(textData);

    expect(res.statusCode).toBe(201);
    expect(res.body.status).toBe('ok');
    expect(res.body.fragment).toBeDefined();
    expect(res.body.fragment.type).toBe('text/plain');
    expect(res.body.fragment.size).toBe(Buffer.byteLength(textData));
    expect(res.headers.location).toMatch(new RegExp(`/v1/fragments/${res.body.fragment.id}`));
  });

  test('authenticated users can create a markdown fragment', async () => {
    const mdData = '# Title\n\nSome markdown content';
    const res = await request(app)
      .post('/v1/fragments')
      .auth(user, pass)
      .set('Content-Type', 'text/markdown')
      .send(mdData);

    expect(res.statusCode).toBe(201);
    expect(res.body.fragment.type).toBe('text/markdown');
    expect(res.body.fragment.size).toBe(Buffer.byteLength(mdData));
  });

  test('authenticated users can create a json fragment', async () => {
    const jsonData = JSON.stringify({ service: 'fragments', version: 2 });
    const res = await request(app)
      .post('/v1/fragments')
      .auth(user, pass)
      .set('Content-Type', 'application/json')
      .send(jsonData);

    expect(res.statusCode).toBe(201);
    expect(res.body.fragment.type).toBe('application/json');
    expect(res.body.fragment.size).toBe(Buffer.byteLength(jsonData));
  });

  test('unsupported media types return 415', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .auth(user, pass)
      .set('Content-Type', 'application/octet-stream')
      .send(Buffer.from([1, 2, 3, 4]));

    expect(res.statusCode).toBe(415);
  });

  test('returns 500 when saving fragment fails', async () => {
    const spy = jest.spyOn(Fragment.prototype, 'save').mockRejectedValueOnce(new Error('Save error'));

    const res = await request(app)
      .post('/v1/fragments')
      .auth(user, pass)
      .set('Content-Type', 'text/plain')
      .send('test error');

    expect(res.statusCode).toBe(500);
    spy.mockRestore();
  });
});
