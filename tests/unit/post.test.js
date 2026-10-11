const request = require('supertest');
const app = require('../../src/app');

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

  test('unsupported media types return 415', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .auth(user, pass)
      .set('Content-Type', 'application/json')
      .send(JSON.stringify({ text: 'unsupported' }));

    expect(res.statusCode).toBe(415);
  });
});