import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import prisma from '../db.js';
import { comparePassword } from '../utils/password.js';

async function verifyUser(email, password, done) {
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return done(null, false, { message: 'Email is incorrect' });

    const valid = await comparePassword(password, user.password);
    if (!valid) return done(null, false, { message: 'Password is incorrect' });

    return done(null, user);
  } catch (error) {
    done(error);
  }
}

const localStrategy = new LocalStrategy({ usernameField: 'email' }, verifyUser);
const serializeUser = (user, done) => done(null, user.id);

async function deserializeUser(id, done) {
  try {
    const user = await prisma.user.findUnique({ where: { id } });
    done(null, user);
  } catch (error) {
    done(error);
  }
}

passport.use(localStrategy);
passport.serializeUser(serializeUser);
passport.deserializeUser(deserializeUser);

export default passport;
