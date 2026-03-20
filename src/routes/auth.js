const express = require('express');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

// In-memory user store (replace with database in production)
const users = new Map();

router.post('/register', async (req, res) => {
  try {
    const { email, password, businessName, businessType } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters.' });
    }

    if (users.has(email)) {
      return res.status(409).json({ error: 'Account already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = {
      id: uuidv4(),
      email,
      password: hashedPassword,
      businessName: businessName || '',
      businessType: businessType || 'real-estate',
      createdAt: new Date().toISOString()
    };

    users.set(email, user);

    req.session.userId = user.id;
    req.session.email = user.email;
    req.session.businessType = user.businessType;

    res.status(201).json({
      message: 'Account created.',
      user: { id: user.id, email: user.email, businessName: user.businessName, businessType: user.businessType }
    });
  } catch (error) {
    console.error('Registration error:', error.message);
    res.status(500).json({ error: 'Registration failed.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = users.get(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    req.session.userId = user.id;
    req.session.email = user.email;
    req.session.businessType = user.businessType;

    res.json({
      message: 'Logged in.',
      user: { id: user.id, email: user.email, businessName: user.businessName, businessType: user.businessType }
    });
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({ error: 'Login failed.' });
  }
});

router.post('/logout', (req, res) => {
  req.session.destroy();
  res.json({ message: 'Logged out.' });
});

router.get('/me', (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Not authenticated.' });
  }
  res.json({
    userId: req.session.userId,
    email: req.session.email,
    businessType: req.session.businessType
  });
});

// Quick demo mode — skip registration
router.post('/demo', (req, res) => {
  req.session.userId = 'demo-' + uuidv4();
  req.session.email = 'demo@bizbot.local';
  req.session.businessType = 'real-estate';
  res.json({ message: 'Demo session started.', user: { email: 'demo@bizbot.local', businessType: 'real-estate' } });
});

module.exports = router;
