const Project = require('../models/Project');

/**
 * API Key validation middleware
 * Accepts API key via:
 *   - Header: x-api-key
 *   - Query param: ?apiKey=xxx
 */
const validateApiKey = async (req, res, next) => {
  try {
    const apiKey = req.headers['x-api-key'] || req.query.apiKey;

    if (!apiKey) {
      return res.status(401).json({
        success: false,
        message: 'API key is required. Pass it via x-api-key header or ?apiKey= query param.',
      });
    }

    const project = await Project.findOne({ apiKey });

    if (!project) {
      return res.status(403).json({
        success: false,
        message: 'Invalid API key.',
      });
    }

    // Attach project to request for downstream use
    req.project = project;
    next();
  } catch (error) {
    console.error('API key validation error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error during API key validation.',
    });
  }
};

module.exports = { validateApiKey };
