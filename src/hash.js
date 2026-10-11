const crypto = require('crypto');

module.exports = (email) => {
  if (!email) {
    return '';
  }
  return crypto.createHash('sha256').update(email.trim().toLowerCase()).digest('hex');
};