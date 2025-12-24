const Vote = require('../models/Vote');
const Election = require('../models/Election');
const mongoose = require('mongoose');

// Helper function to get election results with vote counts
const getElectionResults = async (electionId) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(electionId)) {
      throw new Error('Invalid election ID format');
    }

    const election = await Election.findById(electionId);
    if (!election) {
      throw new Error('Election not found');
    }

    const voteCounts = await Vote.aggregate([
      { $match: { electionId: new mongoose.Types.ObjectId(electionId) } },
      { $group: { 
          _id: "$candidateName", 
          votes: { $sum: 1 }, 
          candidateId: { $first: "$candidateId" } 
        } 
      }
    ]);

    const totalVotes = await Vote.countDocuments({ electionId });
    
    const candidatesWithVotes = election.candidates.map(candidate => {
      const voteData = voteCounts.find(v => v._id === candidate.candidatesName);
      const votes = voteData ? voteData.votes : 0;
      const percentage = totalVotes > 0 ? ((votes / totalVotes) * 100).toFixed(2) : 0;

      return {
        _id: candidate._id,
        candidatesName: candidate.candidatesName,
        politicalParty: candidate.politicalParty,
        candidateImage: candidate.candidateImage,
        votes: votes,
        percentage: parseFloat(percentage)
      };
    });

    candidatesWithVotes.sort((a, b) => b.votes - a.votes);

    const now = new Date();
    let status = 'upcoming';
    if (now >= election.startDate && now <= election.endDate) {
      status = 'active';
    } else if (now > election.endDate) {
      status = 'completed';
    }

    return { 
      election: {
        ...election.toObject(),
        status
      }, 
      candidates: candidatesWithVotes, 
      totalVotes,
      status
    };

  } catch (error) {
    console.error('Error in getElectionResults:', error);
    throw error;
  }
};

// Cast a vote
exports.castVote = async (req, res) => {
  const { electionId, candidateId, candidateName } = req.body;

  if (!electionId || !candidateId || !candidateName) {
    return res.status(400).json({ success: false, message: 'Election ID, candidate ID, and candidate name are required.' });
  }

  try {
    const election = await Election.findById(electionId);
    if (!election) {
      return res.status(404).json({ success: false, message: 'Election not found.' });
    }

    const now = new Date();
    if (now < election.startDate || now > election.endDate) {
      return res.status(400).json({ success: false, message: 'Election is not active.' });
    }

    const matchingCandidate = election.candidates.find(candidate => {
      const candidateObjectId = candidate._id ? candidate._id.toString() : null;
      return candidateObjectId === candidateId || candidate.candidatesName === candidateName;
    });

    if (!matchingCandidate) {
      return res.status(400).json({ success: false, message: 'Candidate not found in this election.' });
    }

    const existingVote = await Vote.findOne({
      electionId,
      userId: req.user.userId
    });

    if (existingVote) {
      return res.status(400).json({ success: false, message: 'You have already voted in this election.' });
    }

    const newVote = new Vote({
      electionId,
      candidateId,
      candidateName: matchingCandidate.candidatesName,
      userId: req.user.userId,
      voterName: req.user.name,
      voterEmail: req.user.email
    });

    await newVote.save();

    res.status(201).json({
      success: true,
      message: `Vote cast successfully for ${matchingCandidate.candidatesName}.`,
      vote: newVote
    });

    // Emit socket update (handled in routes)
    req.voteSuccess = { electionId, getElectionResults };
    
  } catch (error) {
    console.error('Vote submission error:', error);
    res.status(500).json({ success: false, message: 'Failed to cast vote.', error: error.message });
  }
};

// Get election results
exports.getResults = async (req, res) => {
  try {
    const { electionId } = req.params;
    const results = await getElectionResults(electionId);
    
    res.status(200).json({
      success: true,
      election: results.election,
      candidates: results.candidates,
      summary: {
        totalVotes: results.totalVotes,
        totalCandidates: results.election.candidates.length,
        status: results.status
      }
    });

  } catch (error) {
    console.error('Error fetching election results:', error);
    
    if (error.message === 'Election not found') {
      return res.status(404).json({ success: false, message: error.message });
    }
    if (error.message === 'Invalid election ID format') {
      return res.status(400).json({ success: false, message: error.message });
    }
    
    res.status(500).json({ 
      success: false, 
      message: 'Server error while fetching results',
      error: error.message 
    });
  }
};

module.exports.getElectionResults = getElectionResults;
