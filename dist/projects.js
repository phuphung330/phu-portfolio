/** Verified project catalog for Phú's portfolio. Single source of truth for case studies. */
export const PROJECT_ORDER = [
  'ielts-lab',
  'englab',
  'p101',
  'meowclass',
  'english-gamfi',
  'speakloop'
];

export const PROJECTS = Object.freeze({
  'ielts-lab': Object.freeze({
    id: 'ielts-lab',
    index: '01',
    title: 'IELTS Lab',
    categories: ['learning'],
    categoryLabel: 'IELTS / EdTech',
    summary: 'Không gian luyện thi, học từ vựng SRS và thực hành kỹ năng IELTS.',
    context: 'Một không gian tập trung cho việc luyện IELTS: học từ vựng theo chủ đề, ôn tập theo lịch lặp lại ngắt quãng và thực hành các kỹ năng thi.',
    approach: 'Thiết kế tách bạch từng khu vực luyện tập để người học tập trung vào đúng kỹ năng đang cần ôn, thay vì phải chuyển qua lại giữa nhiều công cụ rời rạc.',
    features: [
      'Kho từ vựng với hoạt động học, nghe, nối từ và ôn tập theo lịch SRS.',
      'Khu vực luyện Reading, ghi chú và xem lại kết quả sau mỗi bài làm.',
      'Không gian Speaking và các công cụ thực hành trong cùng một Lab.'
    ],
    tech: ['Next.js', 'TypeScript', 'SRS'],
    image: Object.freeze({
      src: './assets/projects/ielts-lab.png',
      alt: 'Kho từ vựng IELTS Lab với bảng điều khiển học từ và các hoạt động ôn tập',
      width: 1200,
      height: 684
    }),
    liveUrl: null,
    cardTheme: 'blue-card',
    browserLabel: 'IELTS Lab / vocabulary'
  }),
  englab: Object.freeze({
    id: 'englab',
    index: '02',
    title: 'EngLab',
    categories: ['learning', 'speaking'],
    categoryLabel: 'Communication / Daily Practice',
    summary: 'Ứng dụng học tiếng Anh giao tiếp hằng ngày cho người mới cùng linh vật Quẹo.',
    context: 'Ứng dụng học tiếng Anh giao tiếp dành cho người mới. Các bài học kết hợp video hội thoại, từ vựng và nói theo, cùng linh vật Quẹo đồng hành trong hành trình học mỗi ngày.',
    approach: 'Chia nhỏ bài học thành chu trình xem hội thoại → học từ → nói theo để giảm áp lực cho người mới bắt đầu và giữ được nhịp thực hành đều đặn.',
    features: [
      'Học qua video hội thoại và tình huống giao tiếp gần gũi.',
      'Luyện từ vựng, nói theo và nhận phản hồi phát âm trực tiếp.',
      'Xây dựng nhịp học đều đặn với lộ trình bài học rõ ràng.'
    ],
    tech: ['Next.js', 'TypeScript', 'Supabase', 'Tailwind CSS'],
    image: Object.freeze({
      src: './assets/projects/englab.png',
      alt: 'Trang giới thiệu EngLab, ứng dụng học tiếng Anh giao tiếp cùng linh vật Quẹo',
      width: 1280,
      height: 720
    }),
    liveUrl: 'https://englab-app.vercel.app',
    cardTheme: 'peach-card',
    browserLabel: 'EngLab / everyday English'
  }),
  p101: Object.freeze({
    id: 'p101',
    index: '03',
    title: 'P101',
    categories: ['speaking'],
    categoryLabel: 'Pronunciation / American English',
    summary: 'Phòng lab ngữ âm tiếng Anh Mỹ với lộ trình từng âm rõ ràng trên trình duyệt.',
    context: 'Phòng lab ngữ âm tiếng Anh Mỹ với lộ trình bài học rõ ràng. Mỗi bài học là một không gian thực hành riêng, giúp người học tập trung vào từng phần của phát âm.',
    approach: 'Giữ kiến trúc gọn nhẹ bằng web tĩnh để người học mở là luyện ngay, lưu tiến độ ngay trên trình duyệt mà không cần quy trình đăng ký phức tạp.',
    features: [
      'Lộ trình luyện âm tiếng Anh Mỹ và các bài học tương tác.',
      'Theo dõi tiến độ, bài đã hoàn thành và chuỗi ngày học.',
      'Ứng dụng web tĩnh, lưu tiến độ ngay trên trình duyệt.'
    ],
    tech: ['JavaScript', 'HTML / CSS', 'Local storage'],
    image: Object.freeze({
      src: './assets/projects/p101.png',
      alt: 'Bảng điều khiển lộ trình học phát âm tiếng Anh Mỹ của P101',
      width: 1440,
      height: 900
    }),
    liveUrl: 'https://p101-lab.vercel.app',
    cardTheme: 'lilac-card',
    browserLabel: 'P101 / pronunciation lab'
  }),
  meowclass: Object.freeze({
    id: 'meowclass',
    index: '04',
    title: 'MeowClass',
    categories: ['learning'],
    categoryLabel: 'TOEIC / Learning Platform',
    summary: 'Học tiếng Anh & luyện TOEIC qua những buổi học ngắn với flashcard SRS.',
    context: 'Ứng dụng học tiếng Anh và luyện TOEIC với những buổi học ngắn mỗi ngày. MeowClass kết hợp luyện tập, từ vựng SRS và theo dõi tiến bộ trong một trải nghiệm có tinh thần vui chơi.',
    approach: 'Kết hợp nội dung luyện thi nghiêm túc với giao diện thân thiện và sổ lỗi sai để người học quay lại ôn đúng chỗ mình hay nhầm.',
    features: [
      'Luyện nghe, đọc và từ vựng theo hướng TOEIC.',
      'Flashcard SRS và các hoạt động học từ tương tác.',
      'Theo dõi tiến độ, chuỗi học và sổ lỗi sai cá nhân.'
    ],
    tech: ['Next.js', 'TypeScript', 'Supabase', 'PostgreSQL'],
    image: Object.freeze({
      src: './assets/projects/meowclass.png',
      alt: 'Giao diện học tiếng Anh và luyện TOEIC của MeowClass',
      width: 1280,
      height: 720
    }),
    liveUrl: null,
    cardTheme: 'butter-card',
    browserLabel: 'MeowClass / learn & play'
  }),
  'english-gamfi': Object.freeze({
    id: 'english-gamfi',
    index: '05',
    title: 'English Gamfi',
    categories: ['teaching'],
    categoryLabel: 'Classroom Tools / Gamification',
    summary: 'Bộ công cụ trò chơi và tương tác lớp học dành cho giáo viên tiếng Anh.',
    context: 'Bộ công cụ dành cho giáo viên tiếng Anh, đưa hoạt động từ vựng, trò chơi và tương tác vào lớp học. Học sinh có thể tham gia hoạt động bằng mã PIN hoặc QR.',
    approach: 'Gom các hoạt động giáo viên thường dùng trong giờ học vào một nơi duy nhất, tối ưu thao tác chiếu lớp và phản hồi âm thanh trực quan.',
    features: [
      'Flashcard, trắc nghiệm, chính tả, ghép cặp và minigame ôn bài.',
      'Công cụ lớp học: vòng quay, bảng vẽ, đồng hồ và gameshow.',
      'Quản lý lớp, giao bài và kết nối học sinh qua mã PIN hoặc QR.'
    ],
    tech: ['Next.js', 'TypeScript', 'Web Audio API', 'Framer Motion'],
    image: Object.freeze({
      src: './assets/projects/english-gamfi.png',
      alt: 'Trang chủ English Gamfi với các hoạt động từ vựng và công cụ lớp học tương tác',
      width: 1265,
      height: 712
    }),
    liveUrl: null,
    cardTheme: 'pink-card',
    browserLabel: 'English Gamfi / classroom playground'
  }),
  speakloop: Object.freeze({
    id: 'speakloop',
    index: '06',
    title: 'SpeakLoop',
    categories: ['speaking'],
    categoryLabel: 'Speaking / Web App',
    summary: 'Luyện nói theo câu mẫu và nhận phản hồi từng từ ngay trên trình duyệt.',
    context: 'Ứng dụng luyện nói ngay trên trình duyệt. Người học nghe câu mẫu, đọc lại và nhận phản hồi theo từng từ để biết phần nào cần thực hành thêm.',
    approach: 'Tận dụng Web Speech API và Web Audio API để tạo vòng lặp nghe → nói → xem lại trực tiếp mà không cần cài đặt thêm ứng dụng.',
    features: [
      'Nhận diện giọng nói và theo dõi tiến trình đọc theo từng từ.',
      'Bài tập phát âm IPA, hướng dẫn khẩu hình và nghe câu mẫu.',
      'Xem lại lượt luyện tập, danh sách từ cần ôn và tiến độ cá nhân.'
    ],
    tech: ['Next.js', 'TypeScript', 'Web Speech API', 'Web Audio API'],
    image: Object.freeze({
      src: './assets/projects/speakloop.png',
      alt: 'Trang luyện nói SpeakLoop với bài tập phát âm và phản hồi tương tác',
      width: 1280,
      height: 900
    }),
    liveUrl: null,
    cardTheme: 'mint-card',
    browserLabel: 'SpeakLoop / practice makes progress'
  })
});

/**
 * Look up a verified project record by slug.
 * @param {string} id
 */
export function getProject(id) {
  if (typeof id !== 'string') return null;
  return Object.prototype.hasOwnProperty.call(PROJECTS, id) ? PROJECTS[id] : null;
}
