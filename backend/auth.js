'use strict';
const crypto = require('node:crypto');

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const value = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${value}`;
}

function verifyPassword(password, stored) {
  if (typeof stored !== 'string' || !/^[0-9a-f]{32}:[0-9a-f]{128}$/.test(stored)) return false;
  const [salt, expectedHex] = stored.split(':');
  const got = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(got, Buffer.from(expectedHex, 'hex'));
}

function createSessionStore() {
  const sessions = new Map();
  return {
    add(user) {
      const token = crypto.randomBytes(32).toString('hex');
      sessions.set(token, { user, expires: Date.now() + 8 * 60 * 60 * 1000 });
      return token;
    },
    get(token) {
      if (!token) return null;
      const session = sessions.get(token);
      if (!session) return null;
      if (session.expires <= Date.now()) {
        sessions.delete(token);
        return null;
      }
      return session.user;
    },
    delete(token) { sessions.delete(token); }
  };
}

function readSessionCookie(header) {
  const cookies = String(header || '').split(';').map(part => part.trim());
  const item = cookies.find(c => c.startsWith('mb_session='));
  const token = item?.slice('mb_session='.length);
  return /^[0-9a-f]{64}$/.test(token || '') ? token : null;
}

module.exports = { hashPassword, verifyPassword, createSessionStore, readSessionCookie };
