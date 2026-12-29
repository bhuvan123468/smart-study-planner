const express = require('express');
const router = express.Router();
const { registerUser, authUser } = require('../controllers/auth.controller');

// Map the routes
router.post('/register', registerUser);
router.post('/login', authUser);

module.exports = router;