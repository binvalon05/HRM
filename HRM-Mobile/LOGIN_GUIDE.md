# 🔐 Hướng dẫn đăng nhập

## 🎯 **Cách test login:**

### **Option 1: Hardcode test user (Khuyến nghị)**
✅ **Hoạt động ngay không cần database**
- Email: `admin`
- Password: `admin123`
- Role: `ADMIN`

### **Option 2: Database user** 
⚠️ **Cần import sample_data.sql trước**
- Email: `admin@hrm.com`
- Password: `password`
- Role: `ADMIN`

### **Các user khác từ database:**
```
hr@hrm.com / password (HR)
manager1@hrm.com / password (MANAGER)  
accountant@hrm.com / password (ACCOUNTANT)
emp1@hrm.com / password (EMPLOYEE)
```

## 🔧 **Backend Logic:**

### **UserServiceImpl.validateUser():**
```java
// 1. Kiểm tra hardcode test user trước
if (email.equals("admin") && password.equals("admin123")) {
    return testUser; // ✅ Hoạt động ngay
}

// 2. Sau đó mới tìm trong database
User user = userRepository.findByEmail(email)
    .orElseThrow(() -> new RuntimeException("Tài khoản không tồn tại!"));
```

## 📱 **Trong app:**
Nhấn nút **"Điền thông tin test"** để tự động điền:
- Email: `admin`
- Password: `admin123`

## 🗄️ **Setup Database (Optional):**
```bash
# 1. Tạo database
mysql -u root -p < sample_data.sql

# 2. Restart Spring Boot
./mvnw spring-boot:run

# 3. Test với admin@hrm.com / password
```

---
💡 **Tip**: Dùng `admin/admin123` cho test nhanh, không cần setup database!
