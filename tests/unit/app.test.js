const request = require('supertest');
const app = require('../../src/app');

describe('App', () => {
  test('should return 404 for unsupported routes', async () => {
    const res = await request(app).get('/this-route-does-not-exist');
    expect(res.statusCode).toBe(404);
    expect(res.body.status).toBe('error');
    expect(res.body.error.code).toBe(404);
    expect(res.body.error.message).toBe('not found');
  });

  test('should handle server errors with 500 status', async () => {
    let appWithError;
    jest.isolateModules(() => {
      jest.doMock('../../src/routes', () => {
        const express = require('express');
        const router = express.Router();
        router.get('/test-error', (req, res, next) => {
          const err = new Error('Test server error');
          err.status = 500;
          next(err);
        });
        return router;
      });
      appWithError = require('../../src/app');
    });

    const res = await request(appWithError).get('/test-error');
    expect(res.statusCode).toBe(500);
    expect(res.body.status).toBe('error');
    expect(res.body.error.code).toBe(500);
    expect(res.body.error.message).toBe('Test server error');
  });

  test('should default to 500 and default message when error has no status or message', async () => {
    let appWithError;
    jest.isolateModules(() => {
      jest.doMock('../../src/routes', () => {
        const express = require('express');
        const router = express.Router();
        router.get('/test-default-error', (req, res, next) => {
          const err = new Error();
          delete err.message;
          next(err);
        });
        return router;
      });
      appWithError = require('../../src/app');
    });

    const res = await request(appWithError).get('/test-default-error');
    expect(res.statusCode).toBe(500);
    expect(res.body.status).toBe('error');
    expect(res.body.error.code).toBe(500);
    expect(res.body.error.message).toBe('unable to process request');
  });
});