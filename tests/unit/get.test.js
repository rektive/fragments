const request = require('supertest');
const app = require('../../src/app');
const { Fragment } = require('../../src/model/fragment');

describe('GET /v1/fragments', () => {
  const user = 'test-user1@fragments-testing.com';
  const pass = 'test-password1';

  test('unauthenticated requests are denied', () => request(app).get('/v1/fragments').expect(401));

  test('incorrect credentials are denied', () =>
    request(app).get('/v1/fragments').auth('invalid@email.com', 'incorrect_password').expect(401));

  test('authenticated users get a fragments array', async () => {
    const res = await request(app)
      .get('/v1/fragments')
      .auth(user, pass);
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(Array.isArray(res.body.fragments)).toBe(true);
  });

  test('authenticated users can request expanded fragments using ?expand=1', async () => {
    await request(app)
      .post('/v1/fragments')
      .auth(user, pass)
      .set('Content-Type', 'text/plain')
      .send('Sample text data for expand test');

    const res = await request(app)
      .get('/v1/fragments?expand=1')
      .auth(user, pass);

    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(Array.isArray(res.body.fragments)).toBe(true);
    expect(res.body.fragments.length).toBeGreaterThan(0);
    expect(typeof res.body.fragments[0]).toBe('object');
  });

  test('returns 500 when Fragment.byUser throws an error', async () => {
    const spy = jest.spyOn(Fragment, 'byUser').mockRejectedValueOnce(new Error('Internal DB failure'));

    const res = await request(app)
      .get('/v1/fragments')
      .auth(user, pass);

    expect(res.statusCode).toBe(500);
    expect(res.body.status).toBe('error');
    expect(res.body.error.code).toBe(500);

    spy.mockRestore();
  });
});