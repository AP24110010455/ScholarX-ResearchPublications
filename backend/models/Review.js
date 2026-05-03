const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  paperId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Paper',
    required: true
  },
  reviewerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  comments: {
    type: String
  },
  decision: {
    type: String,
    enum: ['Accept', 'Reject', 'Pending', 'Revision Required'],
    default: 'Pending'
  },
  reviewDate: {
    type: Date
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Review', reviewSchema);
