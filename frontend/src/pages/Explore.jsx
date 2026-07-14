import React, { useState, useEffect, useCallback } from 'react';
import { diaryAPI } from '../utils/api';
import DiaryCard from '../components/DiaryCard';

export default function Explore() {
  const [diaries, setDiaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, total: 0, pages: 1 });
  const [filters, setFilters] = useState({ search: '', mood: '', tag: '' });
  const [searchInput, setSearchInput] = useState('');

  const fetchDiaries = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 9 };
      if (filters.search) params.search = filters.search;
      if (filters.mood) params.mood = filters.mood;
      if (filters.tag) params.tag = filters.tag;

      const { data } = await diaryAPI.getPublic(params);
      setDiaries(data.data);
      setPagination(data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchDiaries(1); }, [fetchDiaries]);

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters(f => ({ ...f, search: searchInput }));
  };

  return (
    <div className="page-wrapper">
      <div className="main-content">
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>
            Khám phá nhật ký cộng đồng
          </h1>
          <p style={{ color: 'var(--dust)', fontFamily: 'Inter, sans-serif' }}>
            Những câu chuyện được chia sẻ từ cộng đồng • {pagination.total} bài viết
          </p>
        </div>

        <div className="filter-bar">
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '8px', flex: 1 }}>
            <input
              className="search-input"
              placeholder=" Tìm kiếm nhật ký, thẻ..."
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
            />
            <button type="submit" className="btn btn-secondary">Tìm</button>
          </form>
          <select className="form-select" style={{ width: 'auto' }} value={filters.mood} onChange={e => setFilters(f => ({ ...f, mood: e.target.value }))}>
            <option value="">Tất cả cảm xúc</option>
            <option value="happy">😊 Vui vẻ</option>
            <option value="sad">😢 Buồn</option>
            <option value="angry">😡 Tức giận</option>
            <option value="excited">🤩 Phấn khích</option>
            <option value="anxious">😰 Lo lắng</option>
            <option value="calm">😌 Bình yên</option>
            <option value="neutral">😐 Bình thường</option>
          </select>
        </div>

        {loading ? (
          <div className="loading"><div className="spinner"></div></div>
        ) : diaries.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🌐</div>
            <h3 className="empty-state-title">Chưa có bài viết công khai</h3>
            <p>Hãy là người đầu tiên chia sẻ nhật ký với cộng đồng!</p>
          </div>
        ) : (
          <>
            <div className="diary-grid">
              {diaries.map(diary => (
                <DiaryCard key={diary._id} diary={diary} showAuthor={true} />
              ))}
            </div>
            {pagination.pages > 1 && (
              <div className="pagination">
                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
                  <button key={p} className={`page-btn ${p === pagination.page ? 'active' : ''}`} onClick={() => fetchDiaries(p)}>{p}</button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
