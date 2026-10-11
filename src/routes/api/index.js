const express = require('express');
const contentType = require('content-type');
const { Fragment } = require('../../model/fragment');

const router = express.Router();

const rawBody = () =>
  express.raw({
    inflate: true,
    limit: '5mb',
    type: (req) => {
      try {
        const { type } = contentType.parse(req);
        return Fragment.isSupportedType(type);
      } catch {
        return false;
      }
    },
  });

router.post('/fragments', rawBody(), require('./post'));
router.get('/fragments', require('./get'));
router.get('/fragments/:id', require('./get-by-id'));

module.exports = router;