import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../utils/api';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [tab, setTab] = useState('profile');
  const [profile, setProfile] = useState({ username: user?.username || '', bio: user?.bio || '', avatar: user?.avatar || '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmNew: '' });
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });
  const [passMsg, setPassMsg] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setProfileMsg({ type: '', text: '' });
    try {
      const { data } = await authAPI.updateProfile(profile);
      updateUser(data.user);
      setProfileMsg({ type: 'success', text: 'Cập nhật hồ sơ thành công!' });
    } catch (err) {
      setProfileMsg({ type: 'error', text: err.response?.data?.message || 'Có lỗi xảy ra' });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmNew) {
      return setPassMsg({ type: 'error', text: 'Mật khẩu mới không khớp' });
    }
    if (passwords.newPassword.length < 6) {
      return setPassMsg({ type: 'error', text: 'Mật khẩu mới tối thiểu 6 ký tự' });
    }
    setLoading(true);
    setPassMsg({ type: '', text: '' });
    try {
      await authAPI.changePassword({ currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
      setPassMsg({ type: 'success', text: 'Đổi mật khẩu thành công!' });
      setPasswords({ currentPassword: '', newPassword: '', confirmNew: '' });
    } catch (err) {
      setPassMsg({ type: 'error', text: err.response?.data?.message || 'Có lỗi xảy ra' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper">
      <div className="main-content" style={{ maxWidth: '640px' }}>
        <h1 style={{ fontStyle: 'italic', fontSize: '2rem', marginBottom: '32px' }}>⚙️ Hồ sơ cá nhân</h1>

        <div style={{ display: 'flex', gap: '0', marginBottom: '24px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', overflow: 'hidden', width: 'fit-content' }}>
          {['profile', 'password'].map(t => (
            <button key={t} onClick={() => setTab(t)}
              style={{ padding: '10px 24px', border: 'none', cursor: 'pointer', fontFamily: 'Inter, sans-serif', fontSize: '0.875rem', transition: 'all 0.2s',
                background: tab === t ? 'var(--ink)' : 'white', color: tab === t ? 'var(--cream)' : 'var(--ink-light)', fontWeight: tab === t ? 600 : 400 }}>
              {t === 'profile' ? '👤 Thông tin' : '🔑 Mật khẩu'}
            </button>
          ))}
        </div>

        <div style={{ background: 'white', padding: '32px', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
          {tab === 'profile' && (
            <form onSubmit={handleProfileSave}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
                <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'var(--gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', color: 'white', overflow: 'hidden' }}>
                  {profile.avatar ? <img src={profile.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : user?.username[0]?.toUpperCase()}
                </div>
              </div>

              {profileMsg.text && <div className={`alert alert-${profileMsg.type}`}>{profileMsg.text}</div>}

              <div className="form-group">
                <label className="form-label">Tên người dùng</label>
                <input className="form-input" value={profile.username} onChange={e => setProfile(p => ({ ...p, username: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-input" value={user?.email} disabled style={{ background: 'var(--parchment)', color: 'var(--dust)' }} />
              </div>
              <div className="form-group">
                <label className="form-label">Ảnh đại diện (URL)</label>
                <input className="form-input" value={profile.avatar} onChange={e => setProfile(p => ({ ...p, avatar: e.target.value }))} placeholder="https://..." />
              </div>
              <div className="form-group">
                <label className="form-label">Giới thiệu bản thân</label>
                <textarea className="form-textarea" value={profile.bio} onChange={e => setProfile(p => ({ ...p, bio: e.target.value }))} placeholder="Vài dòng về bạn..." maxLength={200} style={{ minHeight: '80px' }} />
                <div style={{ fontSize: '0.75rem', color: 'var(--dust)', textAlign: 'right' }}>{profile.bio.length}/200</div>
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? '⏳ Đang lưu...' : '💾 Lưu thay đổi'}
              </button>
            </form>
          )}

          {tab === 'password' && (
            <form onSubmit={handlePasswordChange}>
              {passMsg.text && <div className={`alert alert-${passMsg.type}`}>{passMsg.text}</div>}
              <div className="form-group">
                <label className="form-label">Mật khẩu hiện tại</label>
                <input className="form-input" type="password" value={passwords.currentPassword} onChange={e => setPasswords(p => ({ ...p, currentPassword: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label className="form-label">Mật khẩu mới</label>
                <input className="form-input" type="password" value={passwords.newPassword} onChange={e => setPasswords(p => ({ ...p, newPassword: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label className="form-label">Xác nhận mật khẩu mới</label>
                <input className="form-input" type="password" value={passwords.confirmNew} onChange={e => setPasswords(p => ({ ...p, confirmNew: e.target.value }))} required />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? '⏳...' : '🔑 Đổi mật khẩu'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
