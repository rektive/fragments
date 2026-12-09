const request = require('supertest');
const sharp = require('sharp');
const app = require('../../src/app');
const { Fragment } = require('../../src/model/fragment');

describe('PUT, DELETE, and full format conversions', () => {
  const userEmail = 'test-user1@fragments-testing.com';
  const userPassword = 'test-password1';

  test('authenticated user can update a fragment with PUT /v1/fragments/:id', async () => {
    const postRes = await request(app)
      .post('/v1/fragments')
      .auth(userEmail, userPassword)
      .set('Content-Type', 'text/plain')
      .send('initial content');

    expect(postRes.statusCode).toBe(201);
    const { id } = postRes.body.fragment;

    const putRes = await request(app)
      .put(`/v1/fragments/${id}`)
      .auth(userEmail, userPassword)
      .set('Content-Type', 'text/plain')
      .send('updated content');

    expect(putRes.statusCode).toBe(200);
    expect(putRes.body.fragment.id).toBe(id);
    expect(putRes.body.fragment.size).toBe(15);

    const getRes = await request(app)
      .get(`/v1/fragments/${id}`)
      .auth(userEmail, userPassword);

    expect(getRes.statusCode).toBe(200);
    expect(getRes.text).toBe('updated content');
  });

  test('PUT /v1/fragments/:id returns 400 when Content-Type mismatches existing fragment', async () => {
    const postRes = await request(app)
      .post('/v1/fragments')
      .auth(userEmail, userPassword)
      .set('Content-Type', 'text/plain')
      .send('hello');

    const { id } = postRes.body.fragment;

    const putRes = await request(app)
      .put(`/v1/fragments/${id}`)
      .auth(userEmail, userPassword)
      .set('Content-Type', 'application/json')
      .send('{"hello":"world"}');

    expect(putRes.statusCode).toBe(400);
  });

  test('PUT /v1/fragments/:id returns 415 for unsupported Content-Type', async () => {
    const putRes = await request(app)
      .put('/v1/fragments/some-id')
      .auth(userEmail, userPassword)
      .set('Content-Type', 'application/octet-stream')
      .send('binary');

    expect(putRes.statusCode).toBe(415);
  });

  test('PUT /v1/fragments/:id returns 404 for nonexistent fragment', async () => {
    const putRes = await request(app)
      .put('/v1/fragments/does-not-exist')
      .auth(userEmail, userPassword)
      .set('Content-Type', 'text/plain')
      .send('hello');

    expect(putRes.statusCode).toBe(404);
  });

  test('authenticated user can delete a fragment with DELETE /v1/fragments/:id', async () => {
    const postRes = await request(app)
      .post('/v1/fragments')
      .auth(userEmail, userPassword)
      .set('Content-Type', 'text/plain')
      .send('to be deleted');

    const { id } = postRes.body.fragment;

    const delRes = await request(app)
      .delete(`/v1/fragments/${id}`)
      .auth(userEmail, userPassword);

    expect(delRes.statusCode).toBe(200);

    const getRes = await request(app)
      .get(`/v1/fragments/${id}`)
      .auth(userEmail, userPassword);

    expect(getRes.statusCode).toBe(404);
  });

  test('DELETE /v1/fragments/:id returns 404 for nonexistent fragment', async () => {
    const delRes = await request(app)
      .delete('/v1/fragments/nonexistent-id')
      .auth(userEmail, userPassword);

    expect(delRes.statusCode).toBe(404);
  });

  test('GET /v1/fragments/:id/info returns metadata and 404 if missing', async () => {
    const postRes = await request(app)
      .post('/v1/fragments')
      .auth(userEmail, userPassword)
      .set('Content-Type', 'text/plain')
      .send('info test');

    const { id } = postRes.body.fragment;

    const infoRes = await request(app)
      .get(`/v1/fragments/${id}/info`)
      .auth(userEmail, userPassword);

    expect(infoRes.statusCode).toBe(200);
    expect(infoRes.body.fragment.id).toBe(id);

    const missingInfo = await request(app)
      .get('/v1/fragments/missing-id/info')
      .auth(userEmail, userPassword);

    expect(missingInfo.statusCode).toBe(404);
  });

  test('text/markdown, text/html, text/csv, application/json, and application/yaml conversions', async () => {
    const mdFrag = new Fragment({ ownerId: 'u1', type: 'text/markdown' });
    const mdHtml = await mdFrag.convertData(Buffer.from('# Title'), 'text/html');
    expect(mdHtml.data.toString()).toContain('<h1>Title</h1>');
    const mdTxt = await mdFrag.convertData(Buffer.from('# Title'), 'text/plain');
    expect(mdTxt.data.toString().trim()).toBe('Title');

    const htmlFrag = new Fragment({ ownerId: 'u1', type: 'text/html' });
    const htmlTxt = await htmlFrag.convertData(Buffer.from('<p>Hello</p>'), 'text/plain');
    expect(htmlTxt.data.toString()).toBe('Hello');

    const csvFrag = new Fragment({ ownerId: 'u1', type: 'text/csv' });
    const csvJson = await csvFrag.convertData(Buffer.from('name,age\nAlice,20'), 'application/json');
    expect(JSON.parse(csvJson.data.toString())).toEqual([{ name: 'Alice', age: '20' }]);
    const csvTxt = await csvFrag.convertData(Buffer.from('name,age\nAlice,20'), 'text/plain');
    expect(csvTxt.data.toString()).toBe('name,age\nAlice,20');

    const jsonFrag = new Fragment({ ownerId: 'u1', type: 'application/json' });
    const jsonYaml = await jsonFrag.convertData(Buffer.from('{"a":1}'), 'application/yaml');
    expect(jsonYaml.data.toString()).toContain('a: 1');
    const jsonTxt = await jsonFrag.convertData(Buffer.from('{"a":1}'), 'text/plain');
    expect(jsonTxt.data.toString()).toBe('{"a":1}');

    const yamlFrag = new Fragment({ ownerId: 'u1', type: 'application/yaml' });
    const yamlJson = await yamlFrag.convertData(Buffer.from('a: 1'), 'application/json');
    expect(JSON.parse(yamlJson.data.toString())).toEqual({ a: 1 });
    const yamlTxt = await yamlFrag.convertData(Buffer.from('a: 1'), 'text/plain');
    expect(yamlTxt.data.toString()).toBe('a: 1');
  });

  test('image conversions via sharp (PNG -> JPEG, WEBP, GIF, AVIF)', async () => {
    const pngBuffer = await sharp({
      create: {
        width: 10,
        height: 10,
        channels: 4,
        background: { r: 255, g: 0, b: 0, alpha: 1 },
      },
    })
      .png()
      .toBuffer();

    const postRes = await request(app)
      .post('/v1/fragments')
      .auth(userEmail, userPassword)
      .set('Content-Type', 'image/png')
      .send(pngBuffer);

    expect(postRes.statusCode).toBe(201);
    const { id } = postRes.body.fragment;

    const jpgRes = await request(app)
      .get(`/v1/fragments/${id}.jpg`)
      .auth(userEmail, userPassword);
    expect(jpgRes.statusCode).toBe(200);
    expect(jpgRes.headers['content-type']).toBe('image/jpeg');

    const webpRes = await request(app)
      .get(`/v1/fragments/${id}`)
      .auth(userEmail, userPassword)
      .set('Accept', 'image/webp');
    expect(webpRes.statusCode).toBe(200);
    expect(webpRes.headers['content-type']).toBe('image/webp');

    const badConv = await request(app)
      .get(`/v1/fragments/${id}.txt`)
      .auth(userEmail, userPassword);
    expect(badConv.statusCode).toBe(415);
  });
});
