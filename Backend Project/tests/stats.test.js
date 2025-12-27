const request = require('supertest');
const mongoose = require('mongoose');

process.env.WEBHOOK_SECRET = 'testsecret';
process.env.MONGODB_URI = 'mongodb://localhost:27017/lyftr_test';

const app = require('../src/app');
const Message = require('../src/models/message');

describe('stats', () => {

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

    test('empty db', async () => {
        let res = await request(app).get('/stats');
        expect(res.body.total_messages).toBe(0);
        expect(res.body.senders_count).toBe(0);
        expect(res.body.messages_per_sender).toEqual([]);
    });

    test('counts and top senders', async () => {
        await Message.insertMany([
            { message_id: 'm1', from_msisdn: '+919876543210', to_msisdn: '+14155550100', ts: new Date('2025-01-15T10:00:00Z'), text: 'A', created_at: new Date() },
            { message_id: 'm2', from_msisdn: '+919876543210', to_msisdn: '+14155550101', ts: new Date('2025-01-15T11:00:00Z'), text: 'B', created_at: new Date() },
            { message_id: 'm3', from_msisdn: '+918765432109', to_msisdn: '+14155550100', ts: new Date('2025-01-16T10:00:00Z'), text: 'C', created_at: new Date() },
        ]);

        let res = await request(app).get('/stats');
        expect(res.body.total_messages).toBe(3);
        expect(res.body.senders_count).toBe(2);
        expect(res.body.messages_per_sender[0].from).toBe('+919876543210');
        expect(res.body.messages_per_sender[0].count).toBe(2);
    });

    test('sender counts add up', async () => {
        await Message.insertMany([
            { message_id: 'm1', from_msisdn: '+91111', to_msisdn: '+1', ts: new Date(), text: '', created_at: new Date() },
            { message_id: 'm2', from_msisdn: '+91111', to_msisdn: '+1', ts: new Date(), text: '', created_at: new Date() },
            { message_id: 'm3', from_msisdn: '+92222', to_msisdn: '+1', ts: new Date(), text: '', created_at: new Date() },
        ]);

        let res = await request(app).get('/stats');
        let sum = res.body.messages_per_sender.reduce((a, s) => a + s.count, 0);
        expect(sum).toBe(res.body.total_messages);
    });

    test('first and last ts', async () => {
        await Message.insertMany([
            { message_id: 'm1', from_msisdn: '+91111', to_msisdn: '+1', ts: new Date('2025-01-10T09:00:00Z'), text: 'first', created_at: new Date() },
            { message_id: 'm2', from_msisdn: '+91111', to_msisdn: '+1', ts: new Date('2025-01-15T12:00:00Z'), text: 'last', created_at: new Date() },
        ]);

        let res = await request(app).get('/stats');
        expect(res.body.first_message_ts).toBe('2025-01-10T09:00:00.000Z');
        expect(res.body.last_message_ts).toBe('2025-01-15T12:00:00.000Z');
    });
});
