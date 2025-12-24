const mongoose = require('mongoose');

const connectDatabase = async () => {
  try {
    const URI = process.env.URI || 'mongodb://localhost:27017/evoting';
    await mongoose.connect(URI);
    console.log('MongoDB is connected');
  } catch (err) {
    console.error('Error connecting to the Database', err);
    process.exit(1);
  }
};

module.exports = connectDatabase;
