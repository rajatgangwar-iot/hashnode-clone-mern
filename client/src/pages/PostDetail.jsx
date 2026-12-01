import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import MarkdownPreview from '../components/editor/MarkdownPreview';
import TagPill from '../components/post/TagPill';
import { useAuth } from '../hooks/useAuth';

export default function PostDetail() {
  const { slug } = useParams();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPost = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/posts/${slug}`);
        setPost(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Post not found');
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [slug]);

  if (loading) return <div className="spinner">Loading article...</div>;
  if (error) return <div className="container page-wrapper"><div className="alert-error">{error}</div></div>;
  if (!post) return null;

  const isOwner = user && post.author && user._id === post.author._id;
  const formattedDate = new Date(post.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="container page-wrapper">
      <article className="card" style={{ padding: '2rem' }}>
        {post.coverImage && (
          <img
            src={post.coverImage}
            alt={post.title}
            style={{ width: '100%', maxHeight: '420px', objectFit: 'cover', borderRadius: '10px', marginBottom: '1.5rem' }}
          />
        )}

        <h1 style={{ fontSize: '2.2rem', lineHeight: 1.25, marginBottom: '1rem' }}>{post.title}</h1>

        <div className="post-meta" style={{ marginBottom: '1.25rem', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Link to={`/profile/${post.author?._id}`} style={{ fontWeight: 700, color: 'var(--text)' }}>
              {post.author?.name}
            </Link>
            <span>•</span>
            <span>{formattedDate}</span>
          </div>

          {isOwner && (
            <Link to={`/editor/${post._id}`} className="btn btn-outline">
              Edit Post
            </Link>
          )}
        </div>

        {post.tags?.length > 0 && (
          <div className="tag-list" style={{ marginBottom: '1.75rem' }}>
            {post.tags.map((tag) => (
              <TagPill key={tag._id} tag={tag} />
            ))}
          </div>
        )}

        <hr style={{ border: 'none', borderTop: '1px solid var(--border)', marginBottom: '1.75rem' }} />

        <MarkdownPreview content={post.content} />
      </article>
    </div>
  );
}
