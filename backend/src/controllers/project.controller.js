const Project = require('../models/Project');
const Content = require('../models/Content');

/**
 * @desc    Create a new project
 * @route   POST /api/projects
 * @access  Private
 */
const createProject = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    const project = await Project.create({
      name,
      description,
      owner: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: { project },
    });
  } catch (error) {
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
 * @desc    Get all projects for logged-in user
 * @route   GET /api/projects
 * @access  Private
 */
const getProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({ owner: req.user._id }).sort({
      createdAt: -1,
    });

    // Attach content count to each project
    const projectsWithCount = await Promise.all(
      projects.map(async (project) => {
        const contentCount = await Content.countDocuments({
          project: project._id,
        });
        return {
          ...project.toObject(),
          contentCount,
        };
      })
    );

    res.json({
      success: true,
      data: { projects: projectsWithCount },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single project by ID
 * @route   GET /api/projects/:id
 * @access  Private
 */
const getProject = async (req, res, next) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    const contentCount = await Content.countDocuments({
      project: project._id,
    });

    res.json({
      success: true,
      data: {
        project: {
          ...project.toObject(),
          contentCount,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a project
 * @route   PUT /api/projects/:id
 * @access  Private
 */
const updateProject = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      { name, description },
      { new: true, runValidators: true }
    );

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    res.json({
      success: true,
      message: 'Project updated successfully',
      data: { project },
    });
  } catch (error) {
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
 * @desc    Delete a project and all its content
 * @route   DELETE /api/projects/:id
 * @access  Private
 */
const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    // Delete all content associated with the project
    await Content.deleteMany({ project: project._id });

    // Delete the project
    await project.deleteOne();

    res.json({
      success: true,
      message: 'Project and all associated content deleted',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Regenerate API key for a project
 * @route   POST /api/projects/:id/regenerate-key
 * @access  Private
 */
const regenerateApiKey = async (req, res, next) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    // Generate a new key (uses the pre-save hook via uuid)
    const { v4: uuidv4 } = require('uuid');
    project.apiKey = `cms_${uuidv4().replace(/-/g, '')}`;
    await project.save();

    res.json({
      success: true,
      message: 'API key regenerated successfully',
      data: {
        apiKey: project.apiKey,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProject,
  getProjects,
  getProject,
  updateProject,
  deleteProject,
  regenerateApiKey,
};
