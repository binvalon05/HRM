import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../utils/AuthContext';
import { ROLES } from '../constants/api';

const DepartmentDetailScreen = ({ navigation, route }) => {
  const { user } = useAuth();
  const { departmentId, department } = route.params || {};
  const [departmentData, setDepartmentData] = useState(department || null);
  const [isLoading, setIsLoading] = useState(!department);
  const [employees, setEmployees] = useState([]);

  useEffect(() => {
    if (!department && departmentId) {
      loadDepartmentDetails();
    }
    loadDepartmentEmployees();
  }, [departmentId]);

  const loadDepartmentDetails = async () => {
    try {
      setIsLoading(true);
      // TODO: Replace with actual API call
      // const response = await apiService.getDepartmentById(departmentId);
      // setDepartmentData(response.data);
      
      // Mock data for now
      setTimeout(() => {
        setDepartmentData({
          id: departmentId,
          name: 'Phòng Kinh doanh',
          description: 'Phòng kinh doanh và bán hàng',
          managerName: 'Hoàng Văn E',
          employeeCount: 20,
          budget: 600000000,
          status: 'ACTIVE',
          createdDate: '2024-01-25',
          location: 'Tầng 6'
        });
        setIsLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Error loading department details:', error);
      setIsLoading(false);
      Alert.alert('Lỗi', 'Không thể tải thông tin phòng ban');
    }
  };

  const loadDepartmentEmployees = async () => {
    try {
      // TODO: Replace with actual API call to get employees in this department
      // const response = await apiService.getEmployeesByDepartment(departmentId);
      // setEmployees(response.data);
      
      // Mock data for now
      setEmployees([
        { id: 1, name: 'Nguyễn Văn A', position: 'Trưởng phòng', email: 'a@company.com' },
        { id: 2, name: 'Trần Thị B', position: 'Nhân viên', email: 'b@company.com' },
        { id: 3, name: 'Lê Văn C', position: 'Nhân viên', email: 'c@company.com' },
      ]);
    } catch (error) {
      console.error('Error loading department employees:', error);
    }
  };

  const handleEditDepartment = () => {
    navigation.navigate('EditDepartment', { 
      departmentId: departmentData.id,
      department: departmentData 
    });
  };

  const handleDeleteDepartment = () => {
    Alert.alert(
      'Xác nhận xóa',
      `Bạn có chắc chắn muốn xóa phòng ban "${departmentData.name}"?`,
      [
        { text: 'Hủy', style: 'cancel' },
        { 
          text: 'Xóa', 
          style: 'destructive',
          onPress: () => deleteDepartment()
        }
      ]
    );
  };

  const deleteDepartment = async () => {
    try {
      // Get existing departments from AsyncStorage
      const storedDepartments = await AsyncStorage.getItem('departments');
      let departmentsList = storedDepartments ? JSON.parse(storedDepartments) : [];

      // Remove the department from the list
      departmentsList = departmentsList.filter(dept => dept.id !== departmentData.id);

      // Save updated list back to AsyncStorage
      await AsyncStorage.setItem('departments', JSON.stringify(departmentsList));
      
      Alert.alert('Thành công', 'Đã xóa phòng ban thành công', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      console.error('Error deleting department:', error);
      Alert.alert('Lỗi', 'Không thể xóa phòng ban');
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'ACTIVE':
        return '#10b981';
      case 'INACTIVE':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'ACTIVE':
        return 'Hoạt động';
      case 'INACTIVE':
        return 'Không hoạt động';
      default:
        return 'Không xác định';
    }
  };

  const canEditDepartment = () => {
    return user?.role === ROLES.ADMIN || user?.role === ROLES.HR;
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text style={styles.loadingText}>Đang tải thông tin phòng ban...</Text>
      </View>
    );
  }

  if (!departmentData) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Không tìm thấy thông tin phòng ban</Text>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Quay lại</Text>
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
        <Text style={styles.headerTitle}>Chi tiết phòng ban</Text>
        {canEditDepartment() && (
          <TouchableOpacity 
            style={styles.editButton}
            onPress={handleEditDepartment}
          >
            <Text style={styles.editButtonText}>Sửa</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Department Info Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.departmentName}>{departmentData.name}</Text>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(departmentData.status) }]}>
              <Text style={styles.statusText}>{getStatusText(departmentData.status)}</Text>
            </View>
          </View>
          
          <Text style={styles.description}>{departmentData.description}</Text>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Trưởng phòng:</Text>
            <Text style={styles.infoValue}>{departmentData.managerName}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Số nhân viên:</Text>
            <Text style={styles.infoValue}>{departmentData.employeeCount} người</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Ngân sách:</Text>
            <Text style={styles.infoValue}>{formatCurrency(departmentData.budget)}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Vị trí:</Text>
            <Text style={styles.infoValue}>{departmentData.location}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Ngày thành lập:</Text>
            <Text style={styles.infoValue}>{departmentData.createdDate}</Text>
          </View>
        </View>

        {/* Employees Section */}
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Danh sách nhân viên</Text>
            <TouchableOpacity>
              <Text style={styles.viewAllText}>Xem tất cả</Text>
            </TouchableOpacity>
          </View>
          
          {employees.length > 0 ? (
            employees.slice(0, 5).map((employee, index) => (
              <View key={employee.id} style={styles.employeeItem}>
                <View style={styles.employeeInfo}>
                  <Text style={styles.employeeName}>{employee.name}</Text>
                  <Text style={styles.employeePosition}>{employee.position}</Text>
                  <Text style={styles.employeeEmail}>{employee.email}</Text>
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>Chưa có nhân viên nào trong phòng ban này</Text>
          )}
        </View>

        {/* Action Buttons */}
        {canEditDepartment() && (
          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={styles.editDeptButton}
              onPress={handleEditDepartment}
            >
              <Text style={styles.editDeptButtonText}>Chỉnh sửa phòng ban</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.deleteButton}
              onPress={handleDeleteDepartment}
            >
              <Text style={styles.deleteButtonText}>Xóa phòng ban</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f7fa',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6b7280',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f7fa',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#ef4444',
    textAlign: 'center',
    marginBottom: 20,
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
  },
  editButton: {
    padding: 8,
  },
  editButtonText: {
    fontSize: 16,
    color: '#3b82f6',
    fontWeight: '500',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  departmentName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a202c',
    flex: 1,
    marginRight: 12,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  description: {
    fontSize: 16,
    color: '#6b7280',
    lineHeight: 24,
    marginBottom: 20,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 16,
    color: '#374151',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 16,
    color: '#1a202c',
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a202c',
  },
  viewAllText: {
    fontSize: 14,
    color: '#3b82f6',
    fontWeight: '500',
  },
  employeeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  employeeInfo: {
    flex: 1,
  },
  employeeName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a202c',
    marginBottom: 4,
  },
  employeePosition: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 2,
  },
  employeeEmail: {
    fontSize: 12,
    color: '#9ca3af',
  },
  emptyText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  actionButtons: {
    marginTop: 20,
    marginBottom: 40,
  },
  editDeptButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  editDeptButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  deleteButton: {
    backgroundColor: '#ef4444',
    borderRadius: 8,
    padding: 16,
  },
  deleteButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default DepartmentDetailScreen;
