import { useState, useEffect } from 'react';
import api from '../api/axios';
import PostList from '../components/post/PostList';

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPosts = async (query = '') => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get('/posts', {
        params: query ? { search: query } : {},
      });
      setPosts(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load posts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchPosts(search);
  };

  return (
    <div className="container page-wrapper">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.85rem', marginBottom: '0.5rem' }}>Developer Feed</h1>
        <p style={{ color: 'var(--muted)', marginBottom: '1rem' }}>
          Explore technical articles, tutorials, and developer stories.
        </p>

        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.6rem' }}>
          <input
            type="text"
            className="form-input"
            placeholder="Search posts by title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">Search</button>
          {search && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setSearch('');
                fetchPosts('');
              }}
            >
              Clear
            </button>
          )}
        </form>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {loading ? <div className="spinner">Loading feed...</div> : <PostList posts={posts} />}
    </div>
  );
}
