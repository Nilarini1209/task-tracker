const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const respond = (res, status, user) => res.status(status).json({
  token: jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' }),
  user: { id: user._id, name: user.name, email: user.email },
});

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};
    if (![name, email, password].every((v) => typeof v === 'string' && v.trim())) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
    respond(res, 201, user);
  } catch (err) { next(err); }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Wrong email or password' });
    }
    respond(res, 200, user);
  } catch (err) { next(err); }
});

module.exports = router;
