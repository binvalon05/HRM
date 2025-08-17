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
import { AuthUtils } from '../utils/auth';
import { ROLES } from '../constants/api';

const DashboardScreen = ({ navigation }) => {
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

  const getMenuItems = () => {
    const userRole = user?.role;
    const commonItems = [
      { 
        title: 'Thông tin cá nhân', 
        screen: 'Profile',
        icon: '👤',
        roles: [ROLES.ADMIN, ROLES.HR, ROLES.MANAGER, ROLES.ACCOUNTANT, ROLES.EMPLOYEE]
      }
    ];

    const menuItems = [
      { 
        title: 'Quản lý nhân viên', 
        screen: 'EmployeeList',
        icon: '👥',
        roles: [ROLES.ADMIN, ROLES.HR, ROLES.MANAGER]
      },
      { 
        title: 'Quản lý phòng ban', 
        screen: 'DepartmentList',
        icon: '🏢',
        roles: [ROLES.ADMIN, ROLES.HR]
      },
      { 
        title: 'Chấm công', 
        screen: 'Attendance',
        icon: '⏰',
        roles: [ROLES.ADMIN, ROLES.HR, ROLES.MANAGER, ROLES.EMPLOYEE]
      },
      { 
        title: 'Bảng lương', 
        screen: 'Payroll',
        icon: '💰',
        roles: [ROLES.ADMIN, ROLES.ACCOUNTANT, ROLES.HR]
      },
      { 
        title: 'Bảo hiểm', 
        screen: 'Insurance',
        icon: '🛡️',
        roles: [ROLES.ADMIN, ROLES.HR, ROLES.EMPLOYEE]
      },
      { 
        title: 'Hợp đồng', 
        screen: 'Contract',
        icon: '📄',
        roles: [ROLES.ADMIN, ROLES.HR, ROLES.MANAGER]
      },
      { 
        title: 'Thống kê', 
        screen: 'Statistics',
        icon: '📊',
        roles: [ROLES.ADMIN, ROLES.HR, ROLES.MANAGER, ROLES.ACCOUNTANT]
      },
      { 
        title: 'Quản lý tài khoản', 
        screen: 'AccountManagement',
        icon: '⚙️',
        roles: [ROLES.ADMIN]
      },
      ...commonItems
    ];

    return menuItems.filter(item => 
      AuthUtils.checkPermission(userRole, item.roles)
    );
  };

  const renderMenuItem = (item, index) => (
    <TouchableOpacity
      key={index}
      style={styles.menuItem}
      onPress={() => navigation.navigate(item.screen)}
    >
      <Text style={styles.menuIcon}>{item.icon}</Text>
      <Text style={styles.menuTitle}>{item.title}</Text>
      <Text style={styles.menuArrow}>›</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.greeting}>Xin chào,</Text>
          <Text style={styles.userName}>{user?.username || 'User'}</Text>
          <Text style={styles.userRole}>
            {AuthUtils.getRoleDisplayName(user?.role)}
          </Text>
        </View>
        <TouchableOpacity 
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Text style={styles.logoutText}>Đăng xuất</Text>
        </TouchableOpacity>
      </View>

      {/* Menu */}
      <ScrollView style={styles.content}>
        <View style={styles.menuContainer}>
          <Text style={styles.sectionTitle}>Chức năng</Text>
          {getMenuItems().map((item, index) => renderMenuItem(item, index))}
        </View>

        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <Text style={styles.sectionTitle}>Thống kê nhanh</Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>-</Text>
              <Text style={styles.statLabel}>Nhân viên</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>-</Text>
              <Text style={styles.statLabel}>Phòng ban</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>-</Text>
              <Text style={styles.statLabel}>Hôm nay</Text>
            </View>
          </View>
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
    backgroundColor: '#3b82f6',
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
    color: '#e0e7ff',
    fontSize: 16,
  },
  userName: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 4,
  },
  userRole: {
    color: '#e0e7ff',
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
  menuContainer: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: 16,
  },
  menuItem: {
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
  menuIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  menuTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
  },
  menuArrow: {
    fontSize: 20,
    color: '#9ca3af',
  },
  statsContainer: {
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    flex: 1,
    marginHorizontal: 4,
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
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#3b82f6',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
  },
});

export default DashboardScreen;
