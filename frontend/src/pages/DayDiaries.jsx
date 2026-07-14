import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { format, parseISO, isToday, isYesterday } from 'date-fns';
import { vi } from 'date-fns/locale';
import { diaryAPI } from '../utils/api';
import DiaryCard from '../components/DiaryCard';

export default function DayDiaries() {
  const { dateKey } = useParams(); 
  const navigate = useNavigate();
  const [allDiaries, setAllDiaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ mood: '', isPublic: '' });

  useEffect(() => {
    diaryAPI.getMy({ page: 1, limit: 500 }).then(({ data }) => {
      const dayDiaries = data.data.filter(d => {
        const dKey = format(new Date(d.eventDate || d.createdAt), 'yyyy-MM-dd');
        return dKey === dateKey;
      });
      setAllDiaries(dayDiaries);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [dateKey]);

  const handleTogglePublic = async (id) => {
    try {
      await diaryAPI.togglePublic(id);
      setAllDiaries(prev => prev.map(d => d._id === id ? { ...d, isPublic: !d.isPublic } : d));
    } catch {
      alert('Không thể thay đổi trạng thái.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn chắc chắn muốn xóa bài viết này?')) return;
    try {
      await diaryAPI.delete(id);
      setAllDiaries(prev => prev.filter(d => d._id !== id));
    } catch {
      alert('Không thể xóa bài viết.');
    }
  };

  const filtered = allDiaries.filter(d => {
    if (filters.mood && d.mood !== filters.mood) return false;
    if (filters.isPublic !== '') {
      if (filters.isPublic === 'true' && !d.isPublic) return false;
      if (filters.isPublic === 'false' && d.isPublic) return false;
    }
    return true;
  });

  const getDateLabel = () => {
    const date = parseISO(dateKey);
    if (isToday(date)) return `Hôm nay — ${format(date, 'dd/MM/yyyy')}`;
    if (isYesterday(date)) return `Hôm qua — ${format(date, 'dd/MM/yyyy')}`;
    return format(date, 'EEEE, dd/MM/yyyy', { locale: vi });
  };

  return (
    <div className="page-wrapper">
      <div className="main-content">
        <button onClick={() => navigate('/dashboard')} className="btn btn-secondary btn-sm" style={{ marginBottom: '24px' }}>
          ← Quay lại lịch
        </button>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '1.8rem', textTransform: 'capitalize' }}>
              📅 {getDateLabel()}
            </h1>
            <p style={{ color: 'var(--dust)', fontFamily: 'Inter, sans-serif', fontSize: '0.9rem', marginTop: '4px' }}>
              {allDiaries.length} bài viết trong ngày này
            </p>
          </div>
          <Link to="/diary/new" className="btn btn-primary"> Viết thêm</Link>
        </div>

        <div className="filter-bar" style={{ marginBottom: '24px' }}>
          <select className="form-select" style={{ width: 'auto' }} value={filters.mood}
            onChange={e => setFilters(f => ({ ...f, mood: e.target.value }))}>
            <option value="">Tất cả cảm xúc</option>
            <option value="happy">😊 Vui vẻ</option>
            <option value="sad">😢 Buồn</option>
            <option value="angry">😡 Tức giận</option>
            <option value="excited">🤩 Phấn khích</option>
            <option value="anxious">😰 Lo lắng</option>
            <option value="calm">😌 Bình yên</option>
            <option value="neutral">😐 Bình thường</option>
          </select>
          <select className="form-select" style={{ width: 'auto' }} value={filters.isPublic}
            onChange={e => setFilters(f => ({ ...f, isPublic: e.target.value }))}>
            <option value="">Tất cả</option>
            <option value="true">🌐 Công khai</option>
            <option value="false">🔒 Riêng tư</option>
          </select>
          {(filters.mood || filters.isPublic) && (
            <button className="btn btn-secondary btn-sm" onClick={() => setFilters({ mood: '', isPublic: '' })}>
              ✕ Xóa bộ lọc
            </button>
          )}
        </div>

        {loading ? (
          <div className="loading"><div className="spinner"></div></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <h3 className="empty-state-title">
              {allDiaries.length === 0 ? 'Không có nhật ký trong ngày này' : 'Không có bài phù hợp với bộ lọc'}
            </h3>
          </div>
        ) : (
          <div className="diary-grid">
            {filtered.map(diary => (
              <DiaryCard key={diary._id} diary={diary} isOwner={true}
                onTogglePublic={handleTogglePublic} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}