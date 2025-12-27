const mongoose = require('mongoose');
const cfg = require('../config');

let isUp = false;

exports.connect = async function () {
    try {
        await mongoose.connect(cfg.MONGODB_URI);
        isUp = true;
        console.log('mongo ok');
    } catch (err) {
        isUp = false;
        console.error('mongo err:', err.message);
        throw err;
    }
};

exports.isConnected = function () {
    return isUp && mongoose.connection.readyState === 1;
};
