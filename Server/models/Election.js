const mongoose = require('mongoose');

const candidatesSchema = new mongoose.Schema({
  candidatesName: { type: String, required: [true, 'candidateName is required'] },
  politicalParty: { type: String, required: [true, 'Political Party is required']},
  candidateImage: { type: String, default: '' }
});

const electionSchema = new mongoose.Schema({
  electionTitle: { type: String, required: true },
  electionDescription: { type: String, default: "" },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  candidates: [candidatesSchema],
  createdBy: { type: String, default: "Admin" },
  status: { type: String, enum: ['upcoming', 'active', 'completed'], default: 'upcoming' }
}, { timestamps: true });

module.exports = mongoose.model('Election', electionSchema);
