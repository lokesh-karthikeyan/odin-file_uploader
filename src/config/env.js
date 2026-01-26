import dotenv from 'dotenv';

dotenv.config();

const env = {
  PORT:           process.env.PORT,
  SESSION_SECRET: process.env.SESSION_SECRET,
}

export default env;
