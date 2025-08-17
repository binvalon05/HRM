# HRM Mobile App

Ứng dụng quản lý nhân sự di động được phát triển bằng React Native và Expo.

## Tính năng chính

### 🔐 Xác thực
- Đăng nhập với email/password
- Quản lý phiên đăng nhập
- Phân quyền theo role (Admin, HR, Manager, Accountant, Employee)

### 👥 Quản lý nhân viên
- Xem danh sách nhân viên
- Tìm kiếm nhân viên
- Xem chi tiết thông tin nhân viên
- Thêm/sửa/xóa nhân viên (theo quyền)

### ⏰ Chấm công
- Check-in/Check-out hàng ngày
- Xem lịch sử chấm công
- Thống kê giờ làm việc

### 📊 Dashboard
- Giao diện tùy chỉnh theo role
- Thống kê nhanh
- Truy cập nhanh các chức năng

### 🏢 Các chức năng khác
- Quản lý phòng ban
- Quản lý bảng lương
- Quản lý bảo hiểm
- Quản lý hợp đồng
- Thống kê và báo cáo

## Cài đặt và chạy ứng dụng

### Yêu cầu hệ thống
- Node.js >= 16
- Expo CLI
- Expo Go app trên điện thoại

### Cài đặt
```bash
# Clone repository
git clone [repository-url]
cd HRM-Mobile

# Cài đặt dependencies
npm install

# Chạy ứng dụng
npm start
```

### Cấu hình Backend
1. Mở file `src/constants/api.js`
2. Thay đổi `API_BASE_URL` theo địa chỉ server của bạn:
   - Emulator Android: `http://10.0.2.2:8080`
   - Thiết bị thật: `http://[your-computer-ip]:8080`
   - Localhost: `http://192.168.1.100:8080`

### Chạy trên thiết bị
1. Cài đặt Expo Go từ App Store/Google Play
2. Quét QR code hiển thị trong terminal
3. Hoặc chạy lệnh:
   ```bash
   npm run android  # Cho Android
   npm run ios      # Cho iOS
   npm run web      # Cho web browser
   ```

## Cấu trúc thư mục

```
src/
├── components/          # Các component tái sử dụng
├── constants/          # Hằng số (API endpoints, roles, etc.)
├── navigation/         # Cấu hình navigation
├── screens/           # Các màn hình chính
├── services/          # API services
└── utils/            # Utilities (auth, context, etc.)
```

## 👥 5 Role Test Accounts

Hệ thống có 5 role với dashboard và chức năng khác nhau:

### 🔥 **ADMIN** - Quản trị viên
- **Login**: `admin` / `admin123`
- **Màu**: Đỏ - Toàn quyền quản lý hệ thống

### 👥 **HR** - Nhân sự  
- **Login**: `hr` / `hr123`
- **Màu**: Xanh lá - Quản lý nhân sự & tuyển dụng

### 👔 **MANAGER** - Quản lý
- **Login**: `manager` / `manager123` 
- **Màu**: Xanh dương - Quản lý nhóm & điều hành

### 💰 **ACCOUNTANT** - Kế toán
- **Login**: `accountant` / `accountant123`
- **Màu**: Vàng - Quản lý tài chính & bảng lương

### 🌟 **EMPLOYEE** - Nhân viên
- **Login**: `employee` / `employee123`
- **Màu**: Tím - Tiện ích cá nhân & chấm công

> **Mỗi role có dashboard riêng biệt với màu sắc, menu và quyền hạn khác nhau!**

## Công nghệ sử dụng

- **React Native**: Framework chính
- **Expo**: Platform phát triển
- **React Navigation**: Điều hướng
- **AsyncStorage**: Lưu trữ local
- **Axios**: HTTP client
- **React Native Paper**: UI components

## Backend Integration

Ứng dụng kết nối với Spring Boot backend qua REST API:
- Authentication endpoints
- Employee management
- Attendance tracking
- Department, payroll, insurance management

## Phát triển tiếp

### Tính năng cần hoàn thiện:
- [ ] Màn hình chi tiết nhân viên
- [ ] Form thêm/sửa nhân viên
- [ ] Quản lý phòng ban
- [ ] Quản lý bảng lương
- [ ] Quản lý bảo hiểm
- [ ] Notifications
- [ ] Offline support
- [ ] Biometric authentication

### Cải thiện UI/UX:
- [ ] Animations
- [ ] Dark mode
- [ ] Custom components
- [ ] Better error handling
- [ ] Loading states

## License

© 2024 HRM System. All rights reserved.
