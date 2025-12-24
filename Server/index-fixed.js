const express = require('express');
const app = express();
const mongoose = require('mongoose');
require('dotenv').config();
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const {OAuth2Client} = require('google-auth-library');

// Set port and MongoDB URI with fallbacks
const port = process.env.PORT || 8888;
const URI = process.env.URI || 'mongodb://localhost:27017/evoting';

// Configure CORS
app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:5174'],
    credentials: true,
}));

// Parse JSON requests
app.use(express.json());

// Create uploads directory
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)){
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Connect to MongoDB
mongoose.connect(URI)
.then(() => {
    console.log('MongoDB connected successfully');
})
.catch((err) => {
    console.log('Error connecting to the Database', err);
});

// ====== SCHEMAS AND MODELS ======

// Voters Schema
const votersSchema = new mongoose.Schema({
  googleId: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  picture: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

// Candidates Schema
const candidatesSchema = new mongoose.Schema({
  candidatesName: { type: String, required: [true, 'candidateName is required'] },
  politicalParty: { type: String, required: [true, 'Political Party is required']},
  candidateImage: { type: String, default: '' }, // URL to the candidate's image
});

// Election Schema
const electionSchema = new mongoose.Schema({
  electionTitle: { type: String, required: true },
  electionDescription: { type: String, default: "" },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  candidates: { type: Array, default: [] },
  createdBy: { type: String, default: "Admin" }
});

// Create models
const votersModel = mongoose.model('voters', votersSchema);
const electionModel = mongoose.model('election', electionSchema);

// ====== AUTH ROUTES ======

// OAuth2Client for verification
const oAuth2Client = new OAuth2Client(process.env.CLIENT_ID);

app.post('/auth/google/verify', async (req, res) => {
  const { credential } = req.body;
  
  if (!credential) {
    return res.status(400).json({ error: 'Credential not provided' });
  }

  try {
    const ticket = await oAuth2Client.verifyIdToken({
      idToken: credential,
      audience: process.env.CLIENT_ID,
    });
    const payload = ticket.getPayload();
    const { sub: googleId, email, name, picture } = payload;

    let user = await votersModel.findOne({ googleId });
    if (!user) {
      user = new votersModel({ googleId, email, name, picture });
      await user.save();
    }

    res.json({ user, message: 'Login successful' });
  } catch (error) {
    console.error('Verification error:', error);
    res.status(400).json({ error: 'Invalid token' });
  }
});

app.get('/auth/user/:googleId', async (req, res) => {
  try {
    const user = await votersModel.findOne({ googleId: req.params.googleId });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ====== ELECTION ROUTES ======

app.post('/election', async(req,res) => {
  try {
    const { electionTitle, electionDescription, startDate, endDate, candidates, createdBy } = req.body;

    if (!electionTitle || !electionDescription || !startDate || !endDate || !candidates || !createdBy){
      return res.status(400).json({message: 'All fields are required'});
    }
    if (candidates.length < 2){
      return res.status(400).json({message: "At least 2 candidates are required"});
    }
    
    // Data transformation
    const formattedCandidates = candidates.map(candidate => ({
      candidatesName: candidate.candidatesName || candidate.name,
      politicalParty: candidate.politicalParty || candidate.party,
      candidateImage: candidate.candidateImage || candidate.image || ''
    }));

    const hasInvalidCandidate = formattedCandidates.some(c => !c.candidatesName || !c.politicalParty);
    if (hasInvalidCandidate) {
      return res.status(400).json({ message: 'All candidates must have a name and a political party' });
    }

    // Validate dates
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (start >= end){
      return res.status(400).json({message: "End Date must be after start date"});
    }

    // Determine status
    const currentDate = new Date();
    let status = 'upcoming';
    if (currentDate >= start && currentDate < end){
      status = "active";
    } else if (currentDate > end){
      status = "completed";
    }

    //Create new election
    const newElection = new electionModel({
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
});

app.get('/election', async (req, res) => {
  try {
    const foundElections = await electionModel.find().sort({ createdAt: -1 });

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
        id: election._id.toString()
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
});

app.delete('/election/:id', (req, res) => {
  const { id } = req.params;
  electionModel.findByIdAndDelete({ _id: id})
    .then((deletedElection) => {
      if (!deletedElection) {
        res.status(400).json({message: "Election not found"});
      } else {
        res.status(200).json({message: "Election Deleted succesfully"});
      }
    });
});

app.put('/election/:id', async(req, res) => {
  const { id } = req.params;
  const { electionTitle, electionDescription, startDate, endDate, candidates } = req.body;
  
  try {
    const updatedElection = await electionModel.findByIdAndUpdate(id,
      {
        electionTitle,
        electionDescription,
        startDate,
        endDate,
        candidates
      },
      { new: true });
      
    if(!updatedElection){
      res.status(400).json({message: "Election update not successfully", updatedElection});
    } else{
      res.status(200).json({message: "Election updated successful", updatedElection});
    }
  } catch (error) {
    res.status(500).json({message: 'Server Error'});
  }
});

// ====== HANDLE IMAGE UPLOADS (WITHOUT MULTER) ======

// For now we'll create a simple endpoint that acknowledges the request
// but doesn't actually save the image. You'll need to install multer separately.
app.post('/upload-candidate-image', (req, res) => {
  // This is a placeholder that will allow your frontend to work
  // without multer installed
  res.status(200).json({ 
    success: true, 
    message: 'Image upload simulation (multer not installed)',
    imagePath: '/uploads/placeholder-image.jpg'
  });
});

// Start the server
app.listen(port, () => {
  console.log('===== E-VOTING SERVER =====');
  console.log(`Server running on port ${port}`);
  console.log(`Server URL: http://localhost:${port}`);
  console.log('\nIMPORTANT: To enable image uploads, run:');
  console.log('npm install multer --save');
  console.log('\nAPI Endpoints:');
  console.log(`- GET/POST elections: http://localhost:${port}/election`);
  console.log(`- Image uploads: http://localhost:${port}/upload-candidate-image`);
});