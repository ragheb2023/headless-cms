const express = require('express');
const router = express.Router();
const {
  createProject,
  getProjects,
  getProject,
  updateProject,
  deleteProject,
  regenerateApiKey,
} = require('../controllers/project.controller');
const { protect } = require('../middleware/auth');

// All project routes are protected
router.use(protect);

router.route('/').get(getProjects).post(createProject);

router.route('/:id').get(getProject).put(updateProject).delete(deleteProject);

router.post('/:id/regenerate-key', regenerateApiKey);

module.exports = router;
