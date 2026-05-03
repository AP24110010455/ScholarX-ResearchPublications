const express = require('express');
const router = express.Router();
const { getUsers, updateUserRole, getReviewers } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', protect, authorize('Admin', 'Super Admin'), getUsers);
router.get('/reviewers', protect, authorize('Admin', 'Super Admin', 'Editor'), getReviewers);
router.put('/role', protect, authorize('Admin', 'Super Admin'), updateUserRole);

module.exports = router;
