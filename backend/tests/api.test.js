const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/server');

beforeAll(async () => {
  // Wait for MongoDB to connect
  if (mongoose.connection.readyState !== 1) {
    await new Promise((resolve) => {
      mongoose.connection.once('open', resolve);
    });
  }
}, 30000); // Allow up to 30 seconds for in-memory MongoDB to start

afterAll(async () => {
  await mongoose.disconnect();
  const connectDB = require('../src/config/database');
  if (connectDB.disconnect) {
    await connectDB.disconnect();
  }
});

describe('Health Check', () => {
  it('GET /health should return 200', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('OK');
  });
});

describe('Auth Routes', () => {
  it('POST /api/users/firebase-auth should require firebaseUid and email', async () => {
    const res = await request(app)
      .post('/api/users/firebase-auth')
      .send({ email: 'test@test.com' });
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/users/firebase-auth should create or login user', async () => {
    const res = await request(app)
      .post('/api/users/firebase-auth')
      .send({ firebaseUid: 'fb_test_123', email: 'test@test.com', name: 'Test User' });
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
    expect(res.body.data.email).toBe('test@test.com');
  });
});

describe('Protected Routes', () => {
  it('GET /api/chat/sessions should reject unauthenticated requests', async () => {
    const res = await request(app).get('/api/chat/sessions');
    expect(res.statusCode).toBe(401);
  });

  it('GET /api/progress should reject unauthenticated requests', async () => {
    const res = await request(app).get('/api/progress');
    expect(res.statusCode).toBe(401);
  });
});
