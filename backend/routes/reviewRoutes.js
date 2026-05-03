const express = require('express');
const router = express.Router();
const { submitReview, getReviewsForPaper } = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('Reviewer', 'Editor', 'Admin', 'Super Admin'), submitReview);
router.get('/:paperId', protect, getReviewsForPaper);

module.exports = router;
