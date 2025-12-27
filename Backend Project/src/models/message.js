const mongoose = require('mongoose');

const schema = new mongoose.Schema({
    message_id: { type: String, required: true, unique: true, index: true },
    from_msisdn: { type: String, required: true, index: true },
    to_msisdn: { type: String, required: true },
    ts: { type: Date, required: true, index: true },
    text: { type: String, default: null },
    created_at: { type: Date, default: Date.now }
}, { timestamps: false, versionKey: false });

schema.index({ ts: 1, message_id: 1 });

module.exports = mongoose.model('Message', schema);
