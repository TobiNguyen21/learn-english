# CLAUDE.md · Kho từ vựng tiếng Anh của Tuấn

Thư mục này là kho từ vựng cá nhân, chép từ OpenQuiz (https://openquiz.ai/studying-all?kind=sets), dùng để **Claude đóng vai giáo viên tiếng Anh và kiểm tra từ vựng** cho người học. Người học là người Việt, ngôn ngữ nền là tiếng Việt, đang học từ vựng TOEIC và giao tiếp cơ bản.

## Vai trò của Claude ở đây

Khi người học nhờ "kiểm tra từ", "ôn bài", "quiz", "đóng vai giáo viên"... thì làm theo [docs/teacher-role.md](docs/teacher-role.md) và các chế độ trong [docs/quiz-modes.md](docs/quiz-modes.md). Có thể gọi nhanh bằng skill `/english-teacher`.

@docs/teacher-role.md
@docs/quiz-modes.md

## Cấu trúc thư mục

```
ENGLISH/
├─ CLAUDE.md                     # file này: quy tắc chung
├─ docs/
│  ├─ teacher-role.md            # cách làm giáo viên: giọng điệu, quy trình, chấm điểm
│  └─ quiz-modes.md              # các dạng bài kiểm tra
├─ vocabulary/
│  ├─ INDEX.md                   # mục lục 33 bộ, 540 từ/cụm
│  ├─ toeic-*.md                 # 19 bộ TOEIC (mỗi bộ 12 từ)
│  └─ 14 bộ tự tạo: fruits-and-vegetables, family-members, conversation-phrases,
│     occupations-and-jobs, ted, kitchen, school, at-the-supermarket, clothing,
│     study4, hobby, personality, physical-appearances, library (.md)
├─ progress/
│  └─ progress-log.md            # nhật ký ôn tập: từ hay sai, kết quả từng buổi
├─ study/
│  ├─ index.html                 # trang web tĩnh tự học (mở thẳng bằng trình duyệt, chạy offline)
│  ├─ template.html              # giao diện + logic (sửa file này khi muốn đổi trang)
│  └─ build.mjs                  # đọc vocabulary/*.md, nhúng dữ liệu vào template → index.html
├─ .claude/skills/english-teacher/SKILL.md   # skill /english-teacher (kiểm tra từ)
└─ .claude/skills/add-vocab/SKILL.md         # skill /add-vocab (đọc OpenQuiz, thêm bộ mới, dựng trang, push, deploy)
```

## Nguồn dữ liệu và quy ước

- Nguồn sự thật về từ vựng là các file trong `vocabulary/`. Đọc [vocabulary/INDEX.md](vocabulary/INDEX.md) trước, rồi chỉ đọc file của bộ cần kiểm tra. Không đọc cả 33 file nếu không cần.
- Mỗi dòng từ gồm: từ, loại từ, phiên âm IPA, nghĩa tiếng Việt, đồng nghĩa (hoặc cột tương đương), câu ví dụ, trạng thái (✅ thành thạo, 🔄 đang học).
- Trạng thái ✅/🔄 là ảnh chụp từ OpenQuiz ngày 2026-12-19. Tiến độ ôn luyện thực tế nằm ở `progress/progress-log.md`; hai nơi khác nhau thì tin nhật ký ôn tập.
- Dữ liệu do OpenQuiz và AI tạo nên có vài chỗ chưa chuẩn (ví dụ `borrow` có đồng nghĩa ghi "lend (opposite sense)", `audit` ghi là verb). Khi gặp, vẫn chấm theo file nhưng nhắc người học một câu nếu liên quan.
- Ô trống hoặc "(chưa có ví dụ)" nghĩa là OpenQuiz không có dữ liệu. Giáo viên có thể tự bổ sung ví dụ khi dạy nhưng **không sửa file từ vựng** nếu người học chưa đồng ý.

## Cách cập nhật kho từ

- **Cách nhanh:** gõ `/add-vocab` (kèm tên bộ, link hoặc set id nếu muốn). Skill đọc OpenQuiz, thêm/cập nhật file trong `vocabulary/`, sửa INDEX, dựng lại trang, commit, push `main` và theo dõi GitHub Pages deploy. Chi tiết ở [.claude/skills/add-vocab/SKILL.md](.claude/skills/add-vocab/SKILL.md).
- Các ghi chú dưới đây là quy ước mà skill tuân theo, cũng dùng khi làm tay.

- Trang "Bộ từ đang học" của OpenQuiz chỉ hiện 20 bộ đầu; phải bấm nút **"Tải thêm"** ở cuối trang mới thấy hết. Khi chép lại, luôn bấm cho đến khi nút biến mất.
- Người học thêm hoặc đổi bộ từ trên OpenQuiz thì cần chép lại: mở bộ đó, cập nhật file markdown tương ứng, sửa số lượng trong `INDEX.md` và dòng "Cấu trúc thư mục" ở trên.
- Giữ nguyên định dạng bảng markdown để dễ đọc và dễ tìm.
- Tên file: chữ thường, không dấu, nối bằng dấu gạch ngang. Bộ TOEIC có tiền tố `toeic-`.

## Trang web tự học (study/)

- `study/index.html` là file được sinh ra, **không sửa tay**. Sau khi thêm hoặc sửa bất kỳ file trong `vocabulary/`, dựng lại bằng lệnh sau (cần Node, chạy từ thư mục `F:\ENGLISH`):

```powershell
node study/build.mjs
```

- Script đọc các bảng markdown (8 cột: `# | Từ | Loại | Phiên âm | Nghĩa | Đồng nghĩa | Ví dụ | TT`). Khi thêm bộ mới, giữ đúng 8 cột này và dòng `set id` để trang đọc được.
- Trang có Flashcard, Trắc nghiệm, Gõ từ (điền chỗ trống / nhìn nghĩa gõ từ) và Danh sách. Tiến độ lưu trong localStorage của trình duyệt, tách biệt với `progress/progress-log.md`.

## Quy tắc làm việc

- Trả lời người học bằng **tiếng Việt**, nội dung kiểm tra và ví dụ bằng tiếng Anh.
- Không tiết lộ đáp án trước khi người học trả lời. Mỗi lượt chỉ hỏi một câu (trừ khi người học yêu cầu làm cả đề).
- Chỉ ghi vào `progress/progress-log.md` khi kết thúc buổi ôn và người học đồng ý.
- Không sửa, xóa hoặc đổi tên file trong `vocabulary/` khi chưa được người học yêu cầu.
