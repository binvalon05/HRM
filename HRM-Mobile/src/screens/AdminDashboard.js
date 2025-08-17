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

const AdminDashboard = ({ navigation }) => {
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

  const adminMenuItems = [
    { title: 'Quản lý người dùng', screen: 'AccountManagement', icon: '👥', color: '#ef4444' },
    { title: 'Quản lý nhân viên', screen: 'EmployeeList', icon: '👤', color: '#3b82f6' },
    { title: 'Quản lý phòng ban', screen: 'DepartmentList', icon: '🏢', color: '#10b981' },
    { title: 'Thống kê tổng quan', screen: 'Statistics', icon: '📊', color: '#f59e0b' },
    { title: 'Quản lý bảng lương', screen: 'Payroll', icon: '💰', color: '#8b5cf6' },
    { title: 'Quản lý hợp đồng', screen: 'Contract', icon: '📄', color: '#06b6d4' },
    { title: 'Cài đặt hệ thống', screen: 'SystemSettings', icon: '⚙️', color: '#6b7280' },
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
        <Text style={styles.menuSubtitle}>Toàn quyền quản lý</Text>
      </View>
      <Text style={styles.menuArrow}>›</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      {/* Header */}
      <View style={[styles.header, { backgroundColor: '#ef4444' }]}>
        <View style={styles.headerContent}>
          <Text style={styles.greeting}>Chào Admin,</Text>
          <Text style={styles.userName}>{user?.username || 'Admin'}</Text>
          <Text style={styles.userRole}>🔥 Quản trị viên hệ thống</Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Đăng xuất</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <Text style={styles.sectionTitle}>Thống kê hệ thống</Text>
          <View style={styles.statsRow}>
            <View style={[styles.statItem, { backgroundColor: '#fef2f2' }]}>
              <Text style={[styles.statNumber, { color: '#ef4444' }]}>100%</Text>
              <Text style={styles.statLabel}>Quyền hạn</Text>
            </View>
            <View style={[styles.statItem, { backgroundColor: '#eff6ff' }]}>
              <Text style={[styles.statNumber, { color: '#3b82f6' }]}>24/7</Text>
              <Text style={styles.statLabel}>Giám sát</Text>
            </View>
            <View style={[styles.statItem, { backgroundColor: '#f0fdf4' }]}>
              <Text style={[styles.statNumber, { color: '#10b981' }]}>∞</Text>
              <Text style={styles.statLabel}>Truy cập</Text>
            </View>
          </View>
        </View>

        {/* Menu */}
        <View style={styles.menuContainer}>
          <Text style={styles.sectionTitle}>Quản lý hệ thống</Text>
          {adminMenuItems.map((item, index) => renderMenuItem(item, index))}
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
    color: '#fee2e2',
    fontSize: 16,
  },
  userName: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 4,
  },
  userRole: {
    color: '#fee2e2',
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

export default AdminDashboard;
