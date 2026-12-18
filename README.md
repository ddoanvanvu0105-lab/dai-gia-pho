# Đại Gia Phố — Game mua đất multiplayer tiếng Việt

Game bàn cờ nguyên bản dành cho 2–6 người, triển khai trên web và thiết kế để chạy trong Discord Activity. 24 địa điểm, 12 vòng, mỗi người 1.000 xu. Mua đất, nâng cấp tối đa 3 cấp, thu tiền thuê, sự kiện, phá sản và xếp hạng tài sản. Phòng có mã 6 ký tự. Không có tiền thật, không dùng AI, không dùng token bot.

## 1. Chơi trên máy để thử

Cài Node.js 20 trở lên từ https://nodejs.org/.
Mở CMD tại thư mục có package.json (giải nén ZIP trước):

```bat
npm install
npm run build
npm start
```

Mở http://localhost:3000 bằng Chrome, tạo phòng. Mở cửa sổ ẩn danh hoặc máy khác cùng mạng (địa chỉ IP máy chủ và cổng 3000), nhập mã để thử nhiều người.
Chạy `npm test` để kiểm tra luật chơi. Để thử phần web không có SDK, chỉ cần `node server.mjs`.

## 2. Đưa lên Render miễn phí

1. Tạo repo GitHub mới tại https://github.com/new, ví dụ dai-gia-pho.
2. Giải nén ZIP, tải toàn bộ **nội dung bên trong** lên repo (package.json, game.mjs, server.mjs, build.mjs, discord-entry.js, test.mjs, thư mục public, render.yaml, README.md). Không upload cả ZIP. Commit.
3. Mở https://dashboard.render.com/ → New → Web Service → kết nối repo.
4. Runtime: Node. Build Command: `npm install && npm run build`. Start Command: `npm start`. Instance Type: **Free**. Không chọn gói tính phí.
5. Environment Variable: tên `DISCORD_CLIENT_ID`, giá trị `1583504206260863159` (ID app Cờ Tỷ Phú của Vũ). Nếu dùng app khác thì điền ID mới.
6. Deploy. Chờ Render báo Live. Sao chép URL HTTPS của game mới, **không dùng URL co-ty-phu-ae0m cũ**.
7. Mở URL vừa cấp trên Chrome. Tạo phòng, thử tham gia bằng cửa sổ ẩn danh.

Có thể dùng Blueprint (render.yaml) thay cho Web Service thủ công nếu Render hiển thị tùy chọn. Render gói Free có giới hạn và có thể ngủ khi không hoạt động, hãy kiểm tra trước khi nâng cấp hoặc phát sinh chi phí.

## 3. Đưa game vào Discord

1. Mở https://discord.com/developers/applications/1583504206260863159/embedded/url-mappings.
2. Prefix: `/`. Target: hostname Render mới (ví dụ ten-game.onrender.com), không có https:// hay đường dẫn. Lưu.
3. Activities/Cài đặt: Bật Hoạt Động = ON; Web = ON; số người tham gia tối đa = 6.
4. Ở Discord, bên Cài đặt người dùng > Nâng cao, bật Chế độ nhà phát triển. Vào phòng voice, mở Hoạt động và tìm tên app Cờ Tỷ Phú. Nếu chưa thấy, kiểm tra App Tester và cài đặt ứng dụng. Có thể thêm bạn bè làm tester để thử app chưa phát hành.
5. Game hiển thị màn hình nhập tên. Một người tạo phòng, gửi mã 6 ký tự cho mọi người. Người khác mở Activity rồi nhập cùng mã. Chủ phòng bấm Bắt đầu.
6. Nếu lỗi trắng: thử URL Render trực tiếp trước, rồi dùng Discord trên Chrome và Ctrl+Shift+J lấy lỗi Console. Không gửi token hoặc mật khẩu.

## Ghi chú kỹ thuật và giới hạn

- Máy chủ Node HTTP, API cùng origin với giao diện, polling 1,8 giây. Tất cả hành động được kiểm tra ở máy chủ; không gửi token người khác về máy khách.
- Bản build dùng Discord Embedded App SDK 2.5.0 để bắt tay khi có frame_id; game sử dụng tên và mã phòng riêng, không yêu cầu OAuth hoặc bot token. Không tự đăng nhập Discord hoặc tự gom người theo voice.
- Không đặt X-Frame-Options cấm nhúng; không gọi CDN hay server bên ngoài từ giao diện, các URL đều tương đối cùng origin.
- Game lưu trong RAM. Restart/redeploy/sleep máy chủ có thể làm mất ván; phòng không hành động 3 giờ bị hết hạn. Dùng cho nhóm bạn, không phải hệ thống sản xuất. Người chơi cần giữ tab: nếu một người rời giữa lượt thì cần quay lại phiên trước; hiện không có tự động bỏ lượt.
- Mã nguồn game đã qua kiểm tra luật chơi và thử API hai người. Chưa kiểm thử giao diện bằng browser trong môi trường tạo mã (Chromium không khả dụng), chưa chạy npm build/Discord Activity thực tế do hạn chế môi trường; bước deploy cần kiểm tra tiếp.
- Không ảnh hưởng chức năng bot "tao là vũ".
