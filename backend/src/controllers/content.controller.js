const Content = require('../models/Content');
const Project = require('../models/Project');
const fs = require('fs');
const path = require('path');
const config = require('../config');

/**
 * Build the full URL for an uploaded file.
 */
const buildFileUrl = (req, filename) => {
  return `${req.protocol}://${req.get('host')}/uploads/${filename}`;
};

/**
 * @desc    Create new content
 * @route   POST /api/content/:projectId
 * @access  Private
 */
const createContent = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { type, title, description, videoUrl, isPublished } = req.body;

    // Verify project belongs to the user
    const project = await Project.findOne({
      _id: projectId,
      owner: req.user._id,
    });

    if (!project) {
      // Clean up uploaded file if project not found
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    // Build content data
    const contentData = {
      type,
      title,
      description,
      project: projectId,
      owner: req.user._id,
      isPublished: isPublished !== undefined ? isPublished : true,
    };

    // Handle file URL based on type
    if (req.file) {
      contentData.fileUrl = buildFileUrl(req, req.file.filename);
    }

    // Handle video URL (external link like YouTube)
    if (type === 'video') {
      if (videoUrl) {
        contentData.videoUrl = videoUrl;
      } else if (req.file) {
        contentData.videoUrl = buildFileUrl(req, req.file.filename);
      }
    }

    const content = await Content.create(contentData);

    res.status(201).json({
      success: true,
      message: 'Content created successfully',
      data: { content },
    });
  } catch (error) {
    // Clean up uploaded file on error
    if (req.file) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (_) {}
    }

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', '),
      });
    }
    next(error);
  }
};

/**
 * @desc    Get all content for a project
 * @route   GET /api/content/:projectId
 * @access  Private
 */
const getContentByProject = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { type, page = 1, limit = 20 } = req.query;

    // Verify project belongs to the user
    const project = await Project.findOne({
      _id: projectId,
      owner: req.user._id,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    // Build query
    const query = { project: projectId, owner: req.user._id };
    if (type) {
      query.type = type;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Content.countDocuments(query);
    const content = await Content.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: {
        content,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single content item
 * @route   GET /api/content/:projectId/:contentId
 * @access  Private
 */
const getContent = async (req, res, next) => {
  try {
    const { projectId, contentId } = req.params;

    const content = await Content.findOne({
      _id: contentId,
      project: projectId,
      owner: req.user._id,
    });

    if (!content) {
      return res.status(404).json({
        success: false,
        message: 'Content not found',
      });
    }

    res.json({
      success: true,
      data: { content },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update content
 * @route   PUT /api/content/:projectId/:contentId
 * @access  Private
 */
const updateContent = async (req, res, next) => {
  try {
    const { projectId, contentId } = req.params;
    const { title, description, videoUrl, isPublished } = req.body;

    const content = await Content.findOne({
      _id: contentId,
      project: projectId,
      owner: req.user._id,
    });

    if (!content) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(404).json({
        success: false,
        message: 'Content not found',
      });
    }

    // Update fields
    if (title !== undefined) content.title = title;
    if (description !== undefined) content.description = description;
    if (isPublished !== undefined) content.isPublished = isPublished;

    // Update file if new one uploaded
    if (req.file) {
      // Delete old file if it was a local upload
      if (content.fileUrl && content.fileUrl.includes('/uploads/')) {
        const oldFilename = content.fileUrl.split('/uploads/')[1];
        const oldPath = path.join(__dirname, '../../uploads', oldFilename);
        try {
          fs.unlinkSync(oldPath);
        } catch (_) {}
      }
      content.fileUrl = buildFileUrl(req, req.file.filename);
    }

    // Update video URL
    if (content.type === 'video' && videoUrl !== undefined) {
      content.videoUrl = videoUrl;
    }

    await content.save();

    res.json({
      success: true,
      message: 'Content updated successfully',
      data: { content },
    });
  } catch (error) {
    if (req.file) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (_) {}
    }
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', '),
      });
    }
    next(error);
  }
};

/**
 * @desc    Delete content
 * @route   DELETE /api/content/:projectId/:contentId
 * @access  Private
 */
const deleteContent = async (req, res, next) => {
  try {
    const { projectId, contentId } = req.params;

    const content = await Content.findOne({
      _id: contentId,
      project: projectId,
      owner: req.user._id,
    });

    if (!content) {
      return res.status(404).json({
        success: false,
        message: 'Content not found',
      });
    }

    // Delete local file if exists
    if (content.fileUrl && content.fileUrl.includes('/uploads/')) {
      const filename = content.fileUrl.split('/uploads/')[1];
      const filePath = path.join(__dirname, '../../uploads', filename);
      try {
        fs.unlinkSync(filePath);
      } catch (_) {}
    }

    await content.deleteOne();

    res.json({
      success: true,
      message: 'Content deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createContent,
  getContentByProject,
  getContent,
  updateContent,
  deleteContent,
};
