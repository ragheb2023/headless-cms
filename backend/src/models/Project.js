const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      maxlength: [100, 'Project name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    apiKey: {
      type: String,
      unique: true,
      index: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Auto-generate a unique API key before saving a new project
projectSchema.pre('save', function (next) {
  if (this.isNew && !this.apiKey) {
    this.apiKey = `cms_${uuidv4().replace(/-/g, '')}`;
  }
  next();
});

module.exports = mongoose.model('Project', projectSchema);
