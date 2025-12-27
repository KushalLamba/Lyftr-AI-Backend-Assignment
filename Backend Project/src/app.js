const express = require('express');
const cfg = require('./config');
const db = require('./utils/db');

const app = express();

app.use(require('./middleware/requestId'));

// dont parse json for webhook, need raw body
app.use((req, res, next) => {
    if (req.path === '/webhook') return next();
    express.json()(req, res, next);
});

app.use(require('./middleware/logger'));

app.use('/webhook', require('./routes/webhook'));
app.use('/messages', require('./routes/messages'));
app.use('/stats', require('./routes/stats'));
app.use('/health', require('./routes/health'));

app.use((req, res) => {
    res.status(404).json({ error: 'not found' });
});

app.use((err, req, res, next) => {
    console.error('err:', err.message);
    res.status(500).json({ error: 'server error' });
});

if (require.main === module) {
    db.connect().then(() => {
        app.listen(cfg.PORT, () => console.log('listening on ' + cfg.PORT));
    }).catch(e => {
        console.error('startup failed:', e.message);
        process.exit(1);
    });
}

module.exports = app;
