import PostCard from './PostCard';

export default function PostList({ posts, emptyMessage = 'No posts found.' }) {
  if (!posts || posts.length === 0) {
    return (
      <div className="card" style={{ textAlign: 'center', color: 'var(--muted)' }}>
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="post-grid">
      {posts.map((post) => (
        <PostCard key={post._id} post={post} />
      ))}
    </div>
  );
}
