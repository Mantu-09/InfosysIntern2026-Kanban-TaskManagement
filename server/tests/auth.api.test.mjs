import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { createApp } = require('../app');
const User = require('../models/User');

const app = createApp({
  JWT_SECRET: 'test-secret-key',
  TOKEN_EXPIRES_IN: '1h',
  REFRESH_TOKEN_EXPIRES_IN_DAYS: 7,
  COOKIE_SECURE: false,
  CORS_ORIGIN: 'http://localhost:4200'
});

describe('Auth API', () => {
  let mongoServer;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  }, 120000);

  afterEach(async () => {
    await User.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it('hashes password on signup and returns user payload', async () => {
    const response = await request(app).post('/api/auth/signup').send({
      name: 'Alice',
      email: 'alice@example.com',
      password: 'Password123',
      confirmPassword: 'Password123'
    });

    expect(response.status).toBe(201);
    expect(response.body.user.email).toBe('alice@example.com');
    expect(response.body.token).toBeTypeOf('string');

    const storedUser = await User.findOne({ email: 'alice@example.com' }).lean();
    expect(storedUser).toBeTruthy();
    expect(storedUser.passwordHash).toBeTypeOf('string');
    expect(storedUser.passwordHash).not.toBe('Password123');
  });

  it('logs in and returns full user details from database', async () => {
    await request(app).post('/api/auth/signup').send({
      name: 'Bob',
      email: 'bob@example.com',
      password: 'Password123',
      confirmPassword: 'Password123'
    });

    const loginResponse = await request(app).post('/api/auth/login').send({
      email: 'bob@example.com',
      password: 'Password123'
    });

    expect(loginResponse.status).toBe(200);
    expect(loginResponse.body.user.name).toBe('Bob');
    expect(loginResponse.body.user.email).toBe('bob@example.com');
    expect(loginResponse.body.user.createdAt).toBeTruthy();
    expect(loginResponse.body.user.updatedAt).toBeTruthy();
    expect(loginResponse.body.token).toBeTypeOf('string');
  });

  it('returns current user with valid bearer token', async () => {
    const signupResponse = await request(app).post('/api/auth/signup').send({
      name: 'Charlie',
      email: 'charlie@example.com',
      password: 'Password123',
      confirmPassword: 'Password123'
    });

    const meResponse = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${signupResponse.body.token}`);

    expect(meResponse.status).toBe(200);
    expect(meResponse.body.user.email).toBe('charlie@example.com');
    expect(meResponse.body.user.name).toBe('Charlie');
  });

  it('rotates refresh token and returns a new access token', async () => {
    const signupResponse = await request(app).post('/api/auth/signup').send({
      name: 'Diana',
      email: 'diana@example.com',
      password: 'Password123',
      confirmPassword: 'Password123'
    });

    const initialCookie = signupResponse.headers['set-cookie'];
    expect(initialCookie?.length).toBeGreaterThan(0);

    const refreshResponse = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', initialCookie);

    expect(refreshResponse.status).toBe(200);
    expect(refreshResponse.body.user.email).toBe('diana@example.com');
    expect(refreshResponse.body.token).toBeTypeOf('string');
    expect(refreshResponse.headers['set-cookie']?.length).toBeGreaterThan(0);
  });

  it('invalidates refresh token on logout', async () => {
    const signupResponse = await request(app).post('/api/auth/signup').send({
      name: 'Evan',
      email: 'evan@example.com',
      password: 'Password123',
      confirmPassword: 'Password123'
    });

    const initialCookie = signupResponse.headers['set-cookie'];

    const logoutResponse = await request(app)
      .post('/api/auth/logout')
      .set('Cookie', initialCookie);

    expect(logoutResponse.status).toBe(204);

    const refreshAfterLogout = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', initialCookie);

    expect(refreshAfterLogout.status).toBe(401);
  });

  it('invalidates previously issued access token after logout', async () => {
    const signupResponse = await request(app).post('/api/auth/signup').send({
      name: 'Fiona',
      email: 'fiona@example.com',
      password: 'Password123',
      confirmPassword: 'Password123'
    });

    const initialCookie = signupResponse.headers['set-cookie'];
    const initialAccessToken = signupResponse.body.token;

    const logoutResponse = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${initialAccessToken}`)
      .set('Cookie', initialCookie);

    expect(logoutResponse.status).toBe(204);

    const meWithOldToken = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${initialAccessToken}`);

    expect(meWithOldToken.status).toBe(401);
  });
});
