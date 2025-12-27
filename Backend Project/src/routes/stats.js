const express = require('express');
const router = express.Router();
const Message = require('../models/message');

router.get('/', async (req, res) => {
    try {
        let count = await Message.countDocuments();

        if (count === 0) {
            return res.json({
                total_messages: 0,
                senders_count: 0,
                messages_per_sender: [],
                first_message_ts: null,
                last_message_ts: null
            });
        }

        // top senders
        let topSenders = await Message.aggregate([
            { $group: { _id: '$from_msisdn', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 10 }
        ]);

        let uniqueSenders = await Message.distinct('from_msisdn');

        // min/max ts
        let times = await Message.aggregate([
            { $group: { _id: null, first: { $min: '$ts' }, last: { $max: '$ts' } } }
        ]);

        res.json({
            total_messages: count,
            senders_count: uniqueSenders.length,
            messages_per_sender: topSenders.map(s => ({ from: s._id, count: s.count })),
            first_message_ts: times[0]?.first?.toISOString() || null,
            last_message_ts: times[0]?.last?.toISOString() || null
        });
    } catch (e) {
        console.error('stats err:', e.message);
        res.status(500).json({ detail: 'server error' });
    }
});

module.exports = router;
