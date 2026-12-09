const path = require('path');
const { Fragment } = require('../../model/fragment');
const { createErrorResponse } = require('../../response');
const logger = require('../../logger');

const extensionToMime = {
  '.txt': 'text/plain',
  '.md': 'text/markdown',
  '.html': 'text/html',
  '.csv': 'text/csv',
  '.json': 'application/json',
  '.yaml': 'application/yaml',
  '.yml': 'application/yaml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
};

module.exports = async (req, res) => {
  try {
    const ext = path.extname(req.params.id);
    const id = ext ? req.params.id.slice(0, -ext.length) : req.params.id;
    const fragment = await Fragment.byId(req.user, id);
    const rawData = await fragment.getData();

    let targetType = fragment.mimeType;

    if (ext) {
      targetType = extensionToMime[ext.toLowerCase()];
      if (!targetType || !fragment.formats.includes(targetType)) {
        return res.status(415).json(createErrorResponse(415, 'Unsupported conversion format'));
      }
    } else {
      const acceptHeader = req.get('Accept');
      if (acceptHeader && !acceptHeader.includes('*/*')) {
        const requestedType = acceptHeader.split(',')[0].split(';')[0].trim();
        if (!fragment.formats.includes(requestedType)) {
          return res.status(415).json(createErrorResponse(415, 'Unsupported Accept media type'));
        }
        targetType = requestedType;
      }
    }

    const { data, contentType } = await fragment.convertData(rawData, targetType);
    res.setHeader('Content-Type', contentType);
    return res.status(200).send(data);
  } catch (err) {
    logger.error({ err }, 'Error in GET /fragments/:id');
    return res.status(404).json(createErrorResponse(404, 'Fragment not found'));
  }
};
