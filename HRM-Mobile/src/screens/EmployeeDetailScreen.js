import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Linking
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useAuth } from '../utils/AuthContext';
import { ROLES } from '../constants/api';
import ApiService from '../services/apiService';

const EmployeeDetailScreen = ({ navigation, route }) => {
  const { employeeId, employee: initialEmployee } = route.params || {};
  const { user } = useAuth();
  const [employee, setEmployee] = useState(initialEmployee || null);
  const [isLoading, setIsLoading] = useState(!initialEmployee);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    if (employeeId && !initialEmployee) {
      loadEmployeeDetail();
    }
  }, [employeeId]);

  const loadEmployeeDetail = async () => {
    try {
      setIsLoading(true);
      const response = await ApiService.getEmployeeById(employeeId);
      
      if (response.data) {
        setEmployee(response.data);
      } else if (response.employeeId) {
        setEmployee(response);
      }
    } catch (error) {
      console.error('Error loading employee detail:', error);
      Alert.alert('Lỗi', 'Không thể tải thông tin nhân viên');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    loadEmployeeDetail();
  };

  const handleEdit = () => {
    navigation.navigate('EditEmployee', { 
      employeeId: employee.employeeId,
      employee: employee 
    });
  };

  const handleDelete = () => {
    Alert.alert(
      'Xác nhận xóa',
      `Bạn có chắc chắn muốn xóa nhân viên "${employee.fullName}"?`,
      [
        { text: 'Hủy', style: 'cancel' },
        { 
          text: 'Xóa', 
          style: 'destructive',
          onPress: confirmDelete 
        }
      ]
    );
  };

  const confirmDelete = async () => {
    try {
      setIsLoading(true);
      await ApiService.deleteEmployee(employee.employeeId);
      Alert.alert('Thành công', 'Đã xóa nhân viên', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      console.error('Error deleting employee:', error);
      Alert.alert('Lỗi', 'Không thể xóa nhân viên');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCall = (phoneNumber) => {
    if (phoneNumber) {
      Linking.openURL(`tel:${phoneNumber}`);
    }
  };

  const handleEmail = (email) => {
    if (email) {
      Linking.openURL(`mailto:${email}`);
    }
  };

  const canEdit = () => {
    return user?.role === ROLES.ADMIN || 
           user?.role === ROLES.HR || 
           user?.role === ROLES.MANAGER;
  };

  const canDelete = () => {
    return user?.role === ROLES.ADMIN || user?.role === ROLES.HR;
  };

  if (isLoading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text style={styles.loadingText}>Đang tải...</Text>
      </View>
    );
  }

  if (!employee) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Text style={styles.errorText}>Không tìm thấy thông tin nhân viên</Text>
        <TouchableOpacity 
          style={styles.retryButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.retryButtonText}>Quay lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>‹ Quay lại</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chi tiết nhân viên</Text>
        <TouchableOpacity 
          style={styles.refreshButton}
          onPress={handleRefresh}
          disabled={isRefreshing}
        >
          <Text style={styles.refreshButtonText}>⟳</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile Section */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {employee.fullName?.charAt(0)?.toUpperCase() || '?'}
            </Text>
          </View>
          <Text style={styles.employeeName}>{employee.fullName || 'Chưa có tên'}</Text>
          <Text style={styles.employeeId}>ID: {employee.employeeId}</Text>
          {employee.departmentName && (
            <View style={styles.departmentTag}>
              <Text style={styles.departmentText}>{employee.departmentName}</Text>
            </View>
          )}
        </View>

        {/* Contact Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Thông tin liên hệ</Text>
          
          {employee.email && (
            <TouchableOpacity 
              style={styles.contactItem}
              onPress={() => handleEmail(employee.email)}
            >
              <Text style={styles.contactIcon}>📧</Text>
              <View style={styles.contactInfo}>
                <Text style={styles.contactLabel}>Email</Text>
                <Text style={styles.contactValue}>{employee.email}</Text>
              </View>
              <Text style={styles.contactArrow}>›</Text>
            </TouchableOpacity>
          )}

          {employee.phone && (
            <TouchableOpacity 
              style={styles.contactItem}
              onPress={() => handleCall(employee.phone)}
            >
              <Text style={styles.contactIcon}>📱</Text>
              <View style={styles.contactInfo}>
                <Text style={styles.contactLabel}>Số điện thoại</Text>
                <Text style={styles.contactValue}>{employee.phone}</Text>
              </View>
              <Text style={styles.contactArrow}>›</Text>
            </TouchableOpacity>
          )}

          {employee.address && (
            <View style={styles.contactItem}>
              <Text style={styles.contactIcon}>📍</Text>
              <View style={styles.contactInfo}>
                <Text style={styles.contactLabel}>Địa chỉ</Text>
                <Text style={styles.contactValue}>{employee.address}</Text>
              </View>
            </View>
          )}
        </View>

        {/* Employee Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Thông tin nhân viên</Text>
          
          <View style={styles.infoGrid}>
            {employee.position && (
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Chức vụ</Text>
                <Text style={styles.infoValue}>{employee.position}</Text>
              </View>
            )}

            {employee.hireDate && (
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Ngày vào làm</Text>
                <Text style={styles.infoValue}>
                  {new Date(employee.hireDate).toLocaleDateString('vi-VN')}
                </Text>
              </View>
            )}

            {employee.salary && (
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Lương cơ bản</Text>
                <Text style={styles.infoValue}>
                  {employee.salary.toLocaleString('vi-VN')} VNĐ
                </Text>
              </View>
            )}

            {employee.status && (
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Trạng thái</Text>
                <View style={[
                  styles.statusBadge, 
                  employee.status === 'ACTIVE' ? styles.activeStatus : styles.inactiveStatus
                ]}>
                  <Text style={[
                    styles.statusText,
                    employee.status === 'ACTIVE' ? styles.activeStatusText : styles.inactiveStatusText
                  ]}>
                    {employee.status === 'ACTIVE' ? 'Đang làm việc' : 'Không hoạt động'}
                  </Text>
                </View>
              </View>
            )}
          </View>
        </View>

        {/* Personal Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Thông tin cá nhân</Text>
          
          <View style={styles.infoGrid}>
            {employee.birthDate && (
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Ngày sinh</Text>
                <Text style={styles.infoValue}>
                  {new Date(employee.birthDate).toLocaleDateString('vi-VN')}
                </Text>
              </View>
            )}

            {employee.gender && (
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Giới tính</Text>
                <Text style={styles.infoValue}>
                  {employee.gender === 'MALE' ? 'Nam' : 'Nữ'}
                </Text>
              </View>
            )}

            {employee.identityCard && (
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>CCCD/CMND</Text>
                <Text style={styles.infoValue}>{employee.identityCard}</Text>
              </View>
            )}

            {employee.maritalStatus && (
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Tình trạng hôn nhân</Text>
                <Text style={styles.infoValue}>
                  {employee.maritalStatus === 'SINGLE' ? 'Độc thân' : 'Đã kết hôn'}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Action Buttons */}
        {(canEdit() || canDelete()) && (
          <View style={styles.actionSection}>
            {canEdit() && (
              <TouchableOpacity 
                style={styles.editButton}
                onPress={handleEdit}
              >
                <Text style={styles.editButtonText}>✏️ Chỉnh sửa</Text>
              </TouchableOpacity>
            )}

            {canDelete() && (
              <TouchableOpacity 
                style={styles.deleteButton}
                onPress={handleDelete}
              >
                <Text style={styles.deleteButtonText}>🗑️ Xóa nhân viên</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#ffffff',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    fontSize: 18,
    color: '#3b82f6',
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a202c',
    flex: 1,
    textAlign: 'center',
  },
  refreshButton: {
    padding: 8,
  },
  refreshButtonText: {
    fontSize: 18,
    color: '#3b82f6',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  profileCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  employeeName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: 4,
    textAlign: 'center',
  },
  employeeId: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 12,
  },
  departmentTag: {
    backgroundColor: '#e0f2fe',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  departmentText: {
    fontSize: 12,
    color: '#0277bd',
    fontWeight: '500',
  },
  section: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: 16,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  contactIcon: {
    fontSize: 20,
    width: 32,
    textAlign: 'center',
  },
  contactInfo: {
    flex: 1,
    marginLeft: 12,
  },
  contactLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 2,
  },
  contactValue: {
    fontSize: 16,
    color: '#1a202c',
    fontWeight: '500',
  },
  contactArrow: {
    fontSize: 18,
    color: '#9ca3af',
    marginLeft: 8,
  },
  infoGrid: {
    gap: 16,
  },
  infoItem: {
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 16,
    color: '#1a202c',
    fontWeight: '500',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginTop: 2,
  },
  activeStatus: {
    backgroundColor: '#d1fae5',
  },
  inactiveStatus: {
    backgroundColor: '#fee2e2',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  activeStatusText: {
    color: '#065f46',
  },
  inactiveStatusText: {
    color: '#991b1b',
  },
  actionSection: {
    marginTop: 20,
    gap: 12,
  },
  editButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  editButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: '#ef4444',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6b7280',
  },
  errorText: {
    fontSize: 16,
    color: '#ef4444',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
  },
  bottomPadding: {
    height: 40,
  },
});

export default EmployeeDetailScreen;
