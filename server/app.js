const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('./models/User');

const REFRESH_COOKIE_NAME = 'refresh_token';

function createApp(config) {
  const app = express();

  const configuredOrigins = String(config.CORS_ORIGIN || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  const localhostOriginPattern = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i;

  const corsOriginResolver = (origin, callback) => {
    // Allow non-browser requests (like tests, curl, server-to-server).
    if (!origin) {
      callback(null, true);
      return;
    }

    const isExplicitlyAllowed = configuredOrigins.includes(origin);
    const isLocalhostAllowed = config.ALLOW_LOCALHOST_ORIGINS && localhostOriginPattern.test(origin);

    if (isExplicitlyAllowed || isLocalhostAllowed) {
      callback(null, true);
      return;
    }

    callback(new Error(`CORS blocked for origin: ${origin}`));
  };

  app.use(
    cors({
      origin: corsOriginResolver,
      credentials: true
    })
  );
  app.use(cookieParser());
  app.use(express.json());

  function createAccessToken(user) {
    const token = jwt.sign({ sub: user._id.toString(), tv: user.tokenVersion }, config.JWT_SECRET, {
      expiresIn: config.TOKEN_EXPIRES_IN
    });
    const tokenPayload = jwt.decode(token);
    const expiresAt = tokenPayload?.exp
      ? new Date(tokenPayload.exp * 1000).toISOString()
      : new Date(Date.now() + 15 * 60 * 1000).toISOString();

    return { token, expiresAt };
  }

  function hashRefreshToken(token) {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  function createRefreshToken() {
    return crypto.randomBytes(48).toString('hex');
  }

  function setRefreshCookie(res, token) {
    res.cookie(REFRESH_COOKIE_NAME, token, {
      httpOnly: true,
      secure: config.COOKIE_SECURE,
      sameSite: 'lax',
      maxAge: config.REFRESH_TOKEN_EXPIRES_IN_DAYS * 24 * 60 * 60 * 1000,
      path: '/api/auth'
    });
  }

  function clearRefreshCookie(res) {
    res.clearCookie(REFRESH_COOKIE_NAME, {
      httpOnly: true,
      secure: config.COOKIE_SECURE,
      sameSite: 'lax',
      path: '/api/auth'
    });
  }

  async function setUserRefreshToken(user) {
    const refreshToken = createRefreshToken();
    const refreshTokenHash = hashRefreshToken(refreshToken);
    const refreshTokenExpiresAt = new Date(
      Date.now() + config.REFRESH_TOKEN_EXPIRES_IN_DAYS * 24 * 60 * 60 * 1000
    );

    user.refreshTokenHash = refreshTokenHash;
    user.refreshTokenExpiresAt = refreshTokenExpiresAt;
    await user.save();

    return refreshToken;
  }

  function toAuthResponse(user) {
    const { token, expiresAt } = createAccessToken(user);

    return {
      token,
      expiresAt,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    };
  }

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'auth-api' });
  });

  app.post('/api/auth/signup', async (req, res) => {
    try {
      const { name, email, password, confirmPassword } = req.body;

      if (!email || !password || !confirmPassword) {
        return res.status(400).json({ message: 'Email, password and confirmPassword are required.' });
      }

      if (password !== confirmPassword) {
        return res.status(400).json({ message: 'Passwords do not match.' });
      }

      if (password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters.' });
      }

      const normalizedEmail = String(email).trim().toLowerCase();
      const existingUser = await User.findOne({ email: normalizedEmail });

      if (existingUser) {
        return res.status(409).json({ message: 'An account with this email already exists.' });
      }

      const passwordHash = await bcrypt.hash(password, 12);
      const user = await User.create({
        name: name?.trim() || 'User',
        email: normalizedEmail,
        passwordHash
      });

      const refreshToken = await setUserRefreshToken(user);
      setRefreshCookie(res, refreshToken);

      return res.status(201).json(toAuthResponse(user));
    } catch (error) {
      console.error('Signup error:', error);
      return res.status(500).json({ message: 'Failed to create account.' });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required.' });
      }

      const normalizedEmail = String(email).trim().toLowerCase();
      const user = await User.findOne({ email: normalizedEmail });

      if (!user) {
        return res.status(401).json({ message: 'Invalid email or password.' });
      }

      const passwordMatches = await bcrypt.compare(password, user.passwordHash);
      if (!passwordMatches) {
        return res.status(401).json({ message: 'Invalid email or password.' });
      }

      const refreshToken = await setUserRefreshToken(user);
      setRefreshCookie(res, refreshToken);

      return res.json(toAuthResponse(user));
    } catch (error) {
      console.error('Login error:', error);
      return res.status(500).json({ message: 'Failed to login.' });
    }
  });

  app.get('/api/auth/me', async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

      if (!token) {
        return res.status(401).json({ message: 'Missing auth token.' });
      }

      const payload = jwt.verify(token, config.JWT_SECRET);
      const user = await User.findById(payload.sub).select('_id name email createdAt updatedAt tokenVersion');

      if (!user || payload.tv !== user.tokenVersion) {
        return res.status(401).json({ message: 'Invalid auth token.' });
      }

      return res.json({
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt
        }
      });
    } catch {
      return res.status(401).json({ message: 'Invalid or expired auth token.' });
    }
  });

  app.post('/api/auth/refresh', async (req, res) => {
    try {
      const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
      if (!refreshToken) {
        return res.status(401).json({ message: 'Missing refresh token.' });
      }

      const refreshTokenHash = hashRefreshToken(refreshToken);
      const user = await User.findOne({ refreshTokenHash });

      if (!user || !user.refreshTokenExpiresAt || user.refreshTokenExpiresAt.getTime() < Date.now()) {
        return res.status(401).json({ message: 'Invalid or expired refresh token.' });
      }

      const rotatedRefreshToken = await setUserRefreshToken(user);
      setRefreshCookie(res, rotatedRefreshToken);

      return res.json(toAuthResponse(user));
    } catch (error) {
      console.error('Refresh error:', error);
      return res.status(500).json({ message: 'Failed to refresh session.' });
    }
  });

  app.post('/api/auth/logout', async (req, res) => {
    try {
      const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
      const authHeader = req.headers.authorization;
      const accessToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
      let userIdFromAccessToken = null;

      if (accessToken) {
        try {
          const payload = jwt.verify(accessToken, config.JWT_SECRET);
          userIdFromAccessToken = payload.sub;
        } catch {
          userIdFromAccessToken = null;
        }
      }

      if (refreshToken) {
        const refreshTokenHash = hashRefreshToken(refreshToken);
        const updatedByRefreshToken = await User.findOneAndUpdate(
          { refreshTokenHash },
          {
            $set: {
              refreshTokenHash: null,
              refreshTokenExpiresAt: null
            },
            $inc: {
              tokenVersion: 1
            }
          }
        );

        if (!updatedByRefreshToken && userIdFromAccessToken) {
          await User.updateOne(
            { _id: userIdFromAccessToken },
            {
              $set: {
                refreshTokenHash: null,
                refreshTokenExpiresAt: null
              },
              $inc: {
                tokenVersion: 1
              }
            }
          );
        }
      } else if (userIdFromAccessToken) {
        await User.updateOne(
          { _id: userIdFromAccessToken },
          {
            $set: {
              refreshTokenHash: null,
              refreshTokenExpiresAt: null
            },
            $inc: {
              tokenVersion: 1
            }
          }
        );
      }

      clearRefreshCookie(res);
      return res.status(204).send();
    } catch (error) {
      console.error('Logout error:', error);
      return res.status(500).json({ message: 'Failed to logout.' });
    }
  });

  return app;
}

module.exports = { createApp };
