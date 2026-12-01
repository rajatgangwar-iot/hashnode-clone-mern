import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function Dashboard() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchMyPosts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/posts/mine');
      setPosts(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your posts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyPosts();
  }, []);

  const handleDelete = async (postId, title) => {
    const confirmed = window.confirm(`Are you sure you want to delete "${title}"?`);
    if (!confirmed) return;

    try {
      await api.delete(`/posts/${postId}`);
      setPosts((prev) => prev.filter((p) => p._id !== postId));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete post');
    }
  };

  if (loading) return <div className="spinner">Loading dashboard...</div>;

  return (
    <div className="container page-wrapper">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.85rem' }}>Publishing Dashboard</h1>
          <p style={{ color: 'var(--muted)' }}>Manage your drafts and published articles.</p>
        </div>
        <Link to="/editor/new" className="btn btn-primary">+ New Post</Link>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {posts.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <p style={{ color: 'var(--muted)', marginBottom: '1rem' }}>
            You haven&apos;t written any posts yet.
          </p>
          <Link to="/editor/new" className="btn btn-primary">Write your first article</Link>
        </div>
      ) : (
        <div className="post-grid">
          {posts.map((post) => (
            <div
              key={post._id}
              className="card"
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
                  <span className={`badge ${post.status === 'published' ? 'badge-published' : 'badge-draft'}`}>
                    {post.status}
                  </span>
                  <span style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
                    Updated {new Date(post.updatedAt).toLocaleDateString()}
                  </span>
                </div>

                {post.status === 'published' ? (
                  <Link to={`/post/${post.slug}`} className="post-title" style={{ fontSize: '1.15rem' }}>
                    {post.title}
                  </Link>
                ) : (
                  <h3 style={{ fontSize: '1.15rem' }}>{post.title}</h3>
                )}
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <Link to={`/editor/${post._id}`} className="btn btn-outline">Edit</Link>
                <button
                  onClick={() => handleDelete(post._id, post.title)}
                  className="btn btn-danger"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
