const express = require('express');
const router = express.Router();
const {
  getPublicContent,
  getPublicContentById,
  getPublicStats,
} = require('../controllers/public.controller');
const { validateApiKey } = require('../middleware/apiKey');

// All public routes require a valid API key
router.use(validateApiKey);

// Public endpoints
router.get('/content', getPublicContent);
router.get('/content/:contentId', getPublicContentById);
router.get('/stats', getPublicStats);

module.exports = router;
