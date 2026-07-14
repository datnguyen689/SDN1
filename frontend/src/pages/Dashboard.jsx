import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { diaryAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { format, isToday, isYesterday, parseISO } from 'date-fns';
import { vi } from 'date-fns/locale';

function groupByDate(diaries) {
  const groups = {};
  diaries.forEach(d => {
    const dateKey = format(new Date(d.eventDate || d.createdAt), 'yyyy-MM-dd');
    if (!groups[dateKey]) groups[dateKey] = [];
    groups[dateKey].push(d);
  });
  return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
}

const MOOD_COLORS = {
  happy: '#fef3c7', sad: '#dbeafe', angry: '#fee2e2',
  excited: '#fce7f3', anxious: '#ede9fe', calm: '#d1fae5', neutral: '#f0e8d8',
};
const MOOD_EMOJI = {
  happy: '😊', sad: '😢', angry: '😡', excited: '🤩', anxious: '😰', calm: '😌', neutral: '😐',
};

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [diaries, setDiaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, public: 0, private: 0 });

  const fetchDiaries = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await diaryAPI.getMy({ page: 1, limit: 500 });
      setDiaries(data.data);
      const pub = data.data.filter(d => d.isPublic).length;
      setStats({ total: data.pagination.total, public: pub, private: data.pagination.total - pub });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchDiaries(); }, [fetchDiaries]);

  const grouped = groupByDate(diaries);

  const getDateLabel = (dateKey) => {
    const date = parseISO(dateKey);
    if (isToday(date)) return { main: format(date, 'dd/MM/yyyy'), badge: 'Hôm nay', isToday: true };
    if (isYesterday(date)) return { main: format(date, 'dd/MM/yyyy'), badge: 'Hôm qua', isToday: false };
    return { main: format(date, 'dd/MM/yyyy'), badge: format(date, 'EEEE', { locale: vi }), isToday: false };
  };

  const getDayMoods = (dayDiaries) => {
    const moods = dayDiaries.map(d => d.mood).filter(Boolean);
    return [...new Set(moods)].slice(0, 3);
  };

  return (
    <div className="page-wrapper">
      <div className="main-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '2rem'}}>
              Nhật ký của <span style={{ color: 'var(--gold)' }}>{user?.username}</span>
            </h1>
            <p style={{ color: 'var(--dust)', fontFamily: 'Inter, sans-serif', fontSize: '0.9rem' }}>
              Lưu giữ từng khoảnh khắc trong cuộc đời bạn
            </p>
          </div>
          <Link to="/diary/new" className="btn btn-primary">✍️ Viết nhật ký mới</Link>
        </div>

        <div className="stats-bar">
          <div className="stat-item"><div className="stat-value">{stats.total}</div><div className="stat-label">Tổng bài viết</div></div>
          <div className="stat-item"><div className="stat-value" style={{ color: 'var(--sage)' }}>{stats.public}</div><div className="stat-label">Công khai</div></div>
          <div className="stat-item"><div className="stat-value" style={{ color: 'var(--dust)' }}>{stats.private}</div><div className="stat-label">Riêng tư</div></div>
          <div className="stat-item"><div className="stat-value" style={{ color: 'var(--sepia)' }}>{grouped.length}</div><div className="stat-label">Ngày có nhật ký</div></div>
        </div>

        {loading ? (
          <div className="loading"><div className="spinner"></div></div>
        ) : grouped.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📝</div>
            <h3 className="empty-state-title">Chưa có nhật ký nào</h3>
            <p style={{ marginBottom: '24px' }}>Hãy bắt đầu ghi lại những khoảnh khắc đáng nhớ</p>
            <Link to="/diary/new" className="btn btn-primary">✍️ Viết nhật ký đầu tiên</Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
            {grouped.map(([dateKey, dayDiaries]) => {
              const label = getDateLabel(dateKey);
              const moods = getDayMoods(dayDiaries);
              const bgMood = dayDiaries[0]?.mood ? MOOD_COLORS[dayDiaries[0].mood] : 'var(--parchment)';

              return (
                <div key={dateKey}
                  onClick={() => navigate(`/dashboard/day/${dateKey}`)}
                  style={{
                    background: 'white',
                    border: label.isToday ? '2px solid var(--gold)' : '1px solid var(--border)',
                    borderRadius: 'var(--radius)',
                    padding: '0',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    overflow: 'hidden',
                    boxShadow: label.isToday ? '0 4px 20px rgba(201,150,58,0.2)' : '0 2px 8px var(--shadow)',
                    position: 'relative',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 30px var(--shadow-md)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = label.isToday ? '0 4px 20px rgba(201,150,58,0.2)' : '0 2px 8px var(--shadow)'; }}
                >
                  <div style={{ height: '6px', background: label.isToday ? 'var(--gold)' : bgMood }} />

                  <div style={{ padding: '16px' }}>
                    <div style={{ marginBottom: '8px' }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '2px 10px', borderRadius: '20px',
                        fontSize: '0.7rem', fontFamily: 'Inter, sans-serif', fontWeight: 600,
                        background: label.isToday ? 'var(--gold)' : 'var(--parchment)',
                        color: label.isToday ? 'white' : 'var(--sepia)',
                        textTransform: 'capitalize',
                      }}>
                        {label.isToday ? '⭐ Hôm nay' : label.badge}
                      </span>
                    </div>

                    <div style={{ fontFamily: 'Playfair Display, serif', fontSize: '2.2rem', fontWeight: 700, color: 'var(--ink)', lineHeight: 1, marginBottom: '4px' }}>
                      {format(parseISO(dateKey), 'dd')}
                    </div>
                    <div style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.8rem', color: 'var(--dust)', marginBottom: '12px' }}>
                      {format(parseISO(dateKey), 'MM/yyyy')}
                    </div>

                    <div style={{ fontSize: '1.2rem', marginBottom: '12px', letterSpacing: '2px' }}>
                      {moods.map(m => MOOD_EMOJI[m] || '😐').join(' ')}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.8rem', color: 'var(--dust)' }}>
                        {dayDiaries.length} bài viết
                      </span>
                      <span style={{ color: 'var(--gold)', fontSize: '1rem' }}>→</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}