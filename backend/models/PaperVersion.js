const mongoose = require('mongoose');

const versionSchema = new mongoose.Schema({
  paperId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Paper',
    required: true
  },
  fileId: {
    type: mongoose.Schema.Types.ObjectId,
    required: false // Optional if content is provided
  },
  content: {
    type: String, // For manuscripts written directly in the platform
    required: false
  },
  versionNumber: {
    type: Number,
    required: true
  },
  uploadedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('PaperVersion', versionSchema);
