import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  RefreshControl,
  ActivityIndicator
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../utils/AuthContext';
import { ROLES } from '../constants/api';

const DepartmentListScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [departments, setDepartments] = useState([]);
  const [filteredDepartments, setFilteredDepartments] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Load departments when screen is focused
  useFocusEffect(
    React.useCallback(() => {
      loadDepartments();
    }, [])
  );

  useEffect(() => {
    // Filter departments based on search text
    if (searchText.trim() === '') {
      setFilteredDepartments(departments);
    } else {
      const filtered = departments.filter(department =>
        department.name?.toLowerCase().includes(searchText.toLowerCase()) ||
        department.description?.toLowerCase().includes(searchText.toLowerCase()) ||
        department.managerName?.toLowerCase().includes(searchText.toLowerCase())
      );
      setFilteredDepartments(filtered);
    }
  }, [searchText, departments]);

  const loadDepartments = async () => {
    try {
      setIsLoading(true);
      
      // Try to load from AsyncStorage first
      const storedDepartments = await AsyncStorage.getItem('departments');
      let departmentsList = [];
      
      if (storedDepartments) {
        departmentsList = JSON.parse(storedDepartments);
      } else {
        // Initialize with mock data if no stored data exists
        departmentsList = [
          {
            id: 1,
            name: 'Phòng IT',
            description: 'Phòng công nghệ thông tin',
            managerName: 'Nguyễn Văn A',
            employeeCount: 15,
            budget: 500000000,
            status: 'ACTIVE',
            createdDate: '2024-01-15',
            location: 'Tầng 5'
          },
          {
            id: 2,
            name: 'Phòng Nhân sự',
            description: 'Phòng quản lý nhân sự',
            managerName: 'Trần Thị B',
            employeeCount: 8,
            budget: 200000000,
            status: 'ACTIVE',
            createdDate: '2024-01-10',
            location: 'Tầng 2'
          },
          {
            id: 3,
            name: 'Phòng Kế toán',
            description: 'Phòng kế toán và tài chính',
            managerName: 'Lê Văn C',
            employeeCount: 6,
            budget: 300000000,
            status: 'ACTIVE',
            createdDate: '2024-01-05',
            location: 'Tầng 3'
          },
          {
            id: 4,
            name: 'Phòng Marketing',
            description: 'Phòng marketing và truyền thông',
            managerName: 'Phạm Thị D',
            employeeCount: 12,
            budget: 400000000,
            status: 'ACTIVE',
            createdDate: '2024-01-20',
            location: 'Tầng 4'
          },
          {
            id: 5,
            name: 'Phòng Kinh doanh',
            description: 'Phòng kinh doanh và bán hàng',
            managerName: 'Hoàng Văn E',
            employeeCount: 20,
            budget: 600000000,
            status: 'ACTIVE',
            createdDate: '2024-01-25',
            location: 'Tầng 6'
          }
        ];
        
        // Save initial data to AsyncStorage
        await AsyncStorage.setItem('departments', JSON.stringify(departmentsList));
      }
      
      setDepartments(departmentsList);
      setFilteredDepartments(departmentsList);
    } catch (error) {
      console.error('Error loading departments:', error);
      Alert.alert('Lỗi', 'Không thể tải danh sách phòng ban');
      setDepartments([]);
      setFilteredDepartments([]);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadDepartments();
  };

  const handleDepartmentPress = (department) => {
    navigation.navigate('DepartmentDetail', { 
      departmentId: department.id,
      department: department 
    });
  };

  const handleAddDepartment = () => {
    navigation.navigate('AddDepartment');
  };

  const canAddDepartment = () => {
    return user?.role === ROLES.ADMIN || user?.role === ROLES.HR;
  };

  const renderDepartment = ({ item }) => (
    <TouchableOpacity
      style={styles.departmentItem}
      onPress={() => handleDepartmentPress(item)}
    >
      <View style={styles.departmentHeader}>
        <View style={styles.departmentIcon}>
          <Text style={styles.departmentIconText}>
            {item.name?.charAt(0)?.toUpperCase() || 'P'}
          </Text>
        </View>
        <View style={styles.departmentInfo}>
          <Text style={styles.departmentName}>{item.name}</Text>
          <Text style={styles.departmentDescription}>{item.description}</Text>
          {item.managerName && (
            <Text style={styles.departmentManager}>
              👤 Trưởng phòng: {item.managerName}
            </Text>
          )}
        </View>
        <View style={styles.departmentArrow}>
          <Text style={styles.arrowText}>›</Text>
        </View>
      </View>
      
      <View style={styles.departmentStats}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{item.employeeCount}</Text>
          <Text style={styles.statLabel}>Nhân viên</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>
            {(item.budget / 1000000).toFixed(0)}M
          </Text>
          <Text style={styles.statLabel}>Ngân sách</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{item.location}</Text>
          <Text style={styles.statLabel}>Vị trí</Text>
        </View>
      </View>

      <View style={[
        styles.statusBadge,
        item.status === 'ACTIVE' ? styles.activeStatus : styles.inactiveStatus
      ]}>
        <Text style={[
          styles.statusText,
          item.status === 'ACTIVE' ? styles.activeStatusText : styles.inactiveStatusText
        ]}>
          {item.status === 'ACTIVE' ? 'Hoạt động' : 'Không hoạt động'}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateIcon}>🏢</Text>
      <Text style={styles.emptyStateText}>
        {searchText ? 'Không tìm thấy phòng ban nào' : 'Chưa có phòng ban nào'}
      </Text>
      {!searchText && canAddDepartment() && (
        <TouchableOpacity 
          style={styles.addButton}
          onPress={handleAddDepartment}
        >
          <Text style={styles.addButtonText}>Thêm phòng ban đầu tiên</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  if (isLoading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text style={styles.loadingText}>Đang tải...</Text>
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
        <Text style={styles.headerTitle}>Quản lý phòng ban</Text>
        {canAddDepartment() && (
          <TouchableOpacity 
            style={styles.addHeaderButton}
            onPress={handleAddDepartment}
          >
            <Text style={styles.addHeaderButtonText}>+ Thêm</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Stats Summary */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryNumber}>{departments.length}</Text>
          <Text style={styles.summaryLabel}>Tổng phòng ban</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={styles.summaryNumber}>
            {departments.reduce((sum, dept) => sum + dept.employeeCount, 0)}
          </Text>
          <Text style={styles.summaryLabel}>Tổng nhân viên</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={styles.summaryNumber}>
            {departments.filter(dept => dept.status === 'ACTIVE').length}
          </Text>
          <Text style={styles.summaryLabel}>Đang hoạt động</Text>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm kiếm phòng ban..."
          value={searchText}
          onChangeText={setSearchText}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>

      {/* Department List */}
      <FlatList
        data={filteredDepartments}
        keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
        renderItem={renderDepartment}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#3b82f6']}
          />
        }
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
      />

      {/* Floating Action Button */}
      {filteredDepartments.length > 0 && canAddDepartment() && (
        <TouchableOpacity 
          style={styles.fab}
          onPress={handleAddDepartment}
        >
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      )}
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
  addHeaderButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  addHeaderButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
  summaryCard: {
    backgroundColor: '#ffffff',
    margin: 20,
    borderRadius: 12,
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  summaryItem: {
    alignItems: 'center',
    flex: 1,
  },
  summaryNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#3b82f6',
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
  },
  summaryDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#e5e7eb',
    marginHorizontal: 16,
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#ffffff',
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 100,
    flexGrow: 1,
  },
  departmentItem: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  departmentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  departmentIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  departmentIconText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  departmentInfo: {
    flex: 1,
  },
  departmentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a202c',
    marginBottom: 4,
  },
  departmentDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  departmentManager: {
    fontSize: 12,
    color: '#3b82f6',
  },
  departmentArrow: {
    marginLeft: 12,
  },
  arrowText: {
    fontSize: 20,
    color: '#9ca3af',
  },
  departmentStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#e5e7eb',
    marginHorizontal: 8,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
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
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 20,
  },
  addButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: '#3b82f6',
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  fabText: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6b7280',
  },
});

export default DepartmentListScreen;
