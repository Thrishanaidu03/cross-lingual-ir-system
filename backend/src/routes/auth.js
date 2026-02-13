const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Public routes
router.post('/register', authController.register);
router.post('/login', authController.login);

// Protected routes
const authMiddleware = require('../middleware/auth');
router.get('/me', authMiddleware.authenticate, authController.getProfile);
router.post('/logout', authMiddleware.authenticate, authController.logout);

// Testing route (remove in production)
router.delete('/clear', authController.clearUsers);

module.exports = router;
