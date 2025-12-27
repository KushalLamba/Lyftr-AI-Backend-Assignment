const express = require('express');
const router = express.Router();
const Message = require('../models/message');

router.get('/', async (req, res) => {
    try {
        let limit = parseInt(req.query.limit) || 50;
        if (limit < 1) limit = 1;
        if (limit > 100) limit = 100;

        let offset = parseInt(req.query.offset) || 0;
        if (offset < 0) offset = 0;

        let query = {};
        if (req.query.from) query.from_msisdn = req.query.from;
        if (req.query.since) query.ts = { $gte: new Date(req.query.since) };
        if (req.query.q) query.text = { $regex: req.query.q, $options: 'i' };

        let total = await Message.countDocuments(query);
        let msgs = await Message.find(query)
            .sort({ ts: 1, message_id: 1 })
            .skip(offset)
            .limit(limit)
            .lean();

        let data = msgs.map(m => ({
            message_id: m.message_id,
            from: m.from_msisdn,
            to: m.to_msisdn,
            ts: m.ts.toISOString(),
            text: m.text
        }));

        res.json({ data, total, limit, offset });
    } catch (e) {
        console.error('messages err:', e.message);
        res.status(500).json({ detail: 'server error' });
    }
});

module.exports = router;
