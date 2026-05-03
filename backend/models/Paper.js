const mongoose = require('mongoose');

const paperSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  abstract: {
    type: String,
    required: true
  },
  keywords: {
    type: [String],
    required: true
  },
  researchField: {
    type: String,
  },
  authorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  coAuthors: [
    {
      name: String,
      email: String
    }
  ],
  status: {
    type: String,
    enum: ['Submitted', 'Under Review', 'Revision Required', 'Accepted', 'Rejected', 'Published'],
    default: 'Submitted'
  },
  submissionDate: {
    type: Date,
    default: Date.now
  },
  reviewers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  content: {
    type: String, // For manuscripts written directly in the platform
  }
}, {
  timestamps: true,
  collection: 'papers'
});

module.exports = mongoose.model('Paper', paperSchema);
