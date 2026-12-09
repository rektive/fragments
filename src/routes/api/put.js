const contentType = require('content-type');
const { Fragment } = require('../../model/fragment');
const { createSuccessResponse, createErrorResponse } = require('../../response');
const logger = require('../../logger');

module.exports = async (req, res) => {
  try {
    if (!Buffer.isBuffer(req.body)) {
      return res.status(415).json(createErrorResponse(415, 'Unsupported Media Type'));
    }

    const fragment = await Fragment.byId(req.user, req.params.id);
    const contentTypeHeader = req.get('Content-Type');
    const { type } = contentType.parse(contentTypeHeader);

    if (type !== fragment.mimeType) {
      return res
        .status(400)
        .json(createErrorResponse(400, 'Content-Type does not match existing fragment type'));
    }

    fragment.type = contentTypeHeader;
    await fragment.setData(req.body);

    const apiUrl = process.env.API_URL || `${req.protocol}://${req.headers.host}`;
    const location = new URL(`/v1/fragments/${fragment.id}`, apiUrl).toString();

    res.setHeader('Location', location);
    return res.status(200).json(createSuccessResponse({ fragment }));
  } catch (err) {
    if (err.message && err.message.includes('not found')) {
      logger.warn({ err, id: req.params.id }, 'Fragment not found in PUT /fragments/:id');
      return res.status(404).json(createErrorResponse(404, 'Fragment not found'));
    }
    logger.error({ err }, 'Error in PUT /fragments/:id');
    return res.status(500).json(createErrorResponse(500, err.message));
  }
};
