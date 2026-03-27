const mongoose = require('mongoose');

const contentSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: [true, 'Content type is required'],
      enum: {
        values: ['blog', 'image', 'pdf', 'video'],
        message: 'Type must be one of: blog, image, pdf, video',
      },
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
      default: '',
    },
    fileUrl: {
      type: String,
      default: null, // Used for blog images, image uploads, PDF uploads
    },
    videoUrl: {
      type: String,
      default: null, // Used for YouTube/Vimeo links or uploaded video URL
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      index: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for fast lookups: all content in a project filtered by type
contentSchema.index({ project: 1, type: 1 });

// Validation: ensure the right URL field is set based on content type
contentSchema.pre('validate', function (next) {
  switch (this.type) {
    case 'blog':
      // Blog: fileUrl is optional (cover image)
      break;
    case 'image':
      if (!this.fileUrl) {
        return next(new Error('fileUrl is required for image content'));
      }
      break;
    case 'pdf':
      if (!this.fileUrl) {
        return next(new Error('fileUrl is required for PDF content'));
      }
      break;
    case 'video':
      if (!this.fileUrl && !this.videoUrl) {
        return next(new Error('Either fileUrl or videoUrl is required for video content'));
      }
      break;
  }
  next();
});

module.exports = mongoose.model('Content', contentSchema);
