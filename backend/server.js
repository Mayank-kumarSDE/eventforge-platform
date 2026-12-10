import path from 'node:path';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import { serverConfig } from './src/config/index.js';
import logger from './src/config/logger.config.js';
import { sequelize } from './src/db/models/index.js';
import { attachCorrelationIdMiddleware } from './src/middleware/corelation.middleware.js';
import errorMiddleware from './src/middleware/error.middleware.js';
import v1Router from './src/router/index.js';
import pingRouter from './src/router/pingRouter.js';

const app = express();

app.use(
  cors({
    origin: serverConfig.clientUrl,
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use('/uploads', express.static(path.resolve('uploads')));
app.use(attachCorrelationIdMiddleware);

app.use(pingRouter);
app.use('/api/v1', v1Router);

app.use(errorMiddleware);

app.listen(serverConfig.port, async () => {
  logger.info(`Server is running on http://localhost:${serverConfig.port}`);
  try {
    await sequelize.authenticate();
    logger.info('Database connection has been established successfully.');
  } catch (error) {
    logger.error('Unable to connect to the database:', { message: error.message });
  }
});
