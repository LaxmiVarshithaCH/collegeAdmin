const crypto = require('crypto');

function timingSafeEqual(actual, expected) {
  const actualBuffer = Buffer.from(actual);
  const expectedBuffer = Buffer.from(expected);
  return (
    actualBuffer.length === expectedBuffer.length &&
    crypto.timingSafeEqual(actualBuffer, expectedBuffer)
  );
}

function createToken(secret) {
  const expiresAt = Math.floor(Date.now() / 1000) + 8 * 60 * 60;
  const payload = Buffer.from(JSON.stringify({ role: 'admin', expiresAt })).toString('base64url');
  const signature = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

function verifyToken(token, secret) {
  const [payload, signature] = token.split('.');
  if (!payload || !signature) {
    return false;
  }

  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('base64url');

  if (!timingSafeEqual(signature, expectedSignature)) {
    return false;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return decoded.role === 'admin' && decoded.expiresAt > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

function createAuth(config) {
  function login(req, res) {
    const { username, password } = req.body;
    const validUsername = typeof username === 'string' && timingSafeEqual(username, config.username);
    const validPassword = typeof password === 'string' && timingSafeEqual(password, config.password);

    if (!validUsername || !validPassword) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    return res.json({ token: createToken(config.secret), expiresIn: 28800 });
  }

  function requireAuth(req, res, next) {
    const authorization = req.get('authorization') || '';
    const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';

    if (!verifyToken(token, config.secret)) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    next();
  }

  return { login, requireAuth };
}

module.exports = { createAuth };
