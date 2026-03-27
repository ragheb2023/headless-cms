import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import {
  HiOutlineKey,
  HiOutlineClipboardCopy,
  HiOutlineRefresh,
  HiOutlinePlus,
  HiOutlineTrash,
  HiOutlineEye,
  HiOutlinePhotograph,
  HiOutlineDocumentText,
  HiOutlineVideoCamera,
  HiOutlineDocument,
} from 'react-icons/hi';

const typeIcons = {
  blog: HiOutlineDocumentText,
  image: HiOutlinePhotograph,
  video: HiOutlineVideoCamera,
  pdf: HiOutlineDocument,
};

const typeBadgeColors = {
  blog: 'bg-green-100 text-green-700',
  image: 'bg-purple-100 text-purple-700',
  video: 'bg-red-100 text-red-700',
  pdf: 'bg-orange-100 text-orange-700',
};

const ProjectDetail = () => {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [content, setContent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showKey, setShowKey] = useState(false);
  const [filter, setFilter] = useState('all');
  const [preview, setPreview] = useState(null);

  const fetchData = async () => {
    try {
      const [projRes, contentRes] = await Promise.all([
        api.get(`/projects/${projectId}`),
        api.get(`/content/${projectId}`),
      ]);
      setProject(projRes.data.data);
      setContent(contentRes.data.data);
    } catch (err) {
      toast.error('Failed to load project');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [projectId]);

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied!`);
  };

  const regenerateKey = async () => {
    if (!window.confirm('Regenerate API key? The old key will stop working immediately.')) return;
    try {
      const res = await api.post(`/projects/${projectId}/regenerate-key`);
      setProject({ ...project, apiKey: res.data.data.apiKey });
      toast.success('New API key generated');
    } catch (err) {
      toast.error('Failed to regenerate key');
    }
  };

  const deleteContent = async (contentId) => {
    if (!window.confirm('Delete this content?')) return;
    try {
      await api.delete(`/content/${projectId}/${contentId}`);
      setContent(content.filter((c) => c._id !== contentId));
      toast.success('Content deleted');
    } catch (err) {
      toast.error('Failed to delete content');
    }
  };

  const filteredContent = filter === 'all' ? content : content.filter((c) => c.type === filter);
  const apiEndpoint = `${window.location.origin}/api/public/content?apiKey=${project?.apiKey || ''}`;

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center">
        <p className="text-gray-500">Project not found.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Project Header */}
      <div className="card mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
            {project.description && <p className="text-gray-500 mt-1">{project.description}</p>}
          </div>
          <Link to={`/projects/${projectId}/add-content`} className="btn-primary flex items-center gap-2 w-fit">
            <HiOutlinePlus className="w-5 h-5" />
            Add Content
          </Link>
        </div>
      </div>

      {/* API Key Section */}
      <div className="card mb-6">
        <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
          <HiOutlineKey className="w-5 h-5 text-primary-600" />
          API Access
        </h2>
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <code className="bg-gray-100 px-3 py-2 rounded-lg text-sm flex-1 font-mono overflow-x-auto">
              {showKey ? project.apiKey : '••••••••••••••••••••••••'}
            </code>
            <button onClick={() => setShowKey(!showKey)} className="btn-secondary text-sm">
              {showKey ? 'Hide' : 'Show'}
            </button>
            <button onClick={() => copyToClipboard(project.apiKey, 'API key')} className="btn-secondary text-sm">
              <HiOutlineClipboardCopy className="w-4 h-4" />
            </button>
            <button onClick={regenerateKey} className="btn-secondary text-sm text-orange-600" title="Regenerate key">
              <HiOutlineRefresh className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <code className="bg-blue-50 px-3 py-2 rounded-lg text-xs flex-1 font-mono text-blue-700 overflow-x-auto">
              GET {apiEndpoint}
            </code>
            <button onClick={() => copyToClipboard(apiEndpoint, 'API endpoint')} className="btn-secondary text-sm">
              <HiOutlineClipboardCopy className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Content Filter & List */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-gray-900">Content ({filteredContent.length})</h2>
        <div className="flex gap-2">
          {['all', 'blog', 'image', 'pdf', 'video'].map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                filter === type
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {filteredContent.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-500 mb-4">No content found.</p>
          <Link to={`/projects/${projectId}/add-content`} className="btn-primary">
            Add Content
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredContent.map((item) => {
            const Icon = typeIcons[item.type] || HiOutlineDocument;
            return (
              <div key={item._id} className="card hover:shadow-md transition-shadow">
                {/* Thumbnail */}
                {item.type === 'image' && item.fileUrl && (
                  <img
                    src={item.fileUrl}
                    alt={item.title}
                    className="w-full h-40 object-cover rounded-lg mb-3"
                  />
                )}
                {item.type === 'blog' && item.fileUrl && (
                  <img
                    src={item.fileUrl}
                    alt={item.title}
                    className="w-full h-32 object-cover rounded-lg mb-3"
                  />
                )}

                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${typeBadgeColors[item.type]}`}>
                        {item.type}
                      </span>
                    </div>
                    <h3 className="font-medium text-gray-900 truncate">{item.title}</h3>
                    {item.description && (
                      <p className="text-sm text-gray-500 mt-1 line-clamp-2">{item.description}</p>
                    )}
                    <p className="text-xs text-gray-400 mt-2">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-1 ml-2">
                    <button
                      onClick={() => setPreview(item)}
                      className="text-gray-400 hover:text-primary-600 p-1"
                      title="Preview"
                    >
                      <HiOutlineEye className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => deleteContent(item._id)}
                      className="text-gray-400 hover:text-red-600 p-1"
                      title="Delete"
                    >
                      <HiOutlineTrash className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Preview Modal */}
      {preview && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4" onClick={() => setPreview(null)}>
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[80vh] overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${typeBadgeColors[preview.type]}`}>
                {preview.type}
              </span>
              <button onClick={() => setPreview(null)} className="text-gray-400 hover:text-gray-600 text-xl">
                ✕
              </button>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">{preview.title}</h2>
            {preview.description && <p className="text-gray-600 mb-4">{preview.description}</p>}
            {preview.type === 'image' && preview.fileUrl && (
              <img src={preview.fileUrl} alt={preview.title} className="w-full rounded-lg" />
            )}
            {preview.type === 'blog' && preview.fileUrl && (
              <img src={preview.fileUrl} alt={preview.title} className="w-full rounded-lg" />
            )}
            {preview.type === 'video' && preview.videoUrl && (
              preview.videoUrl.includes('youtube.com') || preview.videoUrl.includes('youtu.be') ? (
                <iframe
                  src={preview.videoUrl.replace('watch?v=', 'embed/')}
                  className="w-full aspect-video rounded-lg"
                  allowFullScreen
                />
              ) : (
                <video src={preview.videoUrl} controls className="w-full rounded-lg" />
              )
            )}
            {preview.type === 'pdf' && preview.fileUrl && (
              <iframe src={preview.fileUrl} className="w-full h-96 rounded-lg border" />
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectDetail;
