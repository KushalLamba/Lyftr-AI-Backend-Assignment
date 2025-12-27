# Lyftr Backend

Simple webhook API for whatsapp-style messages. Node + Express + MongoDB.

Author: Kushal Yadav

## Setup

```bash
export WEBHOOK_SECRET="yoursecret"
make up
```

Wait a few secs for mongo, then:
```bash
curl http://localhost:8000/health/ready
```

## API

### POST /webhook

Send message with HMAC sig in X-Signature header.

```bash
BODY='{"message_id":"m1","from":"+919876543210","to":"+14155550100","ts":"2025-01-15T10:00:00Z","text":"Hello"}'
SIG=$(echo -n "$BODY" | openssl dgst -sha256 -hmac "yoursecret" | cut -d' ' -f2)
curl -X POST http://localhost:8000/webhook -H "Content-Type: application/json" -H "X-Signature: $SIG" -d "$BODY"
```

### GET /messages

List messages. Params: limit, offset, from, since, q

### GET /stats

Analytics - total msgs, senders, top 10, timestamps

### GET /health/live, /health/ready

Health checks

## Tests

```bash
npm test
```

Needs local mongo on 27017.

## Design

- HMAC uses crypto.timingSafeEqual to prevent timing attacks
- Pagination via limit/offset, ordered by ts then message_id
- Stats uses mongo aggregation for top senders

## Setup Used

VSCode
