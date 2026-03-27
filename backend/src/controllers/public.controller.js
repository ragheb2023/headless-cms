const Content = require('../models/Content');

/**
 * @desc    Get all published content for a project (public)
 * @route   GET /api/public/content
 * @access  Public (API key required)
 */
const getPublicContent = async (req, res) => {
  try {
    const { type, page = 1, limit = 20, sort = '-createdAt' } = req.query;

    const query = {
      project: req.project._id,
      isPublished: true,
    };

    // Filter by content type
    if (type) {
      const validTypes = ['blog', 'image', 'pdf', 'video'];
      if (!validTypes.includes(type)) {
        return res.status(400).json({
          success: false,
          message: `Invalid type. Must be one of: ${validTypes.join(', ')}`,
        });
      }
      query.type = type;
    }

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    // Allowed sort fields
    const allowedSorts = ['createdAt', '-createdAt', 'title', '-title'];
    const sortBy = allowedSorts.includes(sort) ? sort : '-createdAt';

    const [content, total] = await Promise.all([
      Content.find(query)
        .select('type title description fileUrl videoUrl createdAt')
        .sort(sortBy)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Content.countDocuments(query),
    ]);

    res.json({
      success: true,
      project: req.project.name,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
      data: content,
    });
  } catch (error) {
    console.error('Public content fetch error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch content.',
    });
  }
};

/**
 * @desc    Get single content item (public)
 * @route   GET /api/public/content/:contentId
 * @access  Public (API key required)
 */
const getPublicContentById = async (req, res) => {
  try {
    const content = await Content.findOne({
      _id: req.params.contentId,
      project: req.project._id,
      isPublished: true,
    })
      .select('type title description fileUrl videoUrl createdAt')
      .lean();

    if (!content) {
      return res.status(404).json({
        success: false,
        message: 'Content not found.',
      });
    }

    res.json({
      success: true,
      data: content,
    });
  } catch (error) {
    console.error('Public content by ID error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch content.',
    });
  }
};

/**
 * @desc    Get content stats for a project (public)
 * @route   GET /api/public/stats
 * @access  Public (API key required)
 */
const getPublicStats = async (req, res) => {
  try {
    const stats = await Content.aggregate([
      { $match: { project: req.project._id, isPublished: true } },
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 },
        },
      },
    ]);

    const formatted = {
      total: 0,
      blog: 0,
      image: 0,
      pdf: 0,
      video: 0,
    };

    stats.forEach((item) => {
      formatted[item._id] = item.count;
      formatted.total += item.count;
    });

    res.json({
      success: true,
      project: req.project.name,
      data: formatted,
    });
  } catch (error) {
    console.error('Public stats error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch stats.',
    });
  }
};

module.exports = {
  getPublicContent,
  getPublicContentById,
  getPublicStats,
};
