import { config } from './config';
import { createApp } from './app';
import { logger } from './utils';

async function main() {
  try {
    logger.info('Starting API Router...');

    const app = await createApp();

    await app.listen({
      port: config.port,
      host: config.host,
    });

    logger.info(`Server listening on http://${config.host}:${config.port}`);
    logger.info(`Health check: http://${config.host}:${config.port}/health`);
    logger.info(`Web UI: http://${config.host}:${config.port}`);

  } catch (error) {
    logger.error('Failed to start server:', { error });
    process.exit(1);
  }
}

main();
