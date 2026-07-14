import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { diaryAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const MOOD_DATA = {
  happy: { emoji: '😊', label: 'Vui vẻ', class: 'mood-happy' },
  sad: { emoji: '😢', label: 'Buồn', class: 'mood-sad' },
  angry: { emoji: '😡', label: 'Tức giận', class: 'mood-angry' },
  excited: { emoji: '🤩', label: 'Phấn khích', class: 'mood-excited' },
  anxious: { emoji: '😰', label: 'Lo lắng', class: 'mood-anxious' },
  calm: { emoji: '😌', label: 'Bình yên', class: 'mood-calm' },
  neutral: { emoji: '😐', label: 'Bình thường', class: 'mood-neutral' },
};

// Component Reply Box
function ReplyBox({ commentId, diaryId, onReplyAdded, onCancel }) {
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!content.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await diaryAPI.addReply(diaryId, commentId, { content });
      onReplyAdded(commentId, data.data);
      setContent('');
      onCancel();
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể gửi reply');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ marginTop: '8px', marginLeft: '40px', display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
      <textarea
        className="form-textarea"
        value={content}
        onChange={e => setContent(e.target.value)}
        placeholder="Viết reply..."
        style={{ minHeight: '60px', fontSize: '0.875rem', flex: 1 }}
        autoFocus
      />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <button
          className="btn btn-primary btn-sm"
          onClick={handleSubmit}
          disabled={submitting || !content.trim()}
        >
          {submitting ? '...' : 'Gửi'}
        </button>
        <button className="btn btn-secondary btn-sm" onClick={onCancel}>Hủy</button>
      </div>
    </div>
  );
}

export default function DiaryDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [diary, setDiary] = useState(null);
  const [isOwner, setIsOwner] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [comment, setComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [replyingTo, setReplyingTo] = useState(null); 

  useEffect(() => {
    diaryAPI.getOne(id)
      .then(({ data }) => {
        setDiary(data.data);
        setIsOwner(data.isOwner);
        setLoading(false);
      })
      .catch(err => {
        setError(err.response?.data?.message || 'Không tìm thấy bài viết');
        setLoading(false);
      });
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Bạn chắc chắn muốn xóa bài viết này?')) return;
    try {
      await diaryAPI.delete(id);
      navigate('/dashboard');
    } catch {
      alert('Không thể xóa bài viết');
    }
  };

  const handleTogglePublic = async () => {
    try {
      const { data } = await diaryAPI.togglePublic(id);
      setDiary(d => ({ ...d, isPublic: data.isPublic }));
    } catch {
      alert('Không thể thay đổi trạng thái');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmittingComment(true);
    try {
      const { data } = await diaryAPI.addComment(id, { content: comment });
      setDiary(d => ({ ...d, comments: [...d.comments, data.data] }));
      setComment('');
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể gửi bình luận');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Xóa bình luận này?')) return;
    try {
      await diaryAPI.deleteComment(id, commentId);
      setDiary(d => ({ ...d, comments: d.comments.filter(c => c._id !== commentId) }));
    } catch {
      alert('Không thể xóa bình luận');
    }
  };


  const handleLikeComment = async (commentId) => {
    if (!user) return;
    try {
      const { data } = await diaryAPI.likeComment(id, commentId);
      setDiary(d => ({
        ...d,
        comments: d.comments.map(c =>
          c._id === commentId
            ? {
                ...c,
                likes: data.liked
                  ? [...(c.likes || []), user.id]
                  : (c.likes || []).filter(uid => uid !== user.id),
              }
            : c
        ),
      }));
    } catch {
      alert('Không thể like bình luận');
    }
  };

  // Thêm reply vào state
  const handleReplyAdded = (commentId, newReply) => {
    setDiary(d => ({
      ...d,
      comments: d.comments.map(c =>
        c._id === commentId
          ? { ...c, replies: [...(c.replies || []), newReply] }
          : c
      ),
    }));
  };

  // Xóa reply
  const handleDeleteReply = async (commentId, replyId) => {
    if (!window.confirm('Xóa reply này?')) return;
    try {
      await diaryAPI.deleteReply(id, commentId, replyId);
      setDiary(d => ({
        ...d,
        comments: d.comments.map(c =>
          c._id === commentId
            ? { ...c, replies: c.replies.filter(r => r._id !== replyId) }
            : c
        ),
      }));
    } catch {
      alert('Không thể xóa reply');
    }
  };

  if (loading) return <div className="loading"><div className="spinner"></div></div>;
  if (error) return (
    <div className="page-wrapper"><div className="main-content">
      <div className="empty-state">
        <div className="empty-state-icon">🔒</div>
        <h3 className="empty-state-title">{error}</h3>
        <Link to="/" className="btn btn-secondary" style={{ marginTop: '16px' }}>← Về trang chủ</Link>
      </div>
    </div></div>
  );

  const mood = MOOD_DATA[diary.mood] || MOOD_DATA.neutral;

  return (
    <div className="page-wrapper">
      <div className="main-content">
        <div className="diary-detail">
          <button onClick={() => navigate(-1)} className="btn btn-secondary btn-sm" style={{ marginBottom: '24px' }}>← Quay lại</button>

          {diary.coverImage && (
            <div style={{ borderRadius: 'var(--radius)', overflow: 'hidden', marginBottom: '32px', maxHeight: '360px' }}>
              <img src={diary.coverImage} alt={diary.title} style={{ width: '100%', objectFit: 'cover' }} />
            </div>
          )}

          <div style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px', flexWrap: 'wrap' }}>
              <span className={`mood-badge ${mood.class}`} style={{ fontSize: '0.9rem', padding: '4px 14px' }}>
                {mood.emoji} {mood.label}
              </span>
              <span style={{ background: diary.isPublic ? '#d1fae5' : 'var(--parchment)', color: diary.isPublic ? 'var(--sage)' : 'var(--sepia)', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontFamily: 'Inter, sans-serif' }}>
                {diary.isPublic ? '🌐 Công khai' : '🔒 Riêng tư'}
              </span>
            </div>

            <h1 className="diary-detail-title">{diary.title}</h1>

            <div style={{ display: 'flex', gap: '16px', color: 'var(--dust)', fontSize: '0.875rem', fontFamily: 'Inter, sans-serif', flexWrap: 'wrap', marginBottom: '8px' }}>
              {diary.author && <span>Người viết: {diary.author.username}</span>}
              <span>📅 {format(new Date(diary.eventDate || diary.createdAt), 'dd MMMM yyyy', { locale: vi })}</span>
              <span>💬 {diary.comments?.length || 0} bình luận</span>
            </div>

            {diary.tags?.length > 0 && (
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {diary.tags.map(tag => <span key={tag} className="tag-chip">#{tag}</span>)}
              </div>
            )}
          </div>

          {isOwner && (
            <div style={{ display: 'flex', gap: '8px', padding: '16px', background: 'var(--parchment)', borderRadius: 'var(--radius-sm)', marginBottom: '32px', flexWrap: 'wrap' }}>
              <Link to={`/diary/${id}/edit`} className="btn btn-secondary btn-sm"> Chỉnh sửa</Link>
              <button onClick={handleTogglePublic} className={`btn btn-sm ${diary.isPublic ? 'btn-success' : 'btn-secondary'}`}>
                {diary.isPublic ? ' Đặt riêng tư' : ' Công khai '}
              </button>
              <button onClick={handleDelete} className="btn btn-danger btn-sm"> Xóa bài</button>
            </div>
          )}

          <div className="diary-content" style={{ paddingBottom: '40px', borderBottom: '1px solid var(--border)' }}>
            {diary.content.split('\n').map((para, i) => (
              para.trim() ? <p key={i}>{para}</p> : <br key={i} />
            ))}
          </div>

          {diary.isPublic && (
            <div style={{ marginTop: '40px' }}>
              <h3 style={{ marginBottom: '24px', fontSize: '1.4rem' }}>
                 Bình luận ({diary.comments?.length || 0})
              </h3>

              {user ? (
                diary.allowComments ? (
                  <form onSubmit={handleAddComment} style={{ marginBottom: '32px', padding: '20px', background: 'white', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                      <div className="nav-avatar" style={{ flexShrink: 0, marginTop: '4px' }}>{user.username[0].toUpperCase()}</div>
                      <div style={{ flex: 1 }}>
                        <textarea
                          className="form-textarea"
                          value={comment}
                          onChange={e => setComment(e.target.value)}
                          placeholder="Viết bình luận của bạn..."
                          style={{ minHeight: '80px', marginBottom: '10px' }}
                        />
                        <button type="submit" className="btn btn-primary btn-sm" disabled={submittingComment || !comment.trim()}>
                          {submittingComment ? '⏳...' : ' Gửi bình luận'}
                        </button>
                      </div>
                    </div>
                  </form>
                ) : (
                  <div className="alert" style={{ background: 'var(--parchment)', marginBottom: '24px' }}>
                    🚫 Tác giả đã tắt bình luận cho bài viết này
                  </div>
                )
              ) : (
                <div className="alert" style={{ background: 'var(--parchment)', marginBottom: '24px' }}>
                  <Link to="/login" style={{ color: 'var(--gold)', fontWeight: 600 }}>Đăng nhập</Link> để bình luận
                </div>
              )}

              {diary.comments?.length === 0 ? (
                <p style={{ color: 'var(--dust)', fontStyle: 'italic', textAlign: 'center', padding: '32px 0' }}>
                  Chưa có bình luận nào. Hãy là người đầu tiên! ✨
                </p>
              ) : (
                diary.comments.map(c => (
                  <div key={c._id} className="comment">
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div className="author-avatar-sm" style={{ width: '32px', height: '32px', fontSize: '0.8rem' }}>
                          {c.author?.username?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <span className="comment-author">{c.author?.username}</span>
                          <span className="comment-date" style={{ marginLeft: '8px' }}>
                            {format(new Date(c.createdAt), 'dd/MM/yyyy HH:mm')}
                          </span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                        {(() => {
                          const liked = user && (c.likes || []).some(uid => uid === user.id || uid?._id === user.id);
                          const likeCount = (c.likes || []).length;
                          return (
                            <button
                              onClick={() => user ? handleLikeComment(c._id) : alert('Vui lòng đăng nhập để thích bình luận')}
                              style={{
                                display: 'inline-flex', alignItems: 'center', gap: '5px',
                                padding: '4px 12px', borderRadius: '20px', border: '1px solid',
                                cursor: 'pointer',
                                fontSize: '0.78rem', fontFamily: 'Inter, sans-serif',
                                fontWeight: liked ? 600 : 400,
                                transition: 'all 0.2s',
                                background: liked ? '#fee2e2' : 'white',
                                borderColor: liked ? '#fca5a5' : 'var(--border)',
                                color: liked ? '#b85c38' : 'var(--dust)',
                              }}
                              title={user ? (liked ? 'Bỏ thích' : 'Thích') : 'Đăng nhập để thích'}
                            >
                              <span style={{ fontSize: '0.9rem' }}>{liked ? 'Like' : ''}</span>
                              <span>{likeCount > 0 ? likeCount : 'Thích'}</span>
                            </button>
                          );
                        })()}
                        {/* Nút Reply */}
                        {user && diary.allowComments && (
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => setReplyingTo(replyingTo === c._id ? null : c._id)}
                            style={{ fontSize: '0.75rem', padding: '3px 10px' }}
                          >
                            {replyingTo === c._id ? '✕ Hủy' : '↩️ Reply'}
                          </button>
                        )}
                        {(user && (c.author?._id === user.id || isOwner)) && (
                          <button onClick={() => handleDeleteComment(c._id)} className="btn-icon" style={{ fontSize: '0.75rem', padding: '4px 8px' }} title="Xóa">🗑️</button>
                        )}
                      </div>
                    </div>

                    {/* Comment content */}
                    <p className="comment-content" style={{ marginLeft: '42px', marginTop: '6px' }}>{c.content}</p>

                    {/* Reply input box */}
                    {replyingTo === c._id && (
                      <ReplyBox
                        commentId={c._id}
                        diaryId={id}
                        onReplyAdded={handleReplyAdded}
                        onCancel={() => setReplyingTo(null)}
                      />
                    )}

                    {/* Replies list */}
                    {c.replies?.length > 0 && (
                      <div style={{ marginLeft: '42px', marginTop: '10px', borderLeft: '2px solid var(--border)', paddingLeft: '16px' }}>
                        {c.replies.map(r => (
                          <div key={r._id} style={{ marginBottom: '10px', paddingBottom: '10px', borderBottom: '1px solid var(--parchment)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <div className="author-avatar-sm" style={{ width: '24px', height: '24px', fontSize: '0.65rem', background: 'var(--sepia)' }}>
                                  {r.author?.username?.[0]?.toUpperCase()}
                                </div>
                                <span style={{ fontWeight: 600, fontSize: '0.8rem', fontFamily: 'Inter, sans-serif' }}>
                                  {r.author?.username}
                                </span>
                                <span style={{ fontSize: '0.72rem', color: 'var(--dust)', fontFamily: 'Inter, sans-serif' }}>
                                  {format(new Date(r.createdAt), 'dd/MM/yyyy HH:mm')}
                                </span>
                              </div>
                              {(user && (r.author?._id === user.id || isOwner)) && (
                                <button
                                  onClick={() => handleDeleteReply(c._id, r._id)}
                                  className="btn-icon"
                                  style={{ fontSize: '0.7rem', padding: '3px 6px' }}
                                  title="Xóa reply"
                                >🗑️</button>
                              )}
                            </div>
                            <p style={{ fontSize: '0.9rem', color: 'var(--ink-light)', marginTop: '4px', marginLeft: '32px' }}>
                              {r.content}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}