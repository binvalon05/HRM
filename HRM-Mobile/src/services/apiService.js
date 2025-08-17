import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../constants/api';

// Tạo instance axios với cấu hình mặc định
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor để thêm token vào header
apiClient.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('userToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor để xử lý response
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    if (error.response?.status === 401) {
      // Token hết hạn, clear storage và redirect về login
      await AsyncStorage.removeItem('userToken');
      await AsyncStorage.removeItem('userData');
    }
    return Promise.reject(error);
  }
);

class ApiService {
  // Authentication methods
  async login(email, password) {
    try {
      const response = await apiClient.post('/api/auth/login', {
        email,
        password
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async register(userData) {
    try {
      const response = await apiClient.post('/api/auth/register', userData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Employee methods
  async getEmployees() {
    try {
      const response = await apiClient.get('/employees/api/list');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getEmployeeById(id) {
    try {
      const response = await apiClient.get(`/employees/api/detail/${id}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async addEmployee(employeeData) {
    try {
      const response = await apiClient.post('/employees/api/add', employeeData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async updateEmployee(id, employeeData) {
    try {
      const response = await apiClient.put(`/employees/api/update/${id}`, employeeData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async deleteEmployee(id) {
    try {
      const response = await apiClient.delete(`/employees/api/delete/${id}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async searchEmployees(name) {
    try {
      const response = await apiClient.get(`/employees/api/search?name=${name}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Account methods
  async getAllUsers() {
    try {
      const response = await apiClient.get('/api/account/all');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Error handler
  handleError(error) {
    if (error.response) {
      // Server responded with error status
      return {
        message: error.response.data.message || 'Có lỗi xảy ra',
        status: error.response.status,
        data: error.response.data
      };
    } else if (error.request) {
      // Request was made but no response received
      return {
        message: 'Không thể kết nối đến server',
        status: 'NETWORK_ERROR'
      };
    } else {
      // Something else happened
      return {
        message: error.message || 'Có lỗi không xác định',
        status: 'UNKNOWN_ERROR'
      };
    }
  }
}

export default new ApiService();
