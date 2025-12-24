const {OAuth2Client} = require('google-auth-library');
const jwt = require('jsonwebtoken');
const Voter = require('../models/Voter');

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRY = "1h";
const oAuth2Client = new OAuth2Client(process.env.CLIENT_ID);

// Verify Google token and login/register user
exports.verifyGoogleToken = async (req, res) => {
  const { credential } = req.body;
  
  if (!credential) {
    return res.status(400).json({ error: 'Credential not provided' });
  }

  try {
    // Verify the token using Google's library
    const ticket = await oAuth2Client.verifyIdToken({
      idToken: credential,
      audience: process.env.CLIENT_ID,
    });
    const payload = ticket.getPayload();
    const { sub: googleId, email, name, picture } = payload;

    // Check if user exists, else create. Always update name and picture.
    let user = await Voter.findOneAndUpdate(
      { googleId },
      { $set: { name, picture, email } },
      { new: true, upsert: true }
    );

    // JWT token with user data
    const token = jwt.sign(
      {userId: user._id, email: user.email, name: user.name, picture: user.picture, role: 'voter'}, 
      JWT_SECRET, 
      {expiresIn: JWT_EXPIRY}
    );
      
    res.json({ message: "Login Successful", token: token, success: true});
  } catch (error) {
    console.error('Verification error:', error);
    res.status(400).json({ error: 'Invalid token' });
  }
};

// Get user data by Google ID
exports.getUserByGoogleId = async (req, res) => {
  try {
    const user = await Voter.findOne({ googleId: req.params.googleId });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};
