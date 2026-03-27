import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { HiOutlineUpload, HiOutlinePhotograph, HiOutlineDocumentText, HiOutlineVideoCamera, HiOutlineDocument } from 'react-icons/hi';

const typeOptions = [
  { value: 'blog', label: 'Blog Post', icon: HiOutlineDocumentText, color: 'bg-green-100 text-green-700' },
  { value: 'image', label: 'Image', icon: HiOutlinePhotograph, color: 'bg-purple-100 text-purple-700' },
  { value: 'pdf', label: 'PDF Document', icon: HiOutlineDocument, color: 'bg-orange-100 text-orange-700' },
  { value: 'video', label: 'Video', icon: HiOutlineVideoCamera, color: 'bg-red-100 text-red-700' },
];

const AddContent = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [type, setType] = useState('blog');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      if (selected.type.startsWith('image/')) {
        setFilePreview(URL.createObjectURL(selected));
      } else {
        setFilePreview(null);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('type', type);
      formData.append('title', title);
      if (description) formData.append('description', description);

      if (type === 'video' && videoUrl) {
        formData.append('videoUrl', videoUrl);
      }
      if (file) {
        formData.append('file', file);
      }

      await api.post(`/content/${projectId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      toast.success('Content added!');
      navigate(`/projects/${projectId}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add content');
    } finally {
      setLoading(false);
    }
  };

  const showFileUpload = type === 'image' || type === 'pdf' || type === 'blog';
  const showVideoInput = type === 'video';
  const fileAccept = type === 'image' || type === 'blog'
    ? 'image/jpeg,image/png,image/gif,image/webp'
    : type === 'pdf'
    ? 'application/pdf'
    : type === 'video'
    ? 'video/mp4,video/webm,video/quicktime'
    : '';

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Add Content</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Content Type Selector */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">Content Type</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {typeOptions.map((opt) => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setType(opt.value);
                    setFile(null);
                    setFilePreview(null);
                    setVideoUrl('');
                  }}
                  className={`p-4 rounded-xl border-2 text-center transition-all ${
                    type === opt.value
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <Icon className={`w-8 h-8 mx-auto mb-2 ${type === opt.value ? 'text-primary-600' : 'text-gray-400'}`} />
                  <span className={`text-sm font-medium ${type === opt.value ? 'text-primary-700' : 'text-gray-600'}`}>
                    {opt.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
          <input
            type="text"
            className="input-field"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter a title..."
            required
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description (optional)</label>
          <textarea
            className="input-field"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Write a description..."
          />
        </div>

        {/* File Upload */}
        {showFileUpload && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {type === 'blog' ? 'Cover Image' : type === 'pdf' ? 'PDF File' : 'Image File'}
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-primary-400 transition-colors">
              {filePreview ? (
                <div className="mb-3">
                  <img src={filePreview} alt="Preview" className="max-h-48 mx-auto rounded-lg" />
                </div>
              ) : file ? (
                <div className="mb-3">
                  <HiOutlineDocument className="w-12 h-12 text-gray-400 mx-auto" />
                  <p className="text-sm text-gray-500 mt-2">{file.name}</p>
                </div>
              ) : (
                <div className="mb-3">
                  <HiOutlineUpload className="w-12 h-12 text-gray-300 mx-auto" />
                  <p className="text-sm text-gray-500 mt-2">Click or drag to upload</p>
                </div>
              )}
              <input
                type="file"
                accept={fileAccept}
                onChange={handleFileChange}
                className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
                required={type === 'image' || type === 'pdf'}
              />
            </div>
          </div>
        )}

        {/* Video URL or Upload */}
        {showVideoInput && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Video URL (YouTube, Vimeo, etc.)</label>
              <input
                type="url"
                className="input-field"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://youtube.com/watch?v=..."
              />
            </div>
            <div className="text-center text-sm text-gray-400">— or upload a video file —</div>
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center">
              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                onChange={handleFileChange}
                className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary-50 file:text-primary-700"
              />
            </div>
          </div>
        )}

        {/* Submit */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(`/projects/${projectId}`)}
            className="btn-secondary flex-1"
          >
            Cancel
          </button>
          <button type="submit" className="btn-primary flex-1" disabled={loading}>
            {loading ? 'Uploading...' : 'Publish Content'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddContent;
