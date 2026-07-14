require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Diary = require('./models/Diary');

const users = [
  { username: 'thanhtung', email: 'thanhtung@diary.com', password: '123456', bio: 'Thích chụp ảnh và cafe cuối tuần' },
  { username: 'minhanh', email: 'minhanh@diary.com', password: '123456', bio: 'Yêu viết lách và du lịch' },
  { username: 'quocbao', email: 'quocbao@diary.com', password: '123456', bio: 'Sinh viên FPT University' },
];

const diaryTemplates = [
  { title: 'Ngày đầu tiên đi làm', content: 'Hôm nay là ngày đầu tiên tôi đi làm ở công ty mới. Cảm giác vừa hồi hộp vừa háo hức.', mood: 'excited', tags: ['công việc', 'khởi đầu'], isPublic: true },
  { title: 'Một ngày mưa buồn', content: 'Trời mưa suốt cả ngày, tâm trạng cũng theo đó mà chùng xuống.', mood: 'sad', tags: ['mưa', 'cảm xúc'], isPublic: true },
  { title: 'Chuyến du lịch Đà Lạt', content: 'Cuối tuần vừa rồi mình cùng bạn bè đi Đà Lạt, không khí se lạnh thật dễ chịu.', mood: 'happy', tags: ['du lịch', 'đà lạt'], isPublic: true },
  { title: 'Ôn thi cuối kỳ', content: 'Deadline dồn dập, lịch thi dày đặc khiến mình khá lo lắng.', mood: 'anxious', tags: ['học tập', 'thi cử'], isPublic: false },
  { title: 'Buổi tối yên bình', content: 'Ngồi đọc sách bên tách trà ấm, mọi lo âu như tan biến.', mood: 'calm', tags: ['thư giãn'], isPublic: true },
  { title: 'Một ngày bình thường', content: 'Không có gì đặc biệt xảy ra hôm nay, chỉ là một ngày như bao ngày khác.', mood: 'neutral', tags: ['nhật ký'], isPublic: false },
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log(`Đã kết nối MongoDB: ${mongoose.connection.host}`);

  await Diary.deleteMany({});
  await User.deleteMany({});
  console.log('Đã xóa dữ liệu cũ');

  const createdUsers = [];
  for (const u of users) {
    const user = await User.create(u);
    createdUsers.push(user);
  }
  console.log(`Đã tạo ${createdUsers.length} user`);

  const createdDiaries = [];
  for (let i = 0; i < diaryTemplates.length; i++) {
    const template = diaryTemplates[i];
    const author = createdUsers[i % createdUsers.length];
    const diary = await Diary.create({
      ...template,
      author: author._id,
      views: Math.floor(Math.random() * 100),
      eventDate: new Date(Date.now() - i * 24 * 60 * 60 * 1000),
    });
    createdDiaries.push(diary);
  }
  console.log(`Đã tạo ${createdDiaries.length} bài nhật ký`);

  const [author0, commenter1, commenter2] = createdUsers;

  createdDiaries[0].comments.push({
    author: commenter1._id,
    content: 'Chúc mừng bạn nhé, chúc công việc mới thuận lợi!',
    likes: [author0._id, commenter2._id],
    replies: [
      { author: author0._id, content: 'Cảm ơn bạn nhiều nha!' },
    ],
  });
  createdDiaries[0].comments.push({
    author: commenter2._id,
    content: 'Công việc mới chắc hồi hộp lắm đây, cố lên!',
    likes: [commenter1._id],
  });
  await createdDiaries[0].save();
  console.log('Đã tạo bình luận mẫu (kèm like & reply)');

  console.log('\nTài khoản mẫu (mật khẩu chung: 123456):');
  users.forEach((u) => console.log(`  - ${u.email} (${u.username})`));

  await mongoose.disconnect();
  console.log('\nSeed database hoàn tất!');
}

seed().catch((err) => {
  console.error('Lỗi khi seed database:', err);
  process.exit(1);
});
