const { Fragment } = require('../../model/fragment');
const { createSuccessResponse, createErrorResponse } = require('../../response');
const logger = require('../../logger');

module.exports = async (req, res) => {
  try {
    await Fragment.byId(req.user, req.params.id);
    await Fragment.delete(req.user, req.params.id);
    res.status(200).json(createSuccessResponse());
  } catch (err) {
    logger.warn({ err, id: req.params.id }, 'Unable to delete fragment');
    res.status(404).json(createErrorResponse(404, 'Fragment not found'));
  }
};
