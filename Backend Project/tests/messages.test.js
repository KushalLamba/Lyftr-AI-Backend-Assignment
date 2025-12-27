const request = require('supertest');
const mongoose = require('mongoose');

process.env.WEBHOOK_SECRET = 'testsecret';
process.env.MONGODB_URI = 'mongodb://localhost:27017/lyftr_test';

const app = require('../src/app');
const Message = require('../src/models/message');

describe('messages', () => {

    beforeAll(async () => {
        await mongoose.connect(process.env.MONGODB_URI);
    });

    afterAll(async () => {
        await mongoose.connection.dropDatabase();
        await mongoose.connection.close();
    });

    beforeEach(async () => {
        await Message.deleteMany({});
        await Message.insertMany([
            { message_id: 'm1', from_msisdn: '+919876543210', to_msisdn: '+14155550100', ts: new Date('2025-01-15T10:00:00Z'), text: 'Hello World', created_at: new Date() },
            { message_id: 'm2', from_msisdn: '+919876543210', to_msisdn: '+14155550101', ts: new Date('2025-01-15T11:00:00Z'), text: 'Goodbye', created_at: new Date() },
            { message_id: 'm3', from_msisdn: '+918765432109', to_msisdn: '+14155550100', ts: new Date('2025-01-15T12:00:00Z'), text: 'Test', created_at: new Date() },
            { message_id: 'm4', from_msisdn: '+918765432109', to_msisdn: '+14155550102', ts: new Date('2025-01-16T10:00:00Z'), text: 'Another', created_at: new Date() },
            { message_id: 'm5', from_msisdn: '+917654321098', to_msisdn: '+14155550100', ts: new Date('2025-01-16T11:00:00Z'), text: 'Hello again', created_at: new Date() },
        ]);
    });

    test('default limit 50', async () => {
        let res = await request(app).get('/messages');
        expect(res.status).toBe(200);
        expect(res.body.limit).toBe(50);
        expect(res.body.data.length).toBe(5);
    });

    test('custom limit', async () => {
        let res = await request(app).get('/messages?limit=2');
        expect(res.body.data.length).toBe(2);
    });

    test('sorted by ts asc', async () => {
        let res = await request(app).get('/messages');
        expect(res.body.data[0].message_id).toBe('m1');
        expect(res.body.data[1].message_id).toBe('m2');
    });

    test('filter by from', async () => {
        let res = await request(app).get('/messages?from=%2B919876543210');
        expect(res.body.total).toBe(2);
    });

    test('since filter', async () => {
        let res = await request(app).get('/messages?since=2025-01-16T00:00:00Z');
        expect(res.body.total).toBe(2);
    });

    test('text search', async () => {
        let res = await request(app).get('/messages?q=Hello');
        expect(res.body.total).toBe(2);
    });

    test('combined filters', async () => {
        let res = await request(app).get('/messages?from=%2B919876543210&since=2025-01-15T10:30:00Z');
        expect(res.body.total).toBe(1);
    });
});
