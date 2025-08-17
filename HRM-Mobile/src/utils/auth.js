import AsyncStorage from '@react-native-async-storage/async-storage';
import { ROLES } from '../constants/api';

export const AuthUtils = {
  // Lưu token và thông tin user
  async saveUserData(token, userData) {
    try {
      await AsyncStorage.setItem('userToken', token);
      await AsyncStorage.setItem('userData', JSON.stringify(userData));
    } catch (error) {
      console.error('Error saving user data:', error);
    }
  },

  // Lấy token
  async getToken() {
    try {
      return await AsyncStorage.getItem('userToken');
    } catch (error) {
      console.error('Error getting token:', error);
      return null;
    }
  },

  // Lấy thông tin user
  async getUserData() {
    try {
      const userData = await AsyncStorage.getItem('userData');
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Error getting user data:', error);
      return null;
    }
  },

  // Xóa tất cả dữ liệu auth
  async clearAuthData() {
    try {
      await AsyncStorage.removeItem('userToken');
      await AsyncStorage.removeItem('userData');
    } catch (error) {
      console.error('Error clearing auth data:', error);
    }
  },

  // Kiểm tra user đã đăng nhập chưa
  async isLoggedIn() {
    try {
      const token = await this.getToken();
      return !!token;
    } catch (error) {
      return false;
    }
  },

  // Kiểm tra quyền theo role
  checkPermission(userRole, requiredRoles) {
    if (!requiredRoles || requiredRoles.length === 0) return true;
    return requiredRoles.includes(userRole);
  },

  // Lấy tên role hiển thị
  getRoleDisplayName(role) {
    const roleNames = {
      [ROLES.ADMIN]: 'Quản trị viên',
      [ROLES.HR]: 'Nhân sự',
      [ROLES.MANAGER]: 'Quản lý',
      [ROLES.ACCOUNTANT]: 'Kế toán',
      [ROLES.EMPLOYEE]: 'Nhân viên'
    };
    return roleNames[role] || 'Không xác định';
  }
};
