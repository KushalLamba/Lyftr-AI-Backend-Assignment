const express = require('express');
const router = express.Router();
const Joi = require('joi');
const Message = require('../models/message');
const hmac = require('../utils/hmac');

const schema = Joi.object({
    message_id: Joi.string().min(1).required(),
    from: Joi.string().pattern(/^\+[0-9]+$/).required(),
    to: Joi.string().pattern(/^\+[0-9]+$/).required(),
    ts: Joi.string().isoDate().required(),
    text: Joi.string().max(4096).allow(null, '')
});

router.post('/', express.raw({ type: 'application/json' }), async (req, res) => {
    try {
        let raw = req.body.toString('utf8');
        let sig = req.headers['x-signature'];

        if (!hmac.verify(raw, sig)) {
            req.webhookResult = { result: 'invalid_signature' };
            return res.status(401).json({ detail: 'invalid signature' });
        }

        let data;
        try {
            data = JSON.parse(raw);
        } catch (e) {
            req.webhookResult = { result: 'validation_error' };
            return res.status(422).json({ detail: 'bad json' });
        }

        let { error, value } = schema.validate(data);
        if (error) {
            req.webhookResult = { result: 'validation_error' };
            return res.status(422).json({ detail: error.details.map(d => d.message) });
        }

        // already have it?
        let existing = await Message.findOne({ message_id: value.message_id });
        if (existing) {
            req.webhookResult = { message_id: value.message_id, dup: true, result: 'duplicate' };
            return res.status(200).json({ status: 'ok' });
        }

        let msg = new Message({
            message_id: value.message_id,
            from_msisdn: value.from,
            to_msisdn: value.to,
            ts: new Date(value.ts),
            text: value.text || null,
            created_at: new Date()
        });
        await msg.save();

        req.webhookResult = { message_id: value.message_id, result: 'created' };
        res.json({ status: 'ok' });

    } catch (e) {
        // mongo dup key
        if (e.code === 11000) {
            req.webhookResult = { dup: true, result: 'duplicate' };
            return res.status(200).json({ status: 'ok' });
        }
        console.error('webhook err:', e.message);
        res.status(500).json({ detail: 'server error' });
    }
});

module.exports = router;
