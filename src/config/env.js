import dotenv from 'dotenv';

dotenv.config();

const env = {
  PORT:               process.env.PORT,
  SESSION_SECRET:     process.env.SESSION_SECRET,
  SUPABASE_URL:       process.env.SUPABASE_URL,
  SUPABASE_ANON_KEY:  process.env.SUPABASE_ANON_KEY,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
}

export default env;
