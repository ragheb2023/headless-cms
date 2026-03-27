const express = require('express');
const router = express.Router();
const {
  createContent,
  getContentByProject,
  getContent,
  updateContent,
  deleteContent,
} = require('../controllers/content.controller');
const { protect } = require('../middleware/auth');
const { handleUpload } = require('../middleware/upload');

// All content routes are protected
router.use(protect);

// Content CRUD for a specific project
router
  .route('/:projectId')
  .get(getContentByProject)
  .post(handleUpload, createContent);

router
  .route('/:projectId/:contentId')
  .get(getContent)
  .put(handleUpload, updateContent)
  .delete(deleteContent);

module.exports = router;
