import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import PostList from '../components/post/PostList';

export default function TagPage() {
  const { slug } = useParams();
  const [tag, setTag] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTagPosts = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await api.get(`/tags/${slug}/posts`);
        setTag(res.data.tag);
        setPosts(res.data.posts);
      } catch (err) {
        setError(err.response?.data?.message || 'Tag not found');
      } finally {
        setLoading(false);
      }
    };

    fetchTagPosts();
  }, [slug]);

  if (loading) return <div className="spinner">Loading posts for #{slug}...</div>;

  return (
    <div className="container page-wrapper">
      <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.85rem' }}>#{tag?.name || slug}</h1>
          <p style={{ color: 'var(--muted)' }}>
            {posts.length} published {posts.length === 1 ? 'article' : 'articles'}
          </p>
        </div>
        <Link to="/tags" className="btn btn-outline">All Tags</Link>
      </div>

      {error ? (
        <div className="alert-error">{error}</div>
      ) : (
        <PostList posts={posts} emptyMessage={`No published posts under #${slug} yet.`} />
      )}
    </div>
  );
}
