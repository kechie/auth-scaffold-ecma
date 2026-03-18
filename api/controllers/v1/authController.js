// file: src/controllers/v1/authController.js
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../../models/index.js';

const JWT_SECRET = process.env.JWT_SECRET || 'thesecretjwt'; // Store in .env

export const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    const user = await User.findOne({ where: { username } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    // Generate JWT for v1
    const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, {
      expiresIn: '8h'
    });

    // Simple response for v1 (no JWT or session)
    res.json({ message: 'v1 Login successful', token: token, userId: user.id });
  } catch (error) {
    console.error('v1 Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const register = async (req, res) => {
  try {
    const { username, password, email, fullname, role } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    const existingUser = await User.findOne({ where: { username } });
    if (existingUser) {
      return res.status(409).json({ error: 'Username already exists' });
    }

    const user = await User.create({ username, password, email, fullname, role });
    res.status(201).json({ message: 'v1 Registration successful', userId: user.id });
  } catch (error) {
    console.error('v1 Register error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
