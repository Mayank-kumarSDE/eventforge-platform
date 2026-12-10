import Sequelize from 'sequelize';
import { dbConfig, serverConfig } from '../../config/index.js';

export const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect,
    logging: serverConfig.nodeEnv === 'development' ? console.log : false,
  }
);
