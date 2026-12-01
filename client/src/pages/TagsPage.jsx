import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function TagsPage() {
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTags = async () => {
      try {
        const res = await api.get('/tags');
        setTags(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load tags');
      } finally {
        setLoading(false);
      }
    };
    fetchTags();
  }, []);

  if (loading) return <div className="spinner">Loading tags...</div>;

  return (
    <div className="container page-wrapper">
      <h1 style={{ fontSize: '1.85rem', marginBottom: '0.5rem' }}>Explore Tags</h1>
      <p style={{ color: 'var(--muted)', marginBottom: '1.5rem' }}>
        Browse developer articles organized by technology and topic.
      </p>

      {error && <div className="alert-error">{error}</div>}

      {tags.length === 0 ? (
        <div className="card">No tags created yet.</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' }}>
          {tags.map((tag) => (
            <Link key={tag._id} to={`/tag/${tag.slug}`} className="card" style={{ display: 'block' }}>
              <h3 style={{ color: 'var(--primary)', marginBottom: '0.25rem' }}>#{tag.name}</h3>
              <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
                {tag.postCount} {tag.postCount === 1 ? 'post' : 'posts'}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
