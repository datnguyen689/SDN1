# 📖 Nhật Ký Cá Nhân - Personal Diary Web App

Project cuối kỳ môn SDN - Đại học FPT  
**Stack:** MongoDB + Node.js (Express) + React + JWT

---

## 📁 Cấu trúc Project

```
diary-app/
├── backend/                 # Node.js + Express API
│   ├── config/
│   │   └── db.js           # MongoDB connection
│   ├── middleware/
│   │   └── auth.js         # JWT middleware
│   ├── models/
│   │   ├── User.js         # User schema
│   │   └── Diary.js        # Diary + Comment schema
│   ├── routes/
│   │   ├── auth.js         # /api/auth/*
│   │   └── diary.js        # /api/diaries/*
│   ├── .env.example
│   ├── package.json
│   └── server.js           # Entry point
│
└── frontend/               # React App
    ├── public/
    │   └── index.html
    └── src/
        ├── components/
        │   ├── Navbar.jsx
        │   └── DiaryCard.jsx
        ├── context/
        │   └── AuthContext.jsx  # JWT + user state
        ├── pages/
        │   ├── Home.jsx
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   ├── Dashboard.jsx    # My diaries
        │   ├── Explore.jsx      # Public diaries
        │   ├── DiaryDetail.jsx  # View + comments
        │   ├── DiaryForm.jsx    # Create / Edit
        │   └── Profile.jsx
        ├── styles/
        │   └── global.css
        ├── utils/
        │   └── api.js          # Axios instance
        ├── App.jsx
        └── index.js
```

---

## 🚀 Cài đặt & Chạy

### 1. Chuẩn bị
- Node.js >= 16
- MongoDB (local hoặc MongoDB Atlas)

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
# Sửa file .env: điền MONGODB_URI và JWT_SECRET
npm run dev
```

### 3. Frontend

```bash
cd frontend
npm install
npm start
```

Truy cập: http://localhost:3000

---

## 🔑 API Endpoints

### Auth (`/api/auth`)
| Method | URL | Mô tả | Auth |
|--------|-----|-------|------|
| POST | `/register` | Đăng ký | ❌ |
| POST | `/login` | Đăng nhập | ❌ |
| GET | `/me` | Lấy thông tin | ✅ |
| PUT | `/profile` | Cập nhật hồ sơ | ✅ |
| PUT | `/change-password` | Đổi mật khẩu | ✅ |

### Diaries (`/api/diaries`)
| Method | URL | Mô tả | Auth |
|--------|-----|-------|------|
| GET | `/` | Lấy bài viết công khai | Optional |
| GET | `/my` | Lấy bài viết của tôi | ✅ |
| GET | `/:id` | Xem chi tiết | Optional |
| POST | `/` | Tạo nhật ký mới | ✅ |
| PUT | `/:id` | Chỉnh sửa | ✅ Owner |
| DELETE | `/:id` | Xóa | ✅ Owner |
| PATCH | `/:id/toggle-public` | Bật/tắt công khai | ✅ Owner |
| POST | `/:id/comments` | Thêm bình luận | ✅ |
| DELETE | `/:id/comments/:cId` | Xóa bình luận | ✅ Owner/Author |

---

## ✨ Tính năng

### User (đăng nhập)
- ✅ Đăng ký / đăng nhập bằng email + JWT
- ✅ Tạo, chỉnh sửa, xóa nhật ký
- ✅ Set công khai / riêng tư từng bài
- ✅ Bật / tắt bình luận từng bài
- ✅ Chọn tâm trạng (mood) cho bài viết
- ✅ Thêm thẻ (tags) và ảnh bìa
- ✅ Xem và xóa bình luận trên bài của mình
- ✅ Chỉnh sửa hồ sơ, đổi mật khẩu

### Guest (chưa đăng nhập)
- ✅ Xem các bài viết công khai
- ✅ Tìm kiếm và lọc bài viết
- ✅ Xem chi tiết bài viết + bình luận

---

## 🗄️ MongoDB Schema

### User
```js
{ username, email, password (hashed), avatar, bio, role, timestamps }
```

### Diary
```js
{
  author: ObjectId(User),
  title, content, mood, tags, 
  isPublic, allowComments,
  coverImage, eventDate, views,
  comments: [{ author, authorName, content, timestamps }],
  timestamps
}
```

---

## 🔐 Bảo mật
- Password được hash bằng bcrypt (salt 12)
- JWT token expire sau 7 ngày
- Protected routes kiểm tra token mỗi request
- Chỉ owner mới có thể sửa/xóa bài của mình

---

*Project SDN - FPT University*
