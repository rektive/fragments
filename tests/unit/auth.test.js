describe('auth/index.js configuration loader', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  test('throws error if both Cognito and Basic Auth configurations exist', () => {
    process.env.AWS_COGNITO_POOL_ID = 'mock-pool-id';
    process.env.AWS_COGNITO_CLIENT_ID = 'mock-client-id';
    process.env.HTPASSWD_FILE = '.htpasswd';

    expect(() => require('../../src/auth')).toThrow(
      'env contains configuration for both AWS Cognito and HTTP Basic Auth. Only one is allowed.'
    );
  });

  test('throws error if no authorization configuration is found', () => {
    delete process.env.AWS_COGNITO_POOL_ID;
    delete process.env.AWS_COGNITO_CLIENT_ID;
    delete process.env.HTPASSWD_FILE;

    expect(() => require('../../src/auth')).toThrow(
      'missing env vars: no authorization configuration found'
    );
  });

  test('loads cognito strategy when only Cognito credentials are provided', () => {
    process.env.AWS_COGNITO_POOL_ID = 'mock-pool-id';
    process.env.AWS_COGNITO_CLIENT_ID = 'mock-client-id';
    delete process.env.HTPASSWD_FILE;

    jest.doMock('../../src/auth/cognito', () => ({
      strategy: jest.fn(),
      authenticate: jest.fn(),
    }));

    const auth = require('../../src/auth');
    expect(auth).toBeDefined();
    expect(typeof auth.strategy).toBe('function');
  });

  test('throws error if Basic Auth is used in production environment', () => {
    delete process.env.AWS_COGNITO_POOL_ID;
    delete process.env.AWS_COGNITO_CLIENT_ID;
    process.env.HTPASSWD_FILE = '.htpasswd';
    process.env.NODE_ENV = 'production';

    expect(() => require('../../src/auth')).toThrow(
      'missing env vars: no authorization configuration found'
    );
  });
});