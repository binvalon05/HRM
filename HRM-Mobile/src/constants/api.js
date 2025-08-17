// API Constants
export const API_BASE_URL = 'http://172.17.155.72:8080'; // Địa chỉ IP máy local của bạn
// Nếu chạy trên emulator Android: http://10.0.2.2:8080
// Nếu chạy trên thiết bị thật: http://[your-computer-ip]:8080

export const API_ENDPOINTS = {
  // Auth endpoints
  LOGIN: '/api/auth/login',
  REGISTER: '/api/auth/register',
  VERIFY_OTP: '/api/auth/verify-otp',
  
  // Employee endpoints
  EMPLOYEES: '/employees/api',
  EMPLOYEE_LIST: '/employees/api/list',
  EMPLOYEE_DETAIL: '/employees/api/detail',
  EMPLOYEE_ADD: '/employees/api/add',
  EMPLOYEE_UPDATE: '/employees/api/update',
  EMPLOYEE_DELETE: '/employees/api/delete',
  EMPLOYEE_SEARCH: '/employees/api/search',
  
  // Account endpoints
  ACCOUNTS: '/api/account',
  ACCOUNT_ALL: '/api/account/all',
  ACCOUNT_UPDATE: '/api/account/update',
  ACCOUNT_DELETE: '/api/account/delete',
  
  // Department endpoints
  DEPARTMENTS: '/api/departments',
  
  // Attendance endpoints
  ATTENDANCE: '/api/attendance',
  
  // Payroll endpoints
  PAYROLL: '/api/payroll',
  
  // Insurance endpoints
  INSURANCE: '/api/insurance',
  
  // Contract endpoints
  CONTRACT: '/api/contract',
  
  // Statistics endpoints
  STATISTICS: '/api/statistics'
};

export const ROLES = {
  ADMIN: 'ADMIN',
  EMPLOYEE: 'EMPLOYEE',
  MANAGER: 'MANAGER',
  ACCOUNTANT: 'ACCOUNTANT',
  HR: 'HR'
};
