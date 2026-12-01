import { useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../hooks/useAuth';

export default function ProfileSettings() {
  const { user, updateUser } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');

    try {
      const res = await api.put('/users/me', { name, bio, avatarUrl });
      updateUser(res.data.user);
      setMessage('Profile updated successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container page-wrapper" style={{ maxWidth: '600px' }}>
      <div className="card">
        <h1 style={{ fontSize: '1.65rem', marginBottom: '0.35rem' }}>Profile Settings</h1>
        <p style={{ color: 'var(--muted)', marginBottom: '1.25rem' }}>
          Update how your author profile appears to readers.
        </p>

        {error && <div className="alert-error">{error}</div>}
        {message && (
          <div style={{ background: '#dcfce7', color: '#166534', padding: '0.75rem 1rem', borderRadius: '8px', marginBottom: '1rem' }}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Display Name</label>
            <input
              type="text"
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Short Bio (max 200 characters)</label>
            <textarea
              className="form-textarea"
              rows={3}
              maxLength={200}
              placeholder="Tell readers what you build and write about..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Avatar URL</label>
            <input
              type="url"
              className="form-input"
              placeholder="https://example.com/avatar.png"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
