import app from './app.js';
import { ENV } from './config/env.js';

const server = app.listen(ENV.PORT, () => {
  console.log(
    `🚀 Al-Rashid Motors API listening on port ${ENV.PORT} [db=${ENV.DB_PROVIDER}, storage=${ENV.STORAGE_PROVIDER}, env=${ENV.NODE_ENV}]`
  );
});

function shutdown(signal) {
  console.log(`Received ${signal}. Closing HTTP server gracefully...`);
  server.close(() => {
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
