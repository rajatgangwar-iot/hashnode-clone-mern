import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import MarkdownEditor from '../components/editor/MarkdownEditor';

export default function PostEditor() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEditing) return;

    const loadPost = async () => {
      try {
        const res = await api.get(`/posts/edit/${id}`);
        const post = res.data;
        setTitle(post.title);
        setCoverImage(post.coverImage || '');
        setTagsInput(post.tags?.map((t) => t.name).join(', ') || '');
        setContent(post.content);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load post for editing');
      } finally {
        setLoading(false);
      }
    };

    loadPost();
  }, [id, isEditing]);

  const handleSave = async (status) => {
    if (!title.trim() || !content.trim()) {
      setError('Title and Markdown content are required.');
      return;
    }

    setError('');
    setSaving(true);

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      if (isEditing) {
        await api.put(`/posts/${id}`, {
          title,
          coverImage,
          tags,
          content,
          status,
        });
      } else {
        await api.post('/posts', {
          title,
          coverImage,
          tags,
          content,
          status,
        });
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save post');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="spinner">Loading editor...</div>;

  return (
    <div className="container page-wrapper">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <h1 style={{ fontSize: '1.75rem' }}>{isEditing ? 'Edit Post' : 'Write a New Post'}</h1>
        <div style={{ display: 'flex', gap: '0.6rem' }}>
          <button
            type="button"
            className="btn btn-outline"
            disabled={saving}
            onClick={() => handleSave('draft')}
          >
            {saving ? 'Saving...' : 'Save as Draft'}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={saving}
            onClick={() => handleSave('published')}
          >
            {saving ? 'Publishing...' : 'Publish'}
          </button>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}

      <div className="card">
        <div className="form-group">
          <label className="form-label">Post Title</label>
          <input
            type="text"
            className="form-input"
            placeholder="e.g., Building a REST API with Express and MongoDB"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Cover Image URL (optional)</label>
            <input
              type="url"
              className="form-input"
              placeholder="https://images.unsplash.com/..."
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Tags (comma-separated)</label>
            <input
              type="text"
              className="form-input"
              placeholder="javascript, nodejs, mongodb"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
            />
          </div>
        </div>

        <MarkdownEditor value={content} onChange={setContent} />
      </div>
    </div>
  );
}
