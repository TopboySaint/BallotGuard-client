const express = require('express');
const app = express();
require('dotenv').config();
const cors = require('cors');
const path = require('path');
const http = require('http');
const server = http.createServer(app);

// Import configurations
const connectDatabase = require('./config/database');
const initializeSocket = require('./config/socket');

// Import routes
const authRoutes = require('./routes/auth');
const electionRoutes = require('./routes/election');
const voteRoutes = require('./routes/vote');
const adminAuthRoutes = require('./routes/adminAuth');
const { getElectionResults } = require('./controllers/voteController');

const port = process.env.PORT || 8888;

// Initialize Socket.IO
const io = initializeSocket(server);

// Middleware
app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:5174', 'https://e-voting-portal.vercel.app'],
    credentials: true,
}));
app.use((req, res, next) => {
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    next();
});
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Connect to database
connectDatabase();

// Routes
app.use('/auth', authRoutes);
app.use('/election', electionRoutes);
app.use('/vote', voteRoutes);
app.use('/api/admin', adminAuthRoutes);

// Socket.IO middleware for vote updates
app.use((req, res, next) => {
  req.io = io;
  next();
});
// Socket.IO middleware for vote updates
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Enhanced vote route with socket emission
app.post('/vote', require('./middleware/auth'), async (req, res) => {
  const voteController = require('./controllers/voteController');
  await voteController.castVote(req, res);
  
  // Emit socket update after successful vote
  if (req.voteSuccess && res.statusCode === 201) {
    try {
      const { electionId } = req.voteSuccess;
      const results = await getElectionResults(electionId);
      io.to(electionId).emit("voteUpdate", results.candidates);
    } catch (socketError) {
      console.error('Socket update error:', socketError);
    }
  }
});

// Get election results
app.get('/results/:electionId', require('./controllers/voteController').getResults);

server.listen(port, () => {
  console.log(`Server running on port ${port}`);
  console.log(`Server URL: http://localhost:${port}`);
});