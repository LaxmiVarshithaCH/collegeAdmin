const mongoose = require('mongoose');

function databaseUri(name) {
  const configuredUri = process.env[`${name.toUpperCase()}_MONGO_URI`];
  if (configuredUri) {
    return configuredUri;
  }

  const baseUri = process.env.MONGO_URI;
  if (!baseUri) {
    throw new Error('MONGO_URI is required');
  }

  const uri = new URL(baseUri);
  uri.pathname = `/${name}db`;
  return uri.toString();
}

async function connectDatabases() {
  const studentConnection = mongoose.createConnection(databaseUri('student'));
  const facultyConnection = mongoose.createConnection(databaseUri('faculty'));

  await Promise.all([
    studentConnection.asPromise(),
    facultyConnection.asPromise(),
  ]);

  return { studentConnection, facultyConnection };
}

module.exports = { connectDatabases };
