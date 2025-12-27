const crypto = require('crypto');
const cfg = require('../config');

exports.verify = function (body, sig) {
    if (!cfg.WEBHOOK_SECRET || !sig) return false;

    let expected = crypto.createHmac('sha256', cfg.WEBHOOK_SECRET)
        .update(body, 'utf8').digest('hex');

    try {
        return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
    } catch (e) {
        return false;
    }
};

exports.sign = function (body) {
    return crypto.createHmac('sha256', cfg.WEBHOOK_SECRET)
        .update(body, 'utf8').digest('hex');
};
