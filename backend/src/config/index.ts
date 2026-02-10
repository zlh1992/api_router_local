import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  host: process.env.HOST || '0.0.0.0',
  databasePath: process.env.DATABASE_PATH || './database/router.db',
  logLevel: process.env.LOG_LEVEL || 'info',
  apiKeySalt: process.env.API_KEY_SALT || 'default-salt-change-in-production',
  defaultWeight: parseInt(process.env.DEFAULT_WEIGHT || '10', 10),
} as const;
