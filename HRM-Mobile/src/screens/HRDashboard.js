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

const HRDashboard = ({ navigation }) => {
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

  const hrMenuItems = [
    { title: 'Quản lý nhân viên', screen: 'EmployeeList', icon: '👥', color: '#10b981' },
    { title: 'Tuyển dụng', screen: 'Recruitment', icon: '📋', color: '#3b82f6' },
    { title: 'Quản lý phòng ban', screen: 'DepartmentList', icon: '🏢', color: '#f59e0b' },
    { title: 'Quản lý bảo hiểm', screen: 'Insurance', icon: '🛡️', color: '#8b5cf6' },
    { title: 'Quản lý hợp đồng', screen: 'Contract', icon: '📄', color: '#06b6d4' },
    { title: 'Chấm công', screen: 'Attendance', icon: '⏰', color: '#ef4444' },
    { title: 'Báo cáo HR', screen: 'HRReports', icon: '📊', color: '#84cc16' },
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
        <Text style={styles.menuSubtitle}>Quản lý nhân sự</Text>
      </View>
      <Text style={styles.menuArrow}>›</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      {/* Header */}
      <View style={[styles.header, { backgroundColor: '#10b981' }]}>
        <View style={styles.headerContent}>
          <Text style={styles.greeting}>Chào HR,</Text>
          <Text style={styles.userName}>{user?.username || 'HR'}</Text>
          <Text style={styles.userRole}>👥 Chuyên viên nhân sự</Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Đăng xuất</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <Text style={styles.sectionTitle}>Báo cáo nhân sự</Text>
          <View style={styles.statsRow}>
            <View style={[styles.statItem, { backgroundColor: '#f0fdf4' }]}>
              <Text style={[styles.statNumber, { color: '#10b981' }]}>125</Text>
              <Text style={styles.statLabel}>Nhân viên</Text>
            </View>
            <View style={[styles.statItem, { backgroundColor: '#fffbeb' }]}>
              <Text style={[styles.statNumber, { color: '#f59e0b' }]}>8</Text>
              <Text style={styles.statLabel}>Phòng ban</Text>
            </View>
            <View style={[styles.statItem, { backgroundColor: '#eff6ff' }]}>
              <Text style={[styles.statNumber, { color: '#3b82f6' }]}>15</Text>
              <Text style={styles.statLabel}>Ứng viên</Text>
            </View>
          </View>
        </View>

        {/* Menu */}
        <View style={styles.menuContainer}>
          <Text style={styles.sectionTitle}>Chức năng HR</Text>
          {hrMenuItems.map((item, index) => renderMenuItem(item, index))}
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
    color: '#d1fae5',
    fontSize: 16,
  },
  userName: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 4,
  },
  userRole: {
    color: '#d1fae5',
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

export default HRDashboard;
