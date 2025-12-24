const express = require('express');
const router = express.Router();
const electionController = require('../controllers/electionController');
const upload = require('../middleware/upload');
const authenticateAdmin = require('../middleware/adminAuth');

// Public route - Get all elections (accessible to everyone)
router.get('/', electionController.getAllElections);

// Protected admin routes
router.post('/', authenticateAdmin, electionController.createElection);
router.delete('/:id', authenticateAdmin, electionController.deleteElection);
router.put('/:id', authenticateAdmin, electionController.updateElection);

// Upload candidate image (admin only)
router.post('/upload-candidate-image', authenticateAdmin, upload.single('candidateImage'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image uploaded' });
    }
    
    const imagePath = `/uploads/${req.file.filename}`;
    
    return res.status(200).json({ 
      success: true, 
      message: 'Image uploaded successfully',
      imagePath
    });
  } catch (error) {
    console.error('Error uploading image:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Error uploading image',
      error: error.message 
    });
  }
});

module.exports = router;
