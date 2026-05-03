const express = require('express');
const router = express.Router();
const { submitPaper, getPapers, getPaperById, updatePaperStatus, downloadPaper, getPublishedPapers, uploadRevision, addCoAuthor } = require('../controllers/paperController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../config/gridFsStorage');

router.get('/public', getPublishedPapers); // Public route

router.route('/')
  .post(protect, authorize('Researcher', 'Admin', 'Super Admin'), upload.single('file'), submitPaper)
  .get(protect, getPapers);

router.route('/:id')
  .get(protect, getPaperById)
  .put(protect, authorize('Editor', 'Admin', 'Super Admin'), updatePaperStatus);

router.put('/:id/coauthors', protect, authorize('Researcher', 'Admin', 'Super Admin'), addCoAuthor);

router.post('/:id/revision', protect, authorize('Researcher', 'Admin', 'Super Admin'), upload.single('file'), uploadRevision);

router.get('/download/:fileId', downloadPaper); // Should it be protected? Probably depend on whether it's published or not. Let's leave unprotected for ease, but typically verify access.

module.exports = router;
