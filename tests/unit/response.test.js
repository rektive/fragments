const { createErrorResponse, createSuccessResponse } = require('../../src/response');

describe('API Responses', () => {
  test('createErrorResponse()', () => {
    const errorResponse = createErrorResponse(404, 'not found');
    expect(errorResponse).toEqual({
      status: 'error',
      error: { code: 404, message: 'not found' },
    });
  });

  test('createSuccessResponse()', () => {
    const successResponse = createSuccessResponse();
    expect(successResponse).toEqual({ status: 'ok' });
  });

  test('createSuccessResponse(data)', () => {
    const successResponse = createSuccessResponse({ a: 1, b: 2 });
    expect(successResponse).toEqual({ status: 'ok', a: 1, b: 2 });
  });
});