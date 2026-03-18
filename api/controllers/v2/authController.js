// file: src/controllers/v2/authController.js
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../../models/index.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your-jwt-secret'; // Store in .env
const JWT_EXPIRATION = process.env.JWT_EXPIRATION || '1h'; // Store in .env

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

    // Generate JWT for v2
    const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, {
      expiresIn: JWT_EXPIRATION
    });

    res.json({ message: 'v2 Login successful', token, userId: user.id });
  } catch (error) {
    console.error('v2 Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const register = async (req, res) => {
  try {
    const { username, password, email, fullname, role } = req.body;
    if (!username || !password || !email) {
      return res.status(400).json({ error: 'Username, password, and email are required' });
    }

    // Validate role if provided
    if (role) {
      if (!Array.isArray(role) || !role.every(r => ['user', 'superadmin', 'admin', 'staff'].includes(r))) {
        return res.status(400).json({ error: 'Invalid role(s) provided' });
      }
    }

    const existingUser = await User.findOne({ where: { username } });
    if (existingUser) {
      return res.status(409).json({ error: 'Username already exists' });
    }

    const existingEmail = await User.findOne({ where: { email } });
    if (existingEmail) {
      return res.status(409).json({ error: 'Email already exists' });
    }

    const user = await User.create({ username, password, email, fullname, role });
    const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, {
      expiresIn: '1h'
    });

    res.status(201).json({ message: 'v2 Registration successful', token, userId: user.id });
  } catch (error) {
    console.error('v2 Register error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
