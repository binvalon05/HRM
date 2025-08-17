import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useAuth } from '../utils/AuthContext';

const AccountantDashboard = ({ navigation }) => {
  const { user, signOut } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      'Đăng xuất',
      'Bạn có chắc chắn muốn đăng xuất?',
      [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Đăng xuất', onPress: signOut, style: 'destructive' }
      ]
    );
  };

  const accountantMenuItems = [
    { title: 'Quản lý bảng lương', screen: 'Payroll', icon: '💰', color: '#f59e0b' },
    { title: 'Tính lương tháng', screen: 'SalaryCalculation', icon: '🧮', color: '#10b981' },
    { title: 'Báo cáo tài chính', screen: 'FinancialReport', icon: '📊', color: '#3b82f6' },
    { title: 'Quản lý thuế', screen: 'TaxManagement', icon: '🏛️', color: '#8b5cf6' },
    { title: 'Chi phí công ty', screen: 'CompanyExpenses', icon: '💸', color: '#ef4444' },
    { title: 'Kiểm toán', screen: 'Audit', icon: '🔍', color: '#06b6d4' },
    { title: 'Ngân sách', screen: 'Budget', icon: '📈', color: '#84cc16' },
    { title: 'Thông tin cá nhân', screen: 'Profile', icon: '👤', color: '#ec4899' }
  ];

  const renderMenuItem = (item, index) => (
    <TouchableOpacity
      key={index}
      style={[styles.menuItem, { borderLeftColor: item.color }]}
      onPress={() => navigation.navigate(item.screen)}
    >
      <Text style={styles.menuIcon}>{item.icon}</Text>
      <View style={styles.menuContent}>
        <Text style={styles.menuTitle}>{item.title}</Text>
        <Text style={styles.menuSubtitle}>Quản lý tài chính</Text>
      </View>
      <Text style={styles.menuArrow}>›</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      {/* Header */}
      <View style={[styles.header, { backgroundColor: '#f59e0b' }]}>
        <View style={styles.headerContent}>
          <Text style={styles.greeting}>Chào Accountant,</Text>
          <Text style={styles.userName}>{user?.username || 'Accountant'}</Text>
          <Text style={styles.userRole}>💰 Chuyên viên kế toán</Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Đăng xuất</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <Text style={styles.sectionTitle}>Báo cáo tài chính</Text>
          <View style={styles.statsRow}>
            <View style={[styles.statItem, { backgroundColor: '#fffbeb' }]}>
              <Text style={[styles.statNumber, { color: '#f59e0b' }]}>2.5B</Text>
              <Text style={styles.statLabel}>Tổng lương</Text>
            </View>
            <View style={[styles.statItem, { backgroundColor: '#f0fdf4' }]}>
              <Text style={[styles.statNumber, { color: '#10b981' }]}>15%</Text>
              <Text style={styles.statLabel}>Tiết kiệm</Text>
            </View>
            <View style={[styles.statItem, { backgroundColor: '#eff6ff' }]}>
              <Text style={[styles.statNumber, { color: '#3b82f6' }]}>95%</Text>
              <Text style={styles.statLabel}>Chính xác</Text>
            </View>
          </View>
        </View>

        {/* Menu */}
        <View style={styles.menuContainer}>
          <Text style={styles.sectionTitle}>Kế toán & Tài chính</Text>
          {accountantMenuItems.map((item, index) => renderMenuItem(item, index))}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  header: {
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  headerContent: {
    flex: 1,
  },
  greeting: {
    color: '#fef3c7',
    fontSize: 16,
  },
  userName: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 4,
  },
  userRole: {
    color: '#fef3c7',
    fontSize: 14,
    marginTop: 2,
  },
  logoutButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  logoutText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  statsContainer: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    borderRadius: 12,
    padding: 20,
    flex: 1,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
  },
  menuContainer: {
    marginBottom: 20,
  },
  menuItem: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  menuIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  menuSubtitle: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
  },
  menuArrow: {
    fontSize: 20,
    color: '#9ca3af',
  },
});

export default AccountantDashboard;
