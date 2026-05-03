const Review = require('../models/Review');
const Paper = require('../models/Paper');

const submitReview = async (req, res) => {
  try {
    const { paperId, comments, decision } = req.body;
    
    // Security check: Verify if the user is assigned to this paper
    const paper = await Paper.findById(paperId);
    if (!paper) return res.status(404).json({ message: 'Paper not found' });

    const isAssigned = paper.reviewers.some(id => id.toString() === req.user._id.toString());
    const isEditorial = ['Editor', 'Admin', 'Super Admin'].includes(req.user.role);

    if (!isAssigned && !isEditorial) {
      return res.status(403).json({ message: 'You are not assigned as a reviewer for this paper.' });
    }
    
    let review = await Review.findOne({ paperId, reviewerId: req.user._id });
    
    if (review) {
      review.comments = comments;
      review.decision = decision;
      review.reviewDate = Date.now();
      await review.save();
    } else {
      review = await Review.create({
        paperId,
        reviewerId: req.user._id,
        comments,
        decision,
        reviewDate: Date.now()
      });
    }

    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getReviewsForPaper = async (req, res) => {
  try {
    const reviews = await Review.find({ paperId: req.params.paperId }).populate('reviewerId', 'name email');
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { submitReview, getReviewsForPaper };
