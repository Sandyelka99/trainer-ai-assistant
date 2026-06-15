const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const {
  DATABASE_URL,
  JWT_SECRET,
  JWT_EXPIRES_IN,
  PORT,
  FRONTEND_URL
} = process.env;

if (!DATABASE_URL) {
  throw new Error('Missing required env variable: DATABASE_URL');
}

if (!JWT_SECRET) {
  throw new Error('Missing required env variable: JWT_SECRET');
}

if (!JWT_EXPIRES_IN) {
  throw new Error('Missing required env variable: JWT_EXPIRES_IN');
}

if (!FRONTEND_URL) {
  throw new Error('Missing required env variable: FRONTEND_URL');
}

module.exports = {
  DATABASE_URL,
  JWT_SECRET,
  JWT_EXPIRES_IN,
  PORT: PORT ? Number(PORT) : 5055,
  FRONTEND_URL
};
