const Election = require('../models/Election');

// Create a new election
exports.createElection = async (req, res) => {
  try {
    const { electionTitle, electionDescription, startDate, endDate, candidates, createdBy } = req.body;

    if (!electionTitle || !electionDescription || !startDate || !endDate || !candidates || !createdBy) {
      return res.status(400).json({message: 'All fields are required'});
    }
    if (candidates.length < 2) {
      return res.status(400).json({message: "At least 2 candidates are required"});
    }

    // Format candidates array
    const formattedCandidates = candidates.map(candidate => ({
      candidatesName: candidate.candidatesName || candidate.name,
      politicalParty: candidate.politicalParty || candidate.party,
      candidateImage: candidate.candidateImage || candidate.image || ''
    }));

    // Validate formatted data
    const hasInvalidCandidate = formattedCandidates.some(c => !c.candidatesName || !c.politicalParty);
    if (hasInvalidCandidate) {
      return res.status(400).json({ message: 'All candidates must have a name and a political party' });
    }

    // Validate dates
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start >= end) {
      return res.status(400).json({message: "End Date must be after start date"});
    }

    // Determine status
    const currentDate = new Date();
    let status = 'upcoming';
    if (currentDate >= start && currentDate < end) {
      status = "active";
    } else if (currentDate > end) {
      status = "completed";
    }

    // Create new election
    const newElection = new Election({
      electionTitle, 
      electionDescription, 
      startDate: start,
      endDate: end, 
      status,
      candidates: formattedCandidates,
      createdBy
    });

    await newElection.save();
    
    res.status(201).json({
      success: true,
      message: 'Election created successfully', 
      election: newElection
    });
    
  } catch (error) {
    console.error('Create election error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create election',
      error: error.message
    });
  }
};

// Get all elections
exports.getAllElections = async (req, res) => {
  try {
    const foundElections = await Election.find().sort({ createdAt: -1 });

    const currentDate = new Date();
    const electionsToUpdate = [];
    const transformedElections = [];

    for (const election of foundElections) {
      let status = 'upcoming';
      if (currentDate >= election.startDate && currentDate <= election.endDate) {
        status = 'active';
      } else if (currentDate > election.endDate) {
        status = 'completed';
      }

      if (election.status !== status) {
        election.status = status;
        electionsToUpdate.push(election.save());
      }

      const transformed = {
        ...election.toObject(),
        title: election.electionTitle,
        description: election.electionDescription,
        id: election._id.toString(),
        candidates: election.candidates
      };
      transformedElections.push(transformed);
    }

    if (electionsToUpdate.length > 0) {
      await Promise.all(electionsToUpdate);
    }

    res.status(200).json({ success: true, elections: transformedElections });

  } catch (error) {
    console.error('Error fetching/updating elections:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch elections',
      error: error.message
    });
  }
};

// Delete an election
exports.deleteElection = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedElection = await Election.findByIdAndDelete(id);
    
    if (!deletedElection) {
      return res.status(400).json({message: "Election not found"});
    }
    
    res.status(200).json({message: "Election Deleted successfully"});
  } catch (error) {
    res.status(500).json({message: 'Server Error', error: error.message});
  }
};

// Update an election
exports.updateElection = async (req, res) => {
  try {
    const { id } = req.params;
    const { electionTitle, electionDescription, startDate, endDate, candidates} = req.body;
    
    const updatedElection = await Election.findByIdAndUpdate(
      id,
      {
        electionTitle,
        electionDescription,
        startDate,
        endDate,
        candidates
      },
      { new: true }
    );
    
    if (!updatedElection) {
      return res.status(400).json({message: "Election update not successful"});
    }
    
    res.status(200).json({message: "Election updated successfully", updatedElection});
  } catch (error) {
    res.status(500).json({message: 'Server Error', error: error.message});
  }
};
