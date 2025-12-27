const express = require('express');
const router = express.Router();
const db = require('../utils/db');
const cfg = require('../config');

router.get('/live', (req, res) => {
    res.json({ status: 'alive' });
});

router.get('/ready', (req, res) => {
    let dbOk = db.isConnected();
    let secretOk = !!cfg.WEBHOOK_SECRET;

    if (dbOk && secretOk) {
        res.json({ status: 'ready', checks: { db: true, secret: true } });
    } else {
        res.status(503).json({ status: 'not_ready', checks: { db: dbOk, secret: secretOk } });
    }
});

module.exports = router;
