const express = require('express');
const router = express.Router();
const voteController = require('../controllers/voteController');
const authenticateToken = require('../middleware/auth');

// Cast vote (protected route)
router.post('/', authenticateToken, voteController.castVote);

// Get election results
router.get('/results/:electionId', voteController.getResults);

module.exports = router;
