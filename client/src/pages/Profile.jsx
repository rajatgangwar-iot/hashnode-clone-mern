import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import PostList from '../components/post/PostList';
import { useAuth } from '../hooks/useAuth';

export default function Profile() {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const [profileUser, setProfileUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/users/${id}`);
        setProfileUser(res.data.user);
        setPosts(res.data.posts);
      } catch (err) {
        setError(err.response?.data?.message || 'Author not found');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [id]);

  if (loading) return <div className="spinner">Loading profile...</div>;
  if (error) return <div className="container page-wrapper"><div className="alert-error">{error}</div></div>;
  if (!profileUser) return null;

  const isOwnProfile = currentUser && currentUser._id === profileUser._id;

  return (
    <div className="container page-wrapper">
      <div className="card" style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {profileUser.avatarUrl ? (
            <img
              src={profileUser.avatarUrl}
              alt={profileUser.name}
              style={{ width: '68px', height: '68px', borderRadius: '50%', objectFit: 'cover' }}
            />
          ) : (
            <div
              style={{
                width: '68px',
                height: '68px',
                borderRadius: '50%',
                background: '#dbeafe',
                color: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.6rem',
                fontWeight: 700,
              }}
            >
              {profileUser.name.charAt(0).toUpperCase()}
            </div>
          )}

          <div>
            <h1 style={{ fontSize: '1.6rem' }}>{profileUser.name}</h1>
            <p style={{ color: 'var(--muted)', maxWidth: '580px' }}>
              {profileUser.bio || 'Developer & technical writer on Hashnode.'}
            </p>
          </div>
        </div>

        {isOwnProfile && (
          <Link to="/settings" className="btn btn-outline">Edit Profile</Link>
        )}
      </div>

      <h2 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>
        Published Articles ({posts.length})
      </h2>
      <PostList posts={posts} emptyMessage="This author hasn't published any posts yet." />
    </div>
  );
}
