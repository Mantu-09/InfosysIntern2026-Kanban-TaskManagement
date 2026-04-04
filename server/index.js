const mongoose = require('mongoose');
const dotenv = require('dotenv');
const { createApp } = require('./app');

dotenv.config();

const PORT = process.env.AUTH_API_PORT || 4000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/kanban_auth';
const JWT_SECRET = process.env.JWT_SECRET || 'change-this-secret-in-env';
const TOKEN_EXPIRES_IN = process.env.TOKEN_EXPIRES_IN || '15m';
const REFRESH_TOKEN_EXPIRES_IN_DAYS = Number(process.env.REFRESH_TOKEN_EXPIRES_IN_DAYS || 7);
const COOKIE_SECURE = String(process.env.COOKIE_SECURE || 'false').toLowerCase() === 'true';
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:4200';
const ALLOW_LOCALHOST_ORIGINS =
  String(process.env.ALLOW_LOCALHOST_ORIGINS || 'true').toLowerCase() === 'true';

const app = createApp({
  JWT_SECRET,
  TOKEN_EXPIRES_IN,
  REFRESH_TOKEN_EXPIRES_IN_DAYS,
  COOKIE_SECURE,
  CORS_ORIGIN,
  ALLOW_LOCALHOST_ORIGINS
});

async function start() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log(`Auth API connected to MongoDB at ${MONGODB_URI}`);
    app.listen(PORT, () => {
      console.log(`Auth API listening on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start auth API:', error);
    process.exit(1);
  }
}

start();
