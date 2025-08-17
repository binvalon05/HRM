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
import ApiService from '../services/apiService';

const EmployeeListScreen = ({ navigation }) => {
  const [employees, setEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadEmployees();
  }, []);

  // Auto refresh when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      loadEmployees();
    }, [])
  );

  useEffect(() => {
    // Filter employees based on search text
    if (searchText.trim() === '') {
      setFilteredEmployees(employees);
    } else {
      const filtered = employees.filter(employee =>
        employee.fullName?.toLowerCase().includes(searchText.toLowerCase()) ||
        employee.email?.toLowerCase().includes(searchText.toLowerCase()) ||
        employee.phone?.includes(searchText)
      );
      setFilteredEmployees(filtered);
    }
  }, [searchText, employees]);

  const loadEmployees = async () => {
    try {
      setIsLoading(true);
      const response = await ApiService.getEmployees();
      
      if (response.data && Array.isArray(response.data)) {
        setEmployees(response.data);
        setFilteredEmployees(response.data);
      } else if (Array.isArray(response)) {
        setEmployees(response);
        setFilteredEmployees(response);
      } else {
        setEmployees([]);
        setFilteredEmployees([]);
      }
    } catch (error) {
      console.error('Error loading employees:', error);
      Alert.alert('Lỗi', 'Không thể tải danh sách nhân viên');
      setEmployees([]);
      setFilteredEmployees([]);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadEmployees();
  };

  const handleEmployeePress = (employee) => {
    navigation.navigate('EmployeeDetail', { 
      employeeId: employee.employeeId,
      employee: employee 
    });
  };

  const handleAddEmployee = () => {
    navigation.navigate('AddEmployee');
  };

  const renderEmployee = ({ item }) => (
    <TouchableOpacity
      style={styles.employeeItem}
      onPress={() => handleEmployeePress(item)}
    >
      <View style={styles.employeeInfo}>
        <Text style={styles.employeeName}>{item.fullName || 'Chưa có tên'}</Text>
        <Text style={styles.employeeEmail}>{item.email || 'Chưa có email'}</Text>
        <Text style={styles.employeePhone}>{item.phone || 'Chưa có SĐT'}</Text>
        {item.departmentName && (
          <Text style={styles.employeeDepartment}>
            📍 {item.departmentName}
          </Text>
        )}
      </View>
      <View style={styles.employeeArrow}>
        <Text style={styles.arrowText}>›</Text>
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateText}>
        {searchText ? 'Không tìm thấy nhân viên nào' : 'Chưa có nhân viên nào'}
      </Text>
      {!searchText && (
        <TouchableOpacity 
          style={styles.addButton}
          onPress={handleAddEmployee}
        >
          <Text style={styles.addButtonText}>Thêm nhân viên đầu tiên</Text>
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
        <Text style={styles.headerTitle}>Danh sách nhân viên</Text>
        <TouchableOpacity 
          style={styles.addHeaderButton}
          onPress={handleAddEmployee}
        >
          <Text style={styles.addHeaderButtonText}>+ Thêm</Text>
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm kiếm nhân viên..."
          value={searchText}
          onChangeText={setSearchText}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>

      {/* Employee List */}
      <FlatList
        data={filteredEmployees}
        keyExtractor={(item) => item.employeeId?.toString() || Math.random().toString()}
        renderItem={renderEmployee}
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
      {filteredEmployees.length > 0 && (
        <TouchableOpacity 
          style={styles.fab}
          onPress={handleAddEmployee}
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
  searchContainer: {
    padding: 20,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9fafb',
  },
  listContainer: {
    padding: 20,
    flexGrow: 1,
  },
  employeeItem: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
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
  employeeEmail: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 2,
  },
  employeePhone: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 2,
  },
  employeeDepartment: {
    fontSize: 12,
    color: '#3b82f6',
    marginTop: 4,
  },
  employeeArrow: {
    marginLeft: 12,
  },
  arrowText: {
    fontSize: 20,
    color: '#9ca3af',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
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
    shadowOffset: {
      width: 0,
      height: 4,
    },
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

export default EmployeeListScreen;
