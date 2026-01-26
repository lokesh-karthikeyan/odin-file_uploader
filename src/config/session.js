import session from 'express-session';
import env from './env.js';
import prisma from '../db.js';
import { PrismaSessionStore } from '@quixo3/prisma-session-store';

const prismaSessionStore = new PrismaSessionStore(prisma, {
  checkPeriod: 2 * 60 * 1000,
  dbRecordIdIsSessionId: true,
  dbRecordIdFunctionDefined: undefined,
})

const sessionConfig = session({
  cookie: {
    maxAge: 1000 * 60 * 60 * 24,
    httpOnly: true
  },
  secret: env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: prismaSessionStore,
})

export default sessionConfig;
