require('dotenv').config();

const express = require('express');
const { connectDatabases } = require('./config/db');
const createStudentModel = require('./models/student');
const createFacultyModel = require('./models/faculty');
const { createAuth } = require('./middleware/auth');
const { createStudentRoutes } = require('./routers/studentRoutes');
const { createFacultyRoutes } = require('./routers/facultyRoutes');

const PORT = Number(process.env.PORT) || 5001;
const configuredOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
const localOriginPattern = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

function isAllowedOrigin(origin) {
  return !origin
    || configuredOrigins.includes(origin)
    || (process.env.NODE_ENV !== 'production' && localOriginPattern.test(origin));
}

function requireEnvironment(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is required`);
  }
  return value;
}

async function start() {
  const { studentConnection, facultyConnection } = await connectDatabases();
  const Student = createStudentModel(studentConnection);
  const Faculty = createFacultyModel(facultyConnection);
  const auth = createAuth({
    username: requireEnvironment('ADMIN_USERNAME'),
    password: requireEnvironment('ADMIN_PASSWORD'),
    secret: requireEnvironment('ADMIN_TOKEN_SECRET'),
  });

  const app = express();
  app.use((req, res, next) => {
    const origin = req.get('origin');
    if (isAllowedOrigin(origin)) {
      res.set('Access-Control-Allow-Origin', origin || '*');
      res.set('Vary', 'Origin');
      res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    }

    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }

    next();
  });
  app.use(express.json({ limit: '20kb' }));

  app.get('/', (_req, res) => {
    res.json({ message: 'College Admin API is running' });
  });
  app.post('/api/auth/login', auth.login);
  app.use('/api/students', createStudentRoutes(Student, auth.requireAuth));
  app.use('/api/faculty', createFacultyRoutes(Faculty, auth.requireAuth));

  app.use((req, res) => {
    res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} not found` });
  });

  app.use((error, _req, res, _next) => {
    if (error instanceof SyntaxError && 'body' in error) {
      return res.status(400).json({ message: 'Request body must be valid JSON' });
    }
    console.error(error);
    return res.status(500).json({ message: 'Unexpected server error' });
  });

  const server = app.listen(PORT, () => {
    console.log(`College Admin API running on http://localhost:${PORT}`);
  });

  async function shutdown() {
    server.close(async () => {
      await Promise.all([studentConnection.close(), facultyConnection.close()]);
      process.exit(0);
    });
  }

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((error) => {
  console.error(`Startup failed: ${error.message}`);
  process.exit(1);
});