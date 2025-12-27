const crypto = require('crypto');

module.exports = (req, res, next) => {
    // grab from header or generate one
    req.requestId = req.headers['x-request-id'] || crypto.randomBytes(8).toString('hex');
    res.setHeader('X-Request-Id', req.requestId);
    next();
};
