import env from './config/env.js';
import app from './app.js';
import prisma from './db.js';

async function startServer() {
  try {
    await prisma.$connect();
    console.log('Successfully connected to the database.');

    app.listen(env.PORT, () => console.log(`Server is running on http://localhost:${env.PORT}`));
  } catch (error) {
    console.error('Failed to start server:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

startServer();
