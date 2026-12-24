# KittenChat / Sublime AI
Ứng dụng AI Character & Creative Community platform (React 19 + Vite 8 + Express + Firebase Firestore).

## Hướng dẫn đồng bộ nhánh Git (Branch Sync)
Khi bạn liên kết repository này với GitHub và muốn cập nhật hoặc đổi tên nhánh mặc định trên máy tính cá nhân của mình, hãy chạy các lệnh sau trong Terminal máy:

```bash
git branch -m main <BRANCH>
git fetch origin
git branch -u origin/<BRANCH> <BRANCH>
git remote set-head origin -a
```

> **Lưu ý**: Thay `<BRANCH>` bằng tên nhánh bạn muốn đặt (ví dụ: `main`, `master`, hoặc `dev`).

## Cài đặt và chạy dự án (Local)

1. Cài đặt các gói phụ thuộc:
   ```bash
   npm install
   ```
2. Chạy môi trường phát triển:
   ```bash
   npm run dev
   ```
3. Đóng gói ứng dụng:
   ```bash
   npm run build
   ```

## Cấu hình OAuth & Tên miền ủy quyền (Enable OAuth manually)

Khi bật đăng nhập Google OAuth 2.0 hoặc cấu hình tên miền ủy quyền Firebase Authentication, cần thêm 2 URL sau:

- **App URL (Development)**: `https://ais-dev-d34odhw4qlkco6tqj5nwy2-613084767814.asia-southeast1.run.app`
- **Published URL (Production)**: `https://sublime-2-306297609341.asia-southeast1.run.app`

### 1. Thêm vào Google Cloud Console (APIs & Services > Credentials > OAuth 2.0 Client IDs):
- **Authorized JavaScript origins**:
  - `https://ais-dev-d34odhw4qlkco6tqj5nwy2-613084767814.asia-southeast1.run.app`
  - `https://sublime-2-306297609341.asia-southeast1.run.app`
- **Authorized redirect URIs**:
  - `https://smart-grammar-nw2h4.firebaseapp.com/__/auth/handler`
  - `https://ais-dev-d34odhw4qlkco6tqj5nwy2-613084767814.asia-southeast1.run.app/__/auth/handler`
  - `https://sublime-2-306297609341.asia-southeast1.run.app/__/auth/handler`

### 2. Thêm vào Firebase Authentication -> Settings -> Authorized Domains:
- `ais-dev-d34odhw4qlkco6tqj5nwy2-613084767814.asia-southeast1.run.app`
- `sublime-2-306297609341.asia-southeast1.run.app`
