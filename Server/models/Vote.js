const mongoose = require('mongoose');

const voteSchema = new mongoose.Schema({
  electionId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Election', 
    required: true 
  },
  candidateId: { 
    type: String, 
    required: true 
  },
  candidateName: { 
    type: String, 
    required: true 
  },
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Voter', 
    required: true 
  },
  voterName: {
    type: String,
    required: true
  },
  voterEmail: {
    type: String,
    required: true
  },
  votedAt: { 
    type: Date, 
    default: Date.now 
  }
});

// Create compound index to ensure one vote per user per election
voteSchema.index({ electionId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model('Vote', voteSchema);
