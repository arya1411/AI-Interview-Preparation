import 'dotenv/config';
import databaseConfig from './database.js';
import { authPool } from './auth.mjs';
import { prepareAuth } from './prepareAuth.mjs';

try {
    await databaseConfig.connectDB({ schema: 'initialize' });
    await prepareAuth();
} catch (error) {
    console.error('Database preparation failed:', error);
    process.exitCode = 1;
} finally {
    await Promise.all([databaseConfig.sequelize.close(), authPool.end()]);
}
