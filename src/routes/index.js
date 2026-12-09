const express = require('express');
const { hostname } = require('os');
const { version, author } = require('../../package.json');
const { authenticate } = require('../auth');
const { createSuccessResponse } = require('../response');

const router = express.Router();

router.use(`/v1`, authenticate(), require('./api'));

router.get('/', (req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.status(200).json(
    createSuccessResponse({
      description: 'fragments service running',
      author,
      githubUrl: 'https://github.com/rektive/fragments',
      version,
      timestamp: new Date().toISOString(),
      hostname: hostname(),
    })
  );
});

module.exports = router;
