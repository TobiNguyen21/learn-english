---
name: add-vocab
description: Cập nhật kho từ vựng từ OpenQuiz. Đọc danh sách bộ từ trên web OpenQuiz, thêm bộ mới hoặc từ mới vào vocabulary/, cập nhật INDEX, dựng lại trang study/, commit và push để GitHub Pages tự deploy. Dùng khi người học nói "thêm từ mới", "cập nhật bộ từ", "đồng bộ OpenQuiz", "chép bộ từ mới", hoặc gõ /add-vocab (có thể kèm tên bộ, link hoặc set id).
---

# Thêm từ mới từ OpenQuiz và deploy

Mục tiêu: người học vừa thêm hoặc sửa bộ từ trên OpenQuiz → chạy skill này → kho `vocabulary/` có bộ mới → trang https://tobinguyen21.github.io/learn-english/ tự cập nhật.

Làm việc trong thư mục `F:\ENGLISH`, nhánh `main`, remote `origin` = https://github.com/TobiNguyen21/learn-english. Trả lời người học bằng tiếng Việt. Người học gọi skill này nghĩa là đã đồng ý cho thêm/sửa file trong `vocabulary/` và push lên `main`; không cần hỏi lại từng bước, chỉ dừng khi gặp mục "Khi nào dừng lại".

## Bước 0 · Chuẩn bị

1. Chạy `git status --short`. Nếu có thay đổi dở dang không liên quan, nói với người học trước khi tiếp tục và chỉ `git add` đúng các file của skill này.
2. Đọc `vocabulary/INDEX.md` để biết bộ nào đã có.

## Bước 1 · Chọn trình duyệt

- Ưu tiên **Claude in Chrome** (tiện ích trong Brave của người học, đã đăng nhập sẵn). Gọi `list_connected_browsers`, chọn máy `isLocal: true` / Windows. Nếu có nhiều hơn một máy, hỏi người học chọn máy nào (không tự chọn).
- Nếu tiện ích không kết nối, dùng **trình duyệt tích hợp** (`mcp__Claude_Browser__*`), phiên đăng nhập OpenQuiz thường vẫn còn.
- Nếu OpenQuiz hiện trang chủ/đăng nhập: bảo người học tự đăng nhập trong trình duyệt đó rồi nói "xong". Không bao giờ nhập mật khẩu hay thông tin đăng nhập thay họ.
- Công cụ chạy JavaScript trong trang chỉ để **đọc** `document.body.innerText`. `get_page_text` không dùng được vì trả về nội dung trang chủ nằm bên dưới.

## Bước 2 · Tìm bộ mới hoặc bộ có thay đổi

Nếu người học đã đưa link, set id hoặc tên bộ thì bỏ qua phát hiện, nhảy tới Bước 3 cho bộ đó. Nếu không, đối chiếu cả danh sách.

1. Mở `https://openquiz.ai/studying-all?kind=sets`. Trang chỉ hiện 20 bộ đầu, phải bấm nút **"Tải thêm"** đến khi nút biến mất.
2. Chạy đoạn JS sau (trên trang danh sách) để lấy tên, tiến độ, số từ, chủ sở hữu của từng thẻ:

```js
const sleep = ms => new Promise(r => setTimeout(r, ms)); await sleep(1500);
for (let k = 0; k < 15; k++) { const b = [...document.querySelectorAll('button')].find(x => x.innerText.trim() === 'Tải thêm'); if (!b) break; b.click(); await sleep(1200); }
const cards = [], seen = new Set(), one = el => (el.innerText.match(/Học lần cuối/g) || []).length === 1;
document.querySelectorAll('h1,h2,h3,h4').forEach(h => {
  let c = h; for (let k = 0; k < 6 && c; k++) { if (one(c)) break; c = c.parentElement; }
  if (!c || !one(c) || seen.has(c)) return; seen.add(c);
  const t = c.innerText.split('\n').map(s => s.trim()).filter(Boolean);
  cards.push(`${h.innerText.trim()}|${t.find(x => /^\d+\/\d+$/.test(x)) || ''}|${t.find(x => /^\d+ từ$/.test(x)) || ''}|${t[t.length - 1]}`);
});
JSON.stringify({ n: cards.length, cards })
```

   Mỗi dòng có dạng `Tên bộ|đã thạo/tổng|N từ|chủ sở hữu`. (Trang có lớp trang chủ nằm dưới nên đừng dùng cách chọn `h2` thô.)
3. So với `vocabulary/`: tên bộ khớp dòng `# <tên>` ở đầu mỗi file, số từ khớp dòng `Số từ`.
   - **Bộ mới:** tên không có file nào → thêm file mới.
   - **Bộ đổi số từ:** cùng tên nhưng số từ khác → cập nhật file đó (thêm/sửa dòng).
   - **Chỉ khác tiến độ** (m/n đổi, số từ giữ nguyên): không sửa file, vì cột TT là ảnh chụp. Chỉ cập nhật nếu người học yêu cầu "cập nhật trạng thái".
4. Báo cho người học một bảng ngắn (bộ mới / bộ đổi / không đổi) rồi làm tiếp.

## Bước 3 · Lấy set id và đọc từng bộ

1. **Set id:** trên trang danh sách (đã bấm "Tải thêm" nếu cần), bấm vào tiêu đề của bộ, rồi đọc `location.pathname` (dạng `/study-set/792886`). Trong JS:
   `[...document.querySelectorAll('h1,h2,h3,h4')].find(x => x.innerText.trim() === 'TÊN BỘ' && /Học lần cuối/.test(x.parentElement.parentElement.innerText)).click(); await sleep(1500); location.pathname`
   Nếu người học đưa link thì lấy id từ link. Thẻ không phải thẻ `<a>`, không có href.
2. **Đọc bộ:** vào `https://openquiz.ai/study-set/<id>`, chờ ~1,5 giây, rồi chạy đoạn JS sau. Nó xuất sẵn các dòng bảng markdown và tự kiểm tra số lượng:

```js
await new Promise(r => setTimeout(r, 1200));
const L = document.body.innerText.split('\n').map(s => s.trim()).filter(Boolean);
const total = +((L.map(s => s.match(/^Thẻ \d+ \/ (\d+)$/)).find(Boolean) || [])[1]);
const title = L[L.indexOf('Lặp lại ngắt quãng') + 1] || L[2];
const lab = { 'Chưa học': '🔄', 'Đang học': '🔄', 'Đã thành thạo': '✅' }, esc = s => (s || '').replace(/\|/g, '\\|');
let i = L.findIndex(s => s === 'Xem hướng dẫn cách học'), st = '?', rows = [], loose = [];
for (i++; i < L.length; i++) { const s = L[i];
  if (lab[s] && L[i + 1] === 'Ẩn bớt') { st = lab[s]; i++; continue }
  if (L[i + 1] && L[i + 1].includes(' - ') && !s.includes(' - ') && i + 3 < L.length) { const m = L[i + 1].split(' - ');
    rows.push([s, m[0], m[1] || '', L[i + 2], m.slice(2).join(' - '), L[i + 3], st]); i += 3; continue }
  loose.push(s) }
const md = rows.map((r, k) => `| ${k + 1} | ${r.slice(0, 6).map(esc).join(' | ')} | ${r[6]} |`);
JSON.stringify({ title, total, parsed: rows.length, ok: total === rows.length, loose: loose.filter(x => !['Chỉnh sửa', 'Thứ tự gốc', 'Được đánh dấu sao trước', 'Chưa học trước', 'Đang học trước', 'Đã thành thạo trước'].includes(x)), md })
```

   Cách trang hiển thị mỗi thẻ (innerText): dòng 1 từ, dòng 2 `loại từ - /IPA/ - đồng nghĩa`, dòng 3 nghĩa, dòng 4 câu ví dụ. Nhãn nhóm `Chưa học` / `Đang học` / `Đã thành thạo` (kèm dòng `Ẩn bớt`) chia thẻ theo trạng thái.
3. **Bắt buộc kiểm tra:** `ok` phải là `true` (số thẻ đọc được = số thẻ `Thẻ 1 / N`), và `loose` rỗng. Nếu không, các dòng trong `loose` là thẻ không theo mẫu 4 dòng (thường thiếu IPA hoặc thiếu loại từ): đọc thủ công từ `innerText`, ghi `(không có)` vào ô thiếu, rồi kiểm tra lại số lượng.
4. **Trạng thái `?`:** bộ đã thạo hết (n/n) thì OpenQuiz không hiện nhãn nhóm, nên `st` còn là `?`. Dựa vào tiến độ m/n ở trang danh sách: nếu m = n thì mọi dòng là ✅; nếu m < n mà không có nhãn thì hỏi người học, đừng đoán. Bộ hoàn toàn mới học thì thường hiện nhãn `Chưa học`, dòng nào dưới nhãn đó là 🔄.
5. Trang đôi khi tự chuyển về trang chủ giữa chừng: chỉ cần mở lại và chạy lại đoạn JS.

## Bước 4 · Ghi file markdown

**Tên file** (trong `vocabulary/`): chữ thường, không dấu, nối bằng dấu gạch ngang. Bộ của Openquiz Team có tiền tố `toeic-` + tên chủ đề tiếng Việt bỏ dấu, bỏ `&` (vd. "Luật lệ & quy định" → `toeic-luat-le-quy-dinh.md`). Bộ tự tạo thì rút gọn tên tiếng Anh (vd. "Kitchen Vocabulary Words" → `kitchen.md`). Không đổi tên file đã có.

**Khuôn file** (giữ đúng, vì `study/build.mjs` đọc theo khuôn này):

```markdown
# <Tên bộ đúng như trên OpenQuiz>

- **Nguồn:** OpenQuiz · set id `<id>` · https://openquiz.ai/study-set/<id>
- **Nhóm:** Bộ tự tạo (Tuấn Nguyễn)
- **Số từ:** <N> · Ngôn ngữ: English → Tiếng Việt
- **Tiến độ khi ghi chép (<YYYY-MM-DD hôm nay>):** <m>/<N> thành thạo; còn `<từ>` chưa thành thạo

Chú thích trạng thái: ✅ đã thành thạo · 🔄 đang học / chưa thành thạo

| # | Từ | Loại | Phiên âm | Nghĩa (VI) | Đồng nghĩa | Ví dụ | TT |
|---|----|------|----------|------------|------------|-------|----|
<các dòng md từ Bước 3>
```

- Bộ của Openquiz Team: dòng nhóm phải là `- **Nhóm:** TOEIC (Openquiz Team)` (có thể thêm ` · chủ đề gốc: <slug>` nếu biết). `build.mjs` dựa vào đúng chữ `TOEIC (Openquiz` để xếp vào nhóm TOEIC.
- Giữ nguyên bảng 8 cột. Ô trống hoặc "(chưa có ví dụ)" = OpenQuiz không có dữ liệu. Ô thiếu phiên âm/loại từ ghi `(không có)`.
- Không tự bịa nghĩa hay ví dụ. Nếu thiếu ví dụ thì để `(chưa có ví dụ)`.
- **Cập nhật bộ đã có:** đọc file cũ, giữ dòng khớp từ, thêm dòng mới, chỉnh số thứ tự cột `#`, `Số từ`, dòng `Tiến độ` và ngày. Với từ đã có, giữ nguyên dòng cũ trừ khi OpenQuiz sửa nghĩa/ví dụ (khi đó cập nhật và ghi vào báo cáo). Không xóa từ mà không báo người học.

## Bước 5 · Cập nhật mục lục và số liệu

1. Chạy `node study/build.mjs`. Nó in tổng số bộ/từ và số liệu từng nhóm (`Bộ tự tạo`, `TOEIC`) và cảnh báo nếu `Số từ` không khớp số dòng hoặc thiếu `set id`. Nếu có cảnh báo (exit code 1) thì sửa file rồi chạy lại; **không push khi còn cảnh báo**.
2. Cập nhật bằng các số vừa in ra:
   - `vocabulary/INDEX.md`: thêm một dòng vào bảng đúng nhóm (cột: File, Tên bộ, Set id, Số từ + chủ đề; bảng TOEIC có cột Ghi chú dạng `m/n ✅`), sửa số bộ/từ ở tiêu đề hai nhóm và dòng "Tổng cộng", đổi "Ngày ghi chép" thành hôm nay, thêm từ chưa thành thạo vào mục "Từ OpenQuiz đánh dấu chưa thành thạo", và từ trùng với bộ khác vào mục "Từ xuất hiện ở nhiều bộ" nếu có.
   - `CLAUDE.md`: số "N bộ, M từ/cụm" ở dòng `INDEX.md`, số bộ TOEIC, và danh sách bộ tự tạo trong phần cấu trúc thư mục (`... bộ tự tạo: ...`).
   - `README.md`: số bộ và số từ ở dòng đầu.
   - Dùng `Grep` tìm "33 bộ|540" để không sót chỗ nào còn số cũ.
3. Không sửa `progress/progress-log.md` (đó là nhật ký ôn tập, chỉ ghi khi người học đồng ý sau buổi kiểm tra).
4. Nếu bộ mới có từ 🔄, nhắc người học rằng từ đó sẽ được ưu tiên khi `/english-teacher` kiểm tra.

## Bước 6 · Commit, push, deploy

1. `git add vocabulary study/index.html CLAUDE.md README.md` (chỉ các file đã đổi), rồi commit với câu mô tả ngắn, ví dụ `Add vocabulary set: <tên bộ> (<N> words)` hoặc `Update vocabulary: <tên bộ> (+<k> words)`. Kết thúc message bằng dòng `Co-Authored-By` theo cấu hình của phiên nếu có.
2. `git push origin main` (không force). Nếu bị từ chối do remote có commit mới: `git pull --rebase origin main`, chạy lại `node study/build.mjs`, commit lại nếu `index.html` đổi, rồi push.
3. Workflow `.github/workflows/pages.yml` chạy khi push đụng `vocabulary/**` hoặc `study/**`. Theo dõi bằng API công khai (repo public, không cần đăng nhập):

```bash
curl -s "https://api.github.com/repos/TobiNguyen21/learn-english/actions/runs?per_page=1" | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const r=JSON.parse(s).workflow_runs[0];console.log(r.run_number,r.status,r.conclusion,r.head_sha.slice(0,7))})"
```

   Hỏi lại mỗi ~15 giây, tối đa vài phút, đến khi `status` là `completed`. Chạy xong thường mất khoảng một phút.
4. Khi `conclusion` là `success`: kiểm tra `curl -s -o /dev/null -w "%{http_code}" https://tobinguyen21.github.io/learn-english/` ra `200`. Nếu muốn chắc chắn dữ liệu mới đã lên, mở trang và tìm tên bộ mới trong danh sách bên trái (trình duyệt có thể giữ bản cũ trong cache, thử tải lại mạnh).
5. Nếu run thất bại ở bước `deploy-pages` với thông báo "Deployment failed, try again later": lỗi tạm thời của GitHub, chạy lại một lần bằng cách mở https://github.com/TobiNguyen21/learn-english/actions/workflows/pages.yml rồi bấm **Run workflow** (nhánh `main`), hoặc dùng "Re-run failed jobs" trên trang của run (cần trình duyệt đã đăng nhập GitHub). Nếu vẫn thất bại ở các bước khác thì đọc trang của run để biết lý do và báo người học, không retry mù.

## Báo cáo cuối

Nói ngắn gọn bằng tiếng Việt: bộ nào thêm mới/cập nhật (tên, số từ, bao nhiêu từ 🔄), tổng kho hiện tại (N bộ, M từ), commit đã push, trạng thái deploy, và link trang. Nếu có chỗ phải xử lý thủ công (thẻ thiếu IPA...), nêu rõ.

## Khi nào dừng lại và hỏi người học

- Trình duyệt cần đăng nhập OpenQuiz hoặc GitHub (người học tự đăng nhập).
- Có nhiều trình duyệt kết nối và chưa rõ dùng cái nào.
- Số thẻ đọc được không khớp sau khi đã thử lại, hoặc trạng thái ✅/🔄 không xác định được.
- Bộ OpenQuiz đổi tên hoặc xóa từ so với file hiện có (có nguy cơ mất dữ liệu).
- `build.mjs` còn cảnh báo, hoặc `git push` bị từ chối vì lý do khác ngoài commit mới ở remote.

Quy tắc cứng: không nhập thông tin đăng nhập; không force push; không sửa `study/index.html` bằng tay (chỉ sinh bằng `build.mjs`); không bịa dữ liệu rồi ghi như thể là của OpenQuiz.
