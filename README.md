# Cảng Cam Ranh 3D

Webapp khám phá, tham quan Cảng Cam Ranh bằng mô hình 3D: Văn phòng làm việc, cổng cảng, kho bãi, khu ICD, Kho bãi Dacinco, Dăm Gỗ Đại Thắng, cầu cảng (Bến 3 vạn, Bến 5 vạn). Chạy trực tiếp trên trình duyệt máy tính và điện thoại, không cần cài đặt.

## Cấu trúc thư mục

| Đường dẫn | Nội dung |
|---|---|
| `index.html` | Trang web hoàn chỉnh (đã ghép sẵn từ `src/`). Không sửa tay file này, sửa trong `src/`. |
| `js/` | Thư viện 3D three.js r128 và bộ đọc mô hình `GLTFLoader.js` |
| `*.glb` (19 file) | Mô hình chi tiết: xe CR-V, Ranger, Camry, 3 xe máy, 2 máy JCB (xúc đào, xúc lật), biểu trưng 35 năm - Tết 2027, hoa mai/cúc/đào/cát tường, 4 nhân vật, 2 mẫu công nhân |
| `map3d.jpg` | Ảnh nền bản đồ |
| `og.jpg`, `favicon.ico`, `icon-192.png`, `apple-touch-icon.png` | Ảnh xem trước khi chia sẻ link và biểu tượng trang |
| `.htaccess` | Nén và bộ nhớ đệm cho hosting Apache/LiteSpeed (cPanel) |
| `_headers`, `netlify.toml` | Cấu hình khi dùng Netlify hoặc Cloudflare Pages |
| `.nojekyll` | Để GitHub Pages phục vụ file nguyên trạng |
| `src/` | Mã nguồn từng phần: `world.js` (bố cục, tọa độ), `t3d-main.js` (giao diện, điều khiển, nhãn), `office.js`, `port.js` (cổng, kho, xe tải), `wharf.js` (cầu cảng, tàu, cẩu), `icd.js`, `dacinco.js`, `damgo.js`, `nature.js` (cây, đèn, cây dừa)... |
| `tools/build.py` | Ghép `src/` thành `index.html` |

## Chạy thử trên máy

```bash
python3 -m http.server 8000
```
Mở http://localhost:8000. Không mở trực tiếp bằng `file://` vì trình duyệt có thể chặn tải thư viện.

## Sửa mô hình

1. Sửa file trong `src/`.
2. Ghép lại: `python3 tools/build.py` (cần Python 3, không cần thư viện thêm).
3. Mở thử như trên, rồi commit cả `src/` lẫn `index.html`.

## Đưa lên GitHub (làm trên trình duyệt, không cần cài gì)

1. Đăng nhập https://github.com, bấm **New repository**.
2. Đặt tên, ví dụ `cang-cam-ranh-3d`. Chọn **Private** nếu chưa muốn công khai mã nguồn. Không tick thêm README. Bấm **Create repository**.
3. Ở trang repo mới, bấm **uploading an existing file**.
4. Giải nén file zip, mở thư mục `cang-cam-ranh-3d`, chọn **tất cả** file và thư mục bên trong (gồm `src`, `js`, `tools`, các file `.glb`, `map3d.jpg`, `index.html`, `README.md`...) rồi kéo thả vào trang GitHub.
   - Các file ẩn `.htaccess`, `.gitignore`, `.nojekyll` có thể không hiện trong Windows Explorer/Finder. Bật hiện file ẩn (Windows: View → Hidden items; macOS: Cmd+Shift+.) để kéo cả chúng vào.
5. Ghi chú commit, ví dụ `Phiên bản đầu tiên`, bấm **Commit changes**.

Nếu dùng Git trên máy:
```bash
cd cang-cam-ranh-3d
git init
git add .
git commit -m "Phiên bản đầu tiên"
git branch -M main
git remote add origin https://github.com/<tai-khoan>/cang-cam-ranh-3d.git
git push -u origin main
```

## Đăng web

**Cách 1 – GitHub Pages (miễn phí):** repo → **Settings → Pages** → Source: *Deploy from a branch*, Branch: `main`, thư mục `/ (root)` → **Save**. Sau 1–2 phút web chạy ở `https://<tai-khoan>.github.io/cang-cam-ranh-3d/`. Repo Private chỉ bật được Pages với gói GitHub trả phí; gói miễn phí cần để Public.
Muốn dùng tên miền riêng: trong cùng trang Pages nhập **Custom domain** (ví dụ `3d.cangcamranh.com.vn`), rồi ở nơi quản lý tên miền tạo bản ghi **CNAME** trỏ `3d` → `<tai-khoan>.github.io`. Tick **Enforce HTTPS** khi GitHub báo đã sẵn sàng.

**Cách 2 – Hosting lấy web từ link GitHub (đang dùng):** không cần bước build, `index.html` nằm ngay ở gốc repo.
1. Trên hosting, mở mục Git (cPanel: **Files → Git Version Control → Create**).
2. **Clone URL**: `git@github.com:ledatcr79/3dcamranhport.git` nếu repo Private (cần thêm khóa SSH của hosting vào GitHub: repo → **Settings → Deploy keys → Add deploy key**, không tick *Allow write access*), hoặc `https://github.com/ledatcr79/3dcamranhport.git` nếu repo Public.
3. **Repository Path**: thư mục của web 3D (tên miền phụ), đang trống. Nhánh `main`.
4. Lần sau cập nhật: mục Git → **Manage → Pull or Deploy → Update from Remote**.

`.htaccess` đã chặn người ngoài mở `src/`, `tools/`, `.git`. Không sửa file trực tiếp trên hosting, vì lần cập nhật sau sẽ báo xung đột; hãy sửa trong repo.

**Cách 3 – Tải tay lên hosting (cPanel):** dùng gói `cang-cam-ranh-3d-website.zip`.
1. cPanel → **File Manager** → mở `public_html` (hoặc thư mục của tên miền phụ). Nếu đang có bản cũ, tải về một bản sao lưu.
2. **Upload** file zip, bấm chuột phải → **Extract**. Phải có đủ: `index.html`, thư mục `js/`, 19 file `.glb`, `map3d.jpg`, các ảnh biểu tượng và `.htaccess` (File Manager → Settings → tick *Show Hidden Files* để thấy). Sau đó xóa file zip trên hosting.
3. cPanel → **SSL/TLS Status** → **Run AutoSSL**.
4. Sau khi cài SSL, mở `.htaccess` và bỏ dấu `#` ở 3 dòng chuyển sang https.

## Kiểm tra sau khi lên web
- Mở trang bằng máy tính và điện thoại, vào điểm **Văn phòng làm việc**: phải thấy 3 xe, biểu trưng 35 năm - Tết 2027, hoa và 4 nhân vật. Nếu thiếu, thường là chưa tải đủ file `.glb`.
- Ảnh xem trước khi gửi link qua Zalo/Facebook cần địa chỉ đầy đủ: trong `src/site-head.html` và `index.html`, đổi `content="og.jpg"` thành `content="https://<ten-mien>/og.jpg"`.

## Cập nhật về sau
Sửa `src/` → `python3 tools/build.py` → tải `index.html` mới lên, kèm các file `.glb` hoặc `map3d.jpg` nếu có thay đổi (GitHub: mở file → biểu tượng bút chì hoặc **Add file → Upload files** để ghi đè). Trình duyệt sẽ nhận bản mới ngay vì `index.html` không bị lưu đệm.

© 2026 Công ty Cổ phần Cảng Cam Ranh. All rights reserved.

## Ghi công mô hình 3D

Hai máy JCB (`jcb_xuc.glb`, `jcb_vang.glb`) làm từ mô hình của **iGauravRajput** trên Sketchfab, giấy phép [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), đã giảm nhẹ và tách khớp để cử động: [L&T JCB Loader Machine](https://sketchfab.com/3d-models/lnt-jcb-loader-machine-3d-model-free-71d5a0da0ae341d9a742b76f40590eac), [Yellow JCB Backhoe Loader](https://sketchfab.com/3d-models/yellow-jcb--backhoe--loader-3d-model-free-8fe80a3e1f964befa47f3e34c77c7902). Giấy phép yêu cầu giữ dòng ghi công này.

Hai mẫu công nhân (`cn_pete.glb`, `cn_apl.glb`), giấy phép [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), đã giảm nhẹ, chỉnh màu và gắn khớp xương để cử động: [Pete](https://sketchfab.com/3d-models/pete-14cb64770751479094e2ca07fb5e4793) của **drifter33**, [Worker apl](https://sketchfab.com/3d-models/worker-apl-89149ed089da470eb892e1c9100cc780) của **max_f5_studio** (Sketchfab). Giấy phép yêu cầu giữ dòng ghi công này.
