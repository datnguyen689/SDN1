import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { diaryAPI, uploadAPI } from '../utils/api';
import { format } from 'date-fns';

const MOODS = [
  { value: 'happy', emoji: '😊', label: 'Vui vẻ' },
  { value: 'excited', emoji: '🤩', label: 'Phấn khích' },
  { value: 'calm', emoji: '😌', label: 'Bình yên' },
  { value: 'neutral', emoji: '😐', label: 'Bình thường' },
  { value: 'anxious', emoji: '😰', label: 'Lo lắng' },
  { value: 'sad', emoji: '😢', label: 'Buồn' },
  { value: 'angry', emoji: '😡', label: 'Tức giận' },
];

export default function DiaryForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const fileInputRef = useRef(null);

  const today = format(new Date(), 'yyyy-MM-dd');

  const [form, setForm] = useState({
    title: '',
    content: '',
    mood: 'neutral',
    tags: '',
    isPublic: false,
    allowComments: true,
    coverImage: '',
    eventDate: today,
  });
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEdit);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [uploading, setUploading] = useState(false);
  const [imagePreview, setImagePreview] = useState('');

  useEffect(() => {
    if (isEdit) {
      diaryAPI.getOne(id).then(({ data }) => {
        const d = data.data;
        const dateVal = format(new Date(d.eventDate), 'yyyy-MM-dd');
        setForm({
          title: d.title,
          content: d.content,
          mood: d.mood,
          tags: d.tags?.join(', ') || '',
          isPublic: d.isPublic,
          allowComments: d.allowComments,
          coverImage: d.coverImage || '',
          eventDate: dateVal,
        });
        if (d.coverImage) setImagePreview(d.coverImage);
        setFetchLoading(false);
      }).catch(() => navigate('/dashboard'));
    }
  }, [id, isEdit, navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Vui lòng chọn file ảnh (JPG, PNG, GIF...)');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Ảnh không được vượt quá 5MB');
      return;
    }

    setError('');
    setUploading(true);

    const localUrl = URL.createObjectURL(file);
    setImagePreview(localUrl);

    try {
      const { data } = await uploadAPI.image(file);
      setForm(f => ({ ...f, coverImage: data.url }));
      setImagePreview(data.url);
    } catch (err) {
      setError(err.response?.data?.message || 'Upload ảnh thất bại. Vui lòng thử lại.');
      setImagePreview('');
      setForm(f => ({ ...f, coverImage: '' }));
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = () => {
    setForm(f => ({ ...f, coverImage: '' }));
    setImagePreview('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError('Vui lòng nhập tiêu đề');
    if (!form.content.trim()) return setError('Vui lòng nhập nội dung');
    if (uploading) return setError('Vui lòng đợi ảnh upload xong');

    setError('');
    setLoading(true);

    const payload = {
      ...form,
      tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
    };

    try {
      if (isEdit) {
        await diaryAPI.update(id, payload);
        setSuccess('Cập nhật thành công!');
        setTimeout(() => navigate(`/diary/${id}`), 1000);
      } else {
        const { data } = await diaryAPI.create(payload);
        setSuccess('Tạo nhật ký thành công!');
        setTimeout(() => navigate(`/diary/${data.data._id}`), 1000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Có lỗi xảy ra. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) return <div className="loading"><div className="spinner"></div></div>;

  return (
    <div className="page-wrapper">
      <div className="main-content" style={{ maxWidth: '800px' }}>
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{  fontSize: '2rem' }}>
            {isEdit ? ' Chỉnh sửa nhật ký' : ' Viết nhật ký mới'}
          </h1>
          <p style={{ color: 'var(--dust)', fontFamily: 'Inter, sans-serif' }}>
            {isEdit ? 'Cập nhật câu chuyện của bạn' : 'Ghi lại khoảnh khắc này để không bao giờ quên'}
          </p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">✅ {success}</div>}

        <form onSubmit={handleSubmit} style={{ background: 'white', padding: '32px', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>

          <div className="form-group">
            <label className="form-label">Tiêu đề *</label>
            <input className="form-input" name="title" value={form.title} onChange={handleChange}
              placeholder="Tên bài nhật ký..." style={{ fontSize: '1.1rem' }} required />
          </div>

          <div className="form-group">
            <label className="form-label">📅 Ngày sự kiện</label>
            <input
              className="form-input"
              type="date"
              name="eventDate"
              value={form.eventDate}
              max={today}
              onChange={handleChange}
              style={{ width: 'auto' }}
            />
            <div style={{ fontSize: '0.75rem', color: 'var(--dust)', marginTop: '4px', fontFamily: 'Inter, sans-serif' }}>
              Chỉ có thể chọn ngày hôm nay trở về trước
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Tâm trạng hôm nay</label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {MOODS.map(m => (
                <button key={m.value} type="button"
                  onClick={() => setForm(f => ({ ...f, mood: m.value }))}
                  style={{
                    padding: '8px 16px', borderRadius: '20px', border: '2px solid',
                    cursor: 'pointer', transition: 'all 0.2s', fontFamily: 'Inter, sans-serif', fontSize: '0.875rem',
                    borderColor: form.mood === m.value ? 'var(--gold)' : 'var(--border)',
                    background: form.mood === m.value ? 'var(--parchment)' : 'white',
                    fontWeight: form.mood === m.value ? 600 : 400,
                  }}>
                  {m.emoji} {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Nội dung *</label>
            <textarea
              className="form-textarea"
              name="content"
              value={form.content}
              onChange={handleChange}
              placeholder="Hôm nay tôi đã..."
              style={{ minHeight: '280px', lineHeight: '1.8' }}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label"># Thẻ (cách nhau bằng dấu phẩy)</label>
            <input className="form-input" name="tags" value={form.tags} onChange={handleChange}
              placeholder="gia đình, du lịch, công việc..." />
          </div>

          <div className="form-group">
            <label className="form-label"> Ảnh bìa</label>

            {imagePreview && (
              <div style={{ position: 'relative', marginBottom: '12px', borderRadius: 'var(--radius)', overflow: 'hidden', maxHeight: '200px' }}>
                <img src={imagePreview} alt="preview" style={{ width: '100%', objectFit: 'cover', maxHeight: '200px' }} />
                {uploading && (
                  <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ color: 'white', fontFamily: 'Inter, sans-serif', fontSize: '0.875rem' }}>⏳ Đang tải lên...</div>
                  </div>
                )}
                {!uploading && (
                  <button type="button" onClick={handleRemoveImage}
                    style={{ position: 'absolute', top: '8px', right: '8px', background: 'rgba(0,0,0,0.6)', color: 'white', border: 'none', borderRadius: '50%', width: '28px', height: '28px', cursor: 'pointer', fontSize: '0.8rem' }}>
                    ✕
                  </button>
                )}
              </div>
            )}

            {!imagePreview && (
              <div
                onClick={() => fileInputRef.current?.click()}
                style={{
                  border: '2px dashed var(--border)', borderRadius: 'var(--radius)', padding: '32px',
                  textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s',
                  background: 'var(--cream)',
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--gold)'; e.currentTarget.style.background = 'var(--parchment)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--cream)'; }}
              >
                <div style={{ fontSize: '2rem', marginBottom: '8px' }}>📷</div>
                <div style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.875rem', color: 'var(--sepia)', fontWeight: 500 }}>
                  Click để chọn ảnh từ thiết bị
                </div>
                <div style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.75rem', color: 'var(--dust)', marginTop: '4px' }}>
                  JPG, PNG, GIF — tối đa 5MB
                </div>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              style={{ display: 'none' }}
            />

            {!imagePreview && (
              <div style={{ marginTop: '10px' }}>
                <input
                  className="form-input"
                  placeholder="Hoặc dán URL ảnh vào đây..."
                  value={form.coverImage}
                  onChange={e => {
                    setForm(f => ({ ...f, coverImage: e.target.value }));
                    setImagePreview(e.target.value);
                  }}
                />
              </div>
            )}
          </div>

          <div style={{ padding: '20px', background: 'var(--parchment)', borderRadius: 'var(--radius-sm)', marginBottom: '24px' }}>
            <h4 style={{ marginBottom: '16px', fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: '0.875rem', color: 'var(--ink-light)' }}>
              CÀI ĐẶT HIỂN THỊ
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                <label className="toggle">
                  <input type="checkbox" name="isPublic" checked={form.isPublic} onChange={handleChange} />
                  <span className="toggle-slider"></span>
                </label>
                <div>
                  <div style={{ fontFamily: 'Inter, sans-serif', fontWeight: 500, fontSize: '0.9rem' }}>
                    {form.isPublic ? '🌐 Công khai' : '🔒 Riêng tư'}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--dust)' }}>
                    {form.isPublic ? 'Mọi người có thể đọc bài viết này' : 'Chỉ bạn mới thấy bài viết này'}
                  </div>
                </div>
              </label>
              {form.isPublic && (
                <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                  <label className="toggle">
                    <input type="checkbox" name="allowComments" checked={form.allowComments} onChange={handleChange} />
                    <span className="toggle-slider"></span>
                  </label>
                  <div>
                    <div style={{ fontFamily: 'Inter, sans-serif', fontWeight: 500, fontSize: '0.9rem' }}>
                      {form.allowComments ? '💬 Cho phép bình luận' : '🚫 Tắt bình luận'}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--dust)' }}>
                      {form.allowComments ? 'Người đọc có thể để lại bình luận' : 'Bình luận bị tắt'}
                    </div>
                  </div>
                </label>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>Hủy</button>
            <button type="submit" className="btn btn-primary btn-lg" disabled={loading || uploading}>
              {uploading ? '⏳ Đang tải ảnh...' : loading ? '⏳ Đang lưu...' : isEdit ? '💾 Cập nhật' : '✨ Lưu nhật ký'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}