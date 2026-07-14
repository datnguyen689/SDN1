import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const MOOD_EMOJI = { happy: '😊', sad: '😢', angry: '😡', excited: '🤩', anxious: '😰', calm: '😌', neutral: '😐' };

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          📖 Nhật Ký
        </Link>

        <div className="navbar-links">
          {user ? (
            <>
              <Link to="/explore">
                <button className="nav-btn ghost">Khám phá</button>
              </Link>
              <Link to="/dashboard">
                <button className="nav-btn ghost">Nhật ký của tôi</button>
              </Link>
              <Link to="/diary/new">
                <button className="nav-btn primary">+ Viết mới</button>
              </Link>
              <div style={{ position: 'relative' }}>
                <div className="nav-avatar" onClick={() => setMenuOpen(!menuOpen)} title={user.username}>
                  {user.avatar ? <img src={user.avatar} alt={user.username} /> : user.username[0].toUpperCase()}
                </div>
                {menuOpen && (
                  <div style={{
                    position: 'absolute', right: 0, top: '44px', background: 'white',
                    border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '8px',
                    minWidth: '160px', boxShadow: '0 8px 30px var(--shadow-md)', zIndex: 200
                  }}>
                    <div style={{ padding: '8px 12px 12px', borderBottom: '1px solid var(--parchment)', marginBottom: '4px' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{user.username}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--dust)' }}>{user.email}</div>
                    </div>
                    <button onClick={() => { navigate('/profile'); setMenuOpen(false); }} style={{ width: '100%', padding: '8px 12px', background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left', borderRadius: '6px', fontSize: '0.875rem' }}
                      onMouseEnter={e => e.target.style.background = 'var(--parchment)'}
                      onMouseLeave={e => e.target.style.background = 'transparent'}>
                      ⚙️ Hồ sơ
                    </button>
                    <button onClick={handleLogout} style={{ width: '100%', padding: '8px 12px', background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left', borderRadius: '6px', fontSize: '0.875rem', color: 'var(--rust)' }}
                      onMouseEnter={e => e.target.style.background = '#fee2e2'}
                      onMouseLeave={e => e.target.style.background = 'transparent'}>
                      🚪 Đăng xuất
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/explore">
                <button className="nav-btn ghost">Khám phá</button>
              </Link>
              <Link to="/login">
                <button className="nav-btn ghost">Đăng nhập</button>
              </Link>
              <Link to="/register">
                <button className="nav-btn primary">Đăng ký</button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
