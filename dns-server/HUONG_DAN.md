# Tự tạo & dùng máy chủ DNS (Dễ nhất)

> Lưu ý: Web Sublime chạy trên nền tảng đám mây không thể mở cổng **UDP 53** trực tiếp ra Internet, nên bộ máy chủ DNS thật được đặt sẵn trong thư mục `dns-server/` này để bạn tải về chạy trên máy tính hoặc VPS.

---

## Cách nhanh nhất trên **Redmi (Android)** — Không cần cài máy chủ
Nếu bạn chỉ muốn **chặn quảng cáo & duyệt web nhanh hơn ngay trên Redmi**:
1. Mở **Cài đặt** → **Kết nối & chia sẻ** → **DNS riêng tư (Private DNS)**.
2. Chọn **Tên máy chủ của nhà cung cấp DNS riêng tư**.
3. Nhập: `dns.adguard-dns.com` → bấm **Lưu**.

---

## Cách 1: Chạy máy chủ DNS mini bằng **Node.js** (không cần cài thêm gói)
1. Sửa tệp `dns-server/config.json` để thêm tên miền nội bộ (`records`) hoặc tên miền muốn chặn (`blocklist`).
2. Mở terminal tại thư mục dự án và chạy:
   ```bash
   node dns-server/server.mjs
   ```
   *(Mặc định chạy cổng `5353` để không cần quyền admin. Muốn chạy cổng `53` chuẩn, chạy kèm `DNS_PORT=53` với quyền Admin/root.)*
3. Kiểm tra thử:
   ```bash
   nslookup -port=5353 sublime.local 127.0.0.1
   ```

---

## Cách 2: Chạy **AdGuard Home** bằng Docker (có giao diện web)
```bash
cd dns-server
docker compose up -d
```
Sau đó mở `http://<IP-máy-chủ>:3000` để thiết lập tài khoản quản trị và bộ lọc chặn quảng cáo.

*(Cảnh báo bảo mật: Nếu chạy trên VPS công khai, chỉ mở cổng `53` cho IP tin cậy hoặc dùng DNS-over-HTTPS/TLS để tránh bị lợi dụng tấn công DDoS khuếch đại DNS.)*
