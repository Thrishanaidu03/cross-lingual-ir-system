const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('../simple-db');

class AuthController {
  // Register new user - REAL-TIME
  async register(req, res) {
    try {
      const { name, email, password, preferredLanguage = 'en' } = req.body;

      console.log('?? REAL-TIME Registration attempt for:', email);

      // Validate input
      if (!name || !email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Name, email, and password are required'
        });
      }

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({
          success: false,
          message: 'Please enter a valid email address'
        });
      }

      // Password validation
      if (password.length < 6) {
        return res.status(400).json({
          success: false,
          message: 'Password must be at least 6 characters'
        });
      }

      // Check if user already exists (case-insensitive)
      const existingUser = db.findUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'This email is already registered. Please login instead.'
        });
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      // Create user
      const user = db.createUser({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password: hashedPassword,
        preferredLanguage
      });

      // Create JWT token
      const token = jwt.sign(
        { id: user.id, email: user.email },
        'mini-project-secret-key',
        { expiresIn: '30d' }
      );

      // Return response
      const userResponse = {
        id: user.id,
        name: user.name,
        email: user.email,
        preferredLanguage: user.preferredLanguage,
        createdAt: user.createdAt
      };

      console.log('? REAL-TIME User registered successfully:', email);

      res.status(201).json({
        success: true,
        message: 'Registration successful! Welcome to Cross-Lingual IR System.',
        token,
        user: userResponse
      });
    } catch (error) {
      console.error('? Registration error:', error);
      res.status(500).json({
        success: false,
        message: 'Registration failed. Please try again.'
      });
    }
  }

  // Login user - REAL-TIME
  async login(req, res) {
    try {
      const { email, password } = req.body;

      console.log('?? REAL-TIME Login attempt:', email);

      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Email and password are required'
        });
      }

      // Find user (case-insensitive)
      const user = db.findUserByEmail(email);
      if (!user) {
        console.log('? User not found:', email);
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }

      // Check password
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        console.log('? Invalid password for:', email);
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }

      // Update last login
      db.updateUserLogin(email);

      // Create JWT token
      const token = jwt.sign(
        { id: user.id, email: user.email },
        'mini-project-secret-key',
        { expiresIn: '30d' }
      );

      // Return response
      const userResponse = {
        id: user.id,
        name: user.name,
        email: user.email,
        preferredLanguage: user.preferredLanguage,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin
      };

      console.log('? REAL-TIME User logged in:', email);

      res.json({
        success: true,
        message: 'Login successful! Welcome back.',
        token,
        user: userResponse
      });
    } catch (error) {
      console.error('? Login error:', error);
      res.status(500).json({
        success: false,
        message: 'Login failed. Please try again.'
      });
    }
  }

  // Get user profile
  async getProfile(req, res) {
    try {
      const user = db.findUserByEmail(req.user.email);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      const userResponse = {
        id: user.id,
        name: user.name,
        email: user.email,
        preferredLanguage: user.preferredLanguage,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin
      };

      res.json({
        success: true,
        user: userResponse
      });
    } catch (error) {
      console.error('? Profile error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get profile'
      });
    }
  }

  // Logout
  async logout(req, res) {
    res.json({
      success: true,
      message: 'Logout successful'
    });
  }

  // Clear all users (for testing only)
  async clearUsers(req, res) {
    try {
      db.clearAllUsers();
      res.json({
        success: true,
        message: 'All users cleared (testing only)'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to clear users'
      });
    }
  }
}

module.exports = new AuthController();
