// src/routes/index.js

const express = require('express');
const { version, author } = require('../../package.json');
const { authenticate } = require('../auth');

const router = express.Router();

/**
 * Expose all of our API routes on /v1/* to include an API version.
 * Protect them all with middleware so you have to be authenticated
 */
router.use(`/v1`, authenticate(), require('./api'));

/**
 * Define a simple health check route.
 */
router.get('/', (req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.status(200).json({
    status: 'ok',
    description: 'fragments service running',
    author,
    githubUrl: 'https://github.com/rektive/fragments',
    version,
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;