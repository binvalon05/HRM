import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import apiService from '../services/apiService';

const StatisticsScreen = ({ navigation }) => {
  const [statistics, setStatistics] = useState({
    totalEmployees: 0,
    totalDepartments: 0,
    totalContracts: 0,
    totalPayroll: 0,
    departmentStats: [],
    monthlyAttendance: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Auto refresh when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      loadStatistics();
    }, [])
  );

  const loadStatistics = async () => {
    try {
      setLoading(true);
      
      // Load basic statistics
      const [employeesRes, departmentsRes] = await Promise.all([
        apiService.getEmployees(),
        getDepartments() // We'll use AsyncStorage for departments
      ]);

      const employees = employeesRes.data || employeesRes || [];
      const departments = departmentsRes || [];

      // Calculate department statistics
      const departmentStats = departments.map(dept => {
        const deptEmployees = employees.filter(emp => 
          emp.departmentId === dept.id || emp.departmentName === dept.name
        );
        return {
          id: dept.id,
          name: dept.name,
          employeeCount: deptEmployees.length,
          percentage: employees.length > 0 ? (deptEmployees.length / employees.length * 100) : 0
        };
      });

      setStatistics({
        totalEmployees: employees.length,
        totalDepartments: departments.length,
        totalContracts: Math.floor(employees.length * 0.8), // Mock data
        totalPayroll: employees.length * 15000000, // Mock monthly payroll
        departmentStats,
        monthlyAttendance: Math.floor(Math.random() * 30) + 20, // Mock attendance days
      });

    } catch (error) {
      console.error('Error loading statistics:', error);
      Alert.alert('Lỗi', 'Không thể tải dữ liệu thống kê');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const getDepartments = async () => {
    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      const storedDepartments = await AsyncStorage.getItem('departments');
      return storedDepartments ? JSON.parse(storedDepartments) : [];
    } catch (error) {
      console.error('Error loading departments:', error);
      return [];
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadStatistics();
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  const StatCard = ({ title, value, color = '#007bff', icon = '📊' }) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <View style={styles.statHeader}>
        <Text style={styles.statIcon}>{icon}</Text>
        <Text style={styles.statTitle}>{title}</Text>
      </View>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
    </View>
  );

  const DepartmentCard = ({ department }) => (
    <View style={styles.departmentCard}>
      <View style={styles.departmentHeader}>
        <Text style={styles.departmentName}>{department.name}</Text>
        <Text style={styles.departmentCount}>{department.employeeCount} người</Text>
      </View>
      <View style={styles.progressBar}>
        <View 
          style={[
            styles.progressFill, 
            { width: `${Math.min(department.percentage, 100)}%` }
          ]} 
        />
      </View>
      <Text style={styles.percentageText}>{department.percentage.toFixed(1)}%</Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007bff" />
        <Text style={styles.loadingText}>Đang tải thống kê...</Text>
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.title}>Thống kê tổng quan</Text>
        <Text style={styles.subtitle}>Tháng {new Date().getMonth() + 1}/{new Date().getFullYear()}</Text>
      </View>

      {/* Summary Statistics */}
      <View style={styles.statsGrid}>
        <StatCard 
          title="Tổng nhân viên" 
          value={statistics.totalEmployees.toString()} 
          color="#28a745"
          icon="👥"
        />
        <StatCard 
          title="Phòng ban" 
          value={statistics.totalDepartments.toString()} 
          color="#007bff"
          icon="🏢"
        />
        <StatCard 
          title="Hợp đồng" 
          value={statistics.totalContracts.toString()} 
          color="#ffc107"
          icon="📄"
        />
        <StatCard 
          title="Tổng lương tháng" 
          value={formatCurrency(statistics.totalPayroll)} 
          color="#dc3545"
          icon="💰"
        />
      </View>

      {/* Department Statistics */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Phân bố nhân viên theo phòng ban</Text>
        {statistics.departmentStats.length > 0 ? (
          statistics.departmentStats.map((dept) => (
            <DepartmentCard key={dept.id} department={dept} />
          ))
        ) : (
          <Text style={styles.noDataText}>Chưa có dữ liệu phòng ban</Text>
        )}
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Báo cáo chi tiết</Text>
        <View style={styles.actionGrid}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => Alert.alert('Thông báo', 'Tính năng đang phát triển')}
          >
            <Text style={styles.actionIcon}>📈</Text>
            <Text style={styles.actionText}>Báo cáo lương</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => Alert.alert('Thông báo', 'Tính năng đang phát triển')}
          >
            <Text style={styles.actionIcon}>📅</Text>
            <Text style={styles.actionText}>Báo cáo chấm công</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => Alert.alert('Thông báo', 'Tính năng đang phát triển')}
          >
            <Text style={styles.actionIcon}>📊</Text>
            <Text style={styles.actionText}>Thống kê KPI</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => Alert.alert('Thông báo', 'Tính năng đang phát triển')}
          >
            <Text style={styles.actionIcon}>📋</Text>
            <Text style={styles.actionText}>Báo cáo tổng hợp</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  statsGrid: {
    padding: 15,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    width: '48%',
    marginBottom: 15,
    borderLeftWidth: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  statIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  statTitle: {
    fontSize: 12,
    color: '#666',
    flex: 1,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  section: {
    margin: 15,
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  departmentCard: {
    padding: 15,
    borderRadius: 8,
    backgroundColor: '#f8f9fa',
    marginBottom: 10,
  },
  departmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  departmentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  departmentCount: {
    fontSize: 14,
    color: '#666',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e9ecef',
    borderRadius: 4,
    marginBottom: 5,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#007bff',
    borderRadius: 4,
  },
  percentageText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionButton: {
    width: '48%',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  actionIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  actionText: {
    fontSize: 12,
    color: '#333',
    textAlign: 'center',
  },
  noDataText: {
    textAlign: 'center',
    color: '#666',
    fontStyle: 'italic',
    padding: 20,
  },
});

export default StatisticsScreen;
