import React from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

const MOOD_DATA = {
  happy: { emoji: '😊', label: 'Vui vẻ', class: 'mood-happy' },
  sad: { emoji: '😢', label: 'Buồn', class: 'mood-sad' },
  angry: { emoji: '😡', label: 'Tức giận', class: 'mood-angry' },
  excited: { emoji: '🤩', label: 'Phấn khích', class: 'mood-excited' },
  anxious: { emoji: '😰', label: 'Lo lắng', class: 'mood-anxious' },
  calm: { emoji: '😌', label: 'Bình yên', class: 'mood-calm' },
  neutral: { emoji: '😐', label: 'Bình thường', class: 'mood-neutral' },
};

export default function DiaryCard({ diary, showAuthor = false, onTogglePublic, onDelete, isOwner = false }) {
  const navigate = useNavigate();
  const mood = MOOD_DATA[diary.mood] || MOOD_DATA.neutral;

  const handleClick = () => navigate(`/diary/${diary._id}`);

  const stripHtml = (html) => {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
  };

  return (
    <div className="diary-card" onClick={handleClick}>
      {diary.coverImage && (
        <div style={{ margin: '-24px -24px 16px', height: '160px', overflow: 'hidden', borderRadius: 'var(--radius) var(--radius) 0 0' }}>
          <img src={diary.coverImage} alt={diary.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
        <h3 className="diary-card-title">{diary.title}</h3>
        <span className={`mood-badge ${mood.class}`} style={{ marginLeft: '8px', flexShrink: 0 }}>
          {mood.emoji} {mood.label}
        </span>
      </div>

      <p className="diary-card-excerpt">{stripHtml(diary.content)}</p>

      {diary.tags?.length > 0 && (
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '12px' }}>
          {diary.tags.slice(0, 3).map(tag => (
            <span key={tag} className="tag-chip">#{tag}</span>
          ))}
        </div>
      )}

      <div className="diary-card-meta" onClick={e => e.stopPropagation()}>
        {showAuthor && diary.author && (
          <span className="diary-card-author">
            <span className="author-avatar-sm">{diary.author.username?.[0]?.toUpperCase()}</span>
            {diary.author.username}
          </span>
        )}
        <span>📅 {format(new Date(diary.eventDate || diary.createdAt), 'dd/MM/yyyy', { locale: vi })}</span>
        {diary.comments && <span>💬 {diary.comments.length || 0}</span>}

        {isOwner && (
          <span style={{ marginLeft: 'auto', display: 'flex', gap: '6px' }}>
            <button
              className={`btn btn-sm ${diary.isPublic ? 'btn-success' : 'btn-secondary'}`}
              onClick={(e) => { e.stopPropagation(); onTogglePublic && onTogglePublic(diary._id, diary.isPublic); }}
              title={diary.isPublic ? 'Đang công khai - Click để đặt riêng tư' : 'Đang riêng tư - Click để công khai'}
            >
              {diary.isPublic ? ' Công khai' : ' Riêng tư'}
            </button>
            <button className="btn-icon btn-sm" onClick={(e) => { e.stopPropagation(); navigate(`/diary/${diary._id}/edit`); }} title="Chỉnh sửa">✏️</button>
            <button className="btn-icon btn-sm" onClick={(e) => { e.stopPropagation(); onDelete && onDelete(diary._id); }} title="Xóa" style={{ color: 'var(--rust)' }}>🗑️</button>
          </span>
        )}

        {!isOwner && (
          <span style={{ marginLeft: 'auto' }}>
            {diary.isPublic ? '🌐' : '🔒'}
          </span>
        )}
      </div>
    </div>
  );
}