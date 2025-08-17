# THACO Database Summary - Hệ thống Quản lý Thông tin

## Tổng quan Database

Database chứa **17 bảng** chính phục vụ hệ thống quản lý thông tin tập đoàn THACO:

## Cấu trúc Tables

### 1. **users** - Quản lý người dùng
- Lưu thông tin người dùng, tài khoản đăng nhập
- Phân quyền theo role, thuộc đơn vị tổ chức

### 2. **organization_units** - Cơ cấu tổ chức
- Quản lý cấu trúc tổ chức 3 cấp của THACO
- Mối quan hệ cha-con giữa các đơn vị

### 3. **documents** - Tài liệu
- Quản lý tất cả tài liệu trong hệ thống
- Metadata, phiên bản, trạng thái phê duyệt

### 4. **media_files** - File media chính
- Lưu thông tin file được upload
- Tích hợp với tính năng chia sẻ và preview

### 5. **media_folders** - Thư mục media
- Cấu trúc thư mục dạng cây
- Tổ chức file theo hierarchy

### 6. **media_shares** - Chia sẻ file/folder
- Quản lý quyền truy cập chia sẻ
- Public/private links

### 7. **media_permissions** - Phân quyền chi tiết
- Quyền read/write/delete cho từng user
- Áp dụng cho file/folder cụ thể

### 8. **media_versions** - Lịch sử phiên bản
- Theo dõi các phiên bản file
- Backup và restore

### 9. **approval_workflows** - Quy trình phê duyệt
- Luồng phê duyệt tài liệu
- Trạng thái và comment

### 10. **channels** - Kênh truyền thông
- Facebook, YouTube, Website
- Metrics và monitoring

### 11. **media_content** - Nội dung truyền thông
- Phân tích sentiment
- Categorization và tagging

### 12. **keywords** - Từ khóa cảnh báo
- Monitoring keywords
- Alert threshold

### 13. **activity_logs** - Nhật ký hoạt động
- Tracking user actions
- Audit trail đầy đủ

### 14. **document_categories** - Danh mục tài liệu
- Phân loại tài liệu theo chủ đề
- Hierarchical categories

### 15. **shares** - Legacy sharing system
- Hệ thống chia sẻ cũ (có thể deprecated)

### 16. **media_downloads** - Lịch sử tải xuống
- Tracking download activity
- User behavior analytics

## Dữ liệu mẫu hiện tại

### Users: 1 admin user
- Username: admin
- Email: admin@thaco.group
- Role: admin
- Full access to system

### Media Files: 1 test file
- PNG image file
- Public sharing enabled
- Preview available

### Folders: 1 test folder
- "Test Folder" structure
- Hierarchical organization

## File Exports Available

1. **database_export.sql** - Full database dump với cấu trúc và dữ liệu
2. **database_summary.md** - Tóm tắt này

## Cách sử dụng

1. Để restore database: `psql [DATABASE_URL] < database_export.sql`
2. Để xem cấu trúc: đọc file summary này
3. Để backup: chạy `pg_dump [DATABASE_URL] > backup.sql`

## Ghi chú

- Database sử dụng PostgreSQL 16.9
- Tất cả timestamps dùng UTC
- JSON metadata cho flexibility
- Foreign keys đảm bảo data integrity