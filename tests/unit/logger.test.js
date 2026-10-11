describe('logger', () => {
  const originalEnv = process.env.FRAGMENTS_LOG_LEVEL;

  afterEach(() => {
    process.env.FRAGMENTS_LOG_LEVEL = originalEnv;
  });

  test('creates logger with debug level and transport when FRAGMENTS_LOG_LEVEL is debug', () => {
    process.env.FRAGMENTS_LOG_LEVEL = 'debug';
    let logger;
    jest.isolateModules(() => {
      logger = require('../../src/logger');
    });
    expect(logger.level).toBe('debug');
  });
});