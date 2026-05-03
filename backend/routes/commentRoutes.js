const express = require('express');
const router = express.Router();
const { addComment, getCommentsByPaper } = require('../controllers/commentController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, addComment);
router.get('/:paperId', getCommentsByPaper);

module.exports = router;
