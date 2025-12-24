const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Verify Google token and login/register
router.post('/google/verify', authController.verifyGoogleToken);

// Get user by Google ID
router.get('/user/:googleId', authController.getUserByGoogleId);

module.exports = router;
