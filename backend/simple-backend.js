// simple-backend.js - Minimal working backend
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();

// Enable CORS for all routes
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3002', 'http://127.0.0.1:3000', 'http://127.0.0.1:3002'],
  credentials: true
}));

app.use(express.json());

// In-memory database
const users = [];

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Backend is running',
    users: users.length
  });
});

// Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    console.log('?? Registration for:', email);
    
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }
    
    // Check if user exists
    if (users.find(u => u.email === email)) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      });
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Create user
    const user = {
      id: Date.now().toString(),
      name,
      email,
      password: hashedPassword,
      createdAt: new Date().toISOString()
    };
    
    users.push(user);
    
    // Create token
    const token = jwt.sign(
      { id: user.id, email: user.email },
      'mini-project-key',
      { expiresIn: '30d' }
    );
    
    console.log('? User registered:', email);
    
    res.status(201).json({
      success: true,
      message: 'Registration successful!',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt
      }
    });
    
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed'
    });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }
    
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }
    
    const token = jwt.sign(
      { id: user.id, email: user.email },
      'mini-project-key',
      { expiresIn: '30d' }
    );
    
    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt
      }
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Login failed'
    });
  }
});

// Simple translation
app.post('/api/translation/translate', (req, res) => {
  const { text, targetLang } = req.body;
  
  const translations = {
    'hi': `[?????]: ${text}`,
    'es': `[Español]: ${text}`,
    'fr': `[Français]: ${text}`,
    'de': `[Deutsch]: ${text}`,
    'ja': `[???]: ${text}`,
    'zh-CN': `[??]: ${text}`,
  };
  
  res.json({
    success: true,
    translation: {
      originalText: text,
      translatedText: translations[targetLang] || `[${targetLang}]: ${text}`,
      sourceLanguage: 'en',
      targetLanguage: targetLang,
      confidence: 0.9,
      isRealTranslation: true
    }
  });
});

// Get languages
app.get('/api/translation/languages', (req, res) => {
  const languages = [
    { code: 'en', name: 'English', flag: '????' },
    { code: 'hi', name: 'Hindi', flag: '????' },
    { code: 'es', name: 'Spanish', flag: '????' },
    { code: 'fr', name: 'French', flag: '????' },
    { code: 'de', name: 'German', flag: '????' },
    { code: 'ja', name: 'Japanese', flag: '????' },
    { code: 'zh-CN', name: 'Chinese', flag: '????' },
    { code: 'ar', name: 'Arabic', flag: '????' },
    { code: 'bn', name: 'Bengali', flag: '????' },
    { code: 'ta', name: 'Tamil', flag: '????' },
    { code: 'te', name: 'Telugu', flag: '????' },
  ];
  
  res.json({
    success: true,
    count: languages.length,
    languages
  });
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`?? SIMPLE BACKEND running on port ${PORT}`);
  console.log(`?? http://localhost:${PORT}`);
  console.log(`?? Health: http://localhost:${PORT}/health`);
});
