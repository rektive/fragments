const { Fragment } = require('../../model/fragment');
const { createSuccessResponse, createErrorResponse } = require('../../response');
const logger = require('../../logger');

module.exports = async (req, res) => {
  try {
    const contentTypeHeader = req.get('Content-Type');

    if (!Buffer.isBuffer(req.body)) {
      return res.status(415).json(createErrorResponse(415, 'Unsupported Media Type'));
    }

    const fragment = new Fragment({
      ownerId: req.user,
      type: contentTypeHeader,
      size: req.body.length,
    });

    await fragment.save();
    await fragment.setData(req.body);

    const apiUrl = process.env.API_URL || `${req.protocol}://${req.headers.host}`;
    const location = new URL(`/v1/fragments/${fragment.id}`, apiUrl).toString();

    res.setHeader('Location', location);
    return res.status(201).json(createSuccessResponse({ fragment }));
  } catch (err) {
    logger.error({ err }, 'Error in POST /fragments');
    return res.status(500).json(createErrorResponse(500, err.message));
  }
};