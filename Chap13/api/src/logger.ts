// src/logger.ts
import { pino } from 'pino';
import { config } from './config.js';

export const logger = pino({
  level: config.logLevel,
  redact: ['req.headers.authorization', 'req.headers.cookie', '*.password'],
  transport:
    config.nodeEnv === 'development'
      ? { target: 'pino-pretty' }
      : undefined,
});
