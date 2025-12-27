const request = require('supertest');
const mongoose = require('mongoose');
const crypto = require('crypto');

process.env.WEBHOOK_SECRET = 'testsecret';
process.env.MONGODB_URI = 'mongodb://localhost:27017/lyftr_test';

const app = require('../src/app');
const Message = require('../src/models/message');

function hmac(str) {
    return crypto.createHmac('sha256', 'testsecret').update(str).digest('hex');
}

describe('webhook', () => {

    beforeAll(async () => {
        await mongoose.connect(process.env.MONGODB_URI);
    });

    afterAll(async () => {
        await mongoose.connection.dropDatabase();
        await mongoose.connection.close();
    });

    beforeEach(async () => {
        await Message.deleteMany({});
    });

    let testMsg = {
        message_id: 'm1',
        from: '+919876543210',
        to: '+14155550100',
        ts: '2025-01-15T10:00:00Z',
        text: 'Hello'
    };

    test('bad sig returns 401', async () => {
        let res = await request(app)
            .post('/webhook')
            .set('Content-Type', 'application/json')
            .set('X-Signature', 'wrong')
            .send(JSON.stringify(testMsg));
        expect(res.status).toBe(401);
    });

    test('no sig returns 401', async () => {
        let res = await request(app)
            .post('/webhook')
            .set('Content-Type', 'application/json')
            .send(JSON.stringify(testMsg));
        expect(res.status).toBe(401);
    });

    test('valid sig inserts and returns 200', async () => {
        let body = JSON.stringify(testMsg);
        let res = await request(app)
            .post('/webhook')
            .set('Content-Type', 'application/json')
            .set('X-Signature', hmac(body))
            .send(body);

        expect(res.status).toBe(200);
        expect(res.body.status).toBe('ok');

        let msg = await Message.findOne({ message_id: 'm1' });
        expect(msg).not.toBeNull();
    });

    test('dup returns 200 but doesnt insert again', async () => {
        let body = JSON.stringify(testMsg);
        let sig = hmac(body);

        await request(app)
            .post('/webhook')
            .set('Content-Type', 'application/json')
            .set('X-Signature', sig)
            .send(body);

        let res = await request(app)
            .post('/webhook')
            .set('Content-Type', 'application/json')
            .set('X-Signature', sig)
            .send(body);

        expect(res.status).toBe(200);
        let count = await Message.countDocuments();
        expect(count).toBe(1);
    });

    test('bad json returns 422', async () => {
        let bad = 'not json';
        let res = await request(app)
            .post('/webhook')
            .set('Content-Type', 'application/json')
            .set('X-Signature', hmac(bad))
            .send(bad);
        expect(res.status).toBe(422);
    });

    test('missing fields returns 422', async () => {
        let partial = JSON.stringify({ message_id: 'x' });
        let res = await request(app)
            .post('/webhook')
            .set('Content-Type', 'application/json')
            .set('X-Signature', hmac(partial))
            .send(partial);
        expect(res.status).toBe(422);
    });
});
