import { Link } from 'react-router-dom';
import TagPill from './TagPill';

export default function PostCard({ post }) {
  const authorName = post.author?.name || 'Anonymous';
  const formattedDate = new Date(post.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <article className="card post-card">
      <div className="post-meta">
        <Link to={`/profile/${post.author?._id}`} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {post.author?.avatarUrl ? (
            <img src={post.author.avatarUrl} alt={authorName} className="avatar-sm" />
          ) : (
            <span className="avatar-sm">{authorName.charAt(0).toUpperCase()}</span>
          )}
          <strong style={{ color: 'var(--text)' }}>{authorName}</strong>
        </Link>
        <span>•</span>
        <span>{formattedDate}</span>
      </div>

      {post.coverImage && (
        <Link to={`/post/${post.slug}`}>
          <img src={post.coverImage} alt={post.title} className="post-card-cover" />
        </Link>
      )}

      <Link to={`/post/${post.slug}`}>
        <h2 className="post-title">{post.title}</h2>
      </Link>

      {post.excerpt && <p className="post-excerpt">{post.excerpt}</p>}

      {post.tags?.length > 0 && (
        <div className="tag-list">
          {post.tags.map((tag) => (
            <TagPill key={tag._id} tag={tag} />
          ))}
        </div>
      )}
    </article>
  );
}
