module.exports = function (req, res, next) {
    let start = Date.now();
    let origEnd = res.end;

    res.end = function (...args) {
        let log = {
            ts: new Date().toISOString(),
            level: 'info',
            request_id: req.requestId,
            method: req.method,
            path: req.path,
            status: res.statusCode,
            latency_ms: Date.now() - start
        };

        // webhook specific stuff
        if (req.webhookResult) {
            log.result = req.webhookResult.result;
            log.dup = req.webhookResult.dup || false;
            if (req.webhookResult.message_id) {
                log.message_id = req.webhookResult.message_id;
            }
        }

        console.log(JSON.stringify(log));
        origEnd.apply(res, args);
    };

    next();
};
