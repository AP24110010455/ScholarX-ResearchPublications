const Comment = require('../models/Comment');

const addComment = async (req, res) => {
  try {
    const { paperId, content } = req.body;
    const comment = await Comment.create({
      paperId,
      userId: req.user._id,
      content
    });
    
    const populatedComment = await comment.populate('userId', 'name role');
    res.status(201).json(populatedComment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getCommentsByPaper = async (req, res) => {
  try {
    const comments = await Comment.find({ paperId: req.params.paperId })
      .populate('userId', 'name role')
      .sort({ createdAt: -1 });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  addComment,
  getCommentsByPaper
};
