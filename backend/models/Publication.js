const mongoose = require('mongoose');

const publicationSchema = new mongoose.Schema({
  paperId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Paper',
    required: true
  },
  publicationDate: {
    type: Date,
    default: Date.now
  },
  journalName: {
    type: String,
    default: 'ResearchHub Library'
  }
});

module.exports = mongoose.model('Publication', publicationSchema);
