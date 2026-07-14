import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const features = [
  {  title: 'Viết nhật ký', desc: 'Ghi lại những khoảnh khắc quý giá trong cuộc sống của bạn' },
  {  title: 'Riêng tư', desc: 'Kiểm soát hoàn toàn ai có thể đọc nhật ký của bạn' },
  {  title: 'Bình luận', desc: 'Chia sẻ và nhận phản hồi từ những người bạn cho phép đọc' },
  {  title: 'Theo dõi cảm xúc', desc: 'Ghi lại trạng thái tâm trạng và theo dõi sức khỏe tinh thần' },
];

export default function Home() {
  const { user } = useAuth();

  return (
    <div>
      <div className="hero">
        <h1 className="hero-title">Nhật ký cá nhân của bạn</h1>
        <p className="hero-subtitle">
          Một không gian riêng để ghi lại những suy nghĩ, cảm xúc và ký ức của bạn.
          Chia sẻ khi muốn, giữ kín khi cần.
        </p>
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
          {user ? (
            <>
              <Link to="/diary/new" className="btn btn-primary btn-lg"> Viết nhật ký mới</Link>
              <Link to="/dashboard" className="btn btn-secondary btn-lg"> Nhật ký của tôi</Link>
            </>
          ) : (
            <>
              <Link to="/register" className="btn btn-primary btn-lg"> Bắt đầu miễn phí</Link>
              <Link to="/explore" className="btn btn-secondary btn-lg"> Khám phá bài viết</Link>
            </>
          )}
        </div>
      </div>

      <div style={{ textAlign: 'center', padding: '8px 0 40px', color: 'var(--gold)', fontSize: '1.5rem', letterSpacing: '8px' }}>
        ✦ ✦ ✦
      </div>

      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '0 20px 60px' }}>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px' }}>
          {features.map((f, i) => (
            <div key={i} style={{ textAlign: 'center', padding: '32px 24px', background: 'white', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '16px' }}>{f.icon}</div>
              <h3 style={{ marginBottom: '8px', fontSize: '1.1rem' }}>{f.title}</h3>
              <p style={{ color: 'var(--dust)', fontSize: '0.875rem', lineHeight: '1.6' }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

   
      {!user && (
        <div style={{ background: 'var(--ink)', color: 'var(--cream)', padding: '60px 20px', textAlign: 'center', marginBottom: '0' }}>
          <h2 style={{ fontSize: '2rem', marginBottom: '16px', color: 'var(--gold-light)' }}>
            Bắt đầu hành trình hôm nay
          </h2>
          <p style={{ opacity: 0.7, marginBottom: '24px', fontFamily: 'Inter, sans-serif' }}>
            Hoàn toàn miễn phí. 
          </p>
          <Link to="/register" className="btn btn-primary btn-lg" style={{ background: 'var(--gold)', color: 'var(--ink)' }}>
            ✨ Tạo tài khoản ngay
          </Link>
        </div>
      )}
    </div>
  );
}
