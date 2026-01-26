import prisma from '../db.js';
import passport from 'passport';
import { hashPassword } from '../utils/password.js';
import { matchedData } from 'express-validator';

const loginGet = (req, res) => {
  const data = { title: 'Login', user: req.user || null }
  res.render('auth/login', data);
}

const signupGet = (req, res) => {
  const data = { title: 'Sign up', user: req.user || null }
  res.render('auth/signup', data);
}

async function loginPost(req, res, next) {
  if (req.validationErrors?.length) {
    const data = { title: 'Login', user: req.user || null, errors: req.validationErrors }
    return res.render('auth/login', data);
  }

  const authenticateUser = (err, user, info) => {
    if (err) return res.redirect('/auth/login');

    if (!user) {
      const data = { title: 'Login', user: null, errors: [{ msg: info.message }] };
      return res.render('auth/login', data);
    }

    req.login(user, (err) => {
      if (err) {
        console.error(err);
        return res.redirect('/auth/login');
      }
      return res.redirect('/');
    })
  }

  passport.authenticate('local', authenticateUser)(req, res, next);
}

async function signupPost(req, res, next) {
  if (req.validationErrors?.length) {
    const data = { title: 'Sign up', user: req.user || null, errors: req.validationErrors }
    return res.render('auth/signup', data);
  }

  const { fullName, email, password } = matchedData(req);
  const hashedPassword                = await hashPassword(password);

  const newUser = await prisma.user.create({
    data: { fullName, email, password: hashedPassword }
  });

  req.login(newUser, (err) => {
    if (err) {
      console.error(err); 
      return res.redirect('/auth/login');
    }
    return res.redirect('/');
  })
}

const logoutGet = (req, res, next) => {
  req.logout((error) => {
    if (error) return next(error);

    res.redirect('/auth/login');
  })
}

export {
  loginGet,
  signupGet,
  loginPost,
  signupPost,
  logoutGet
};
