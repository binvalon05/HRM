import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator,
  Switch
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useAuth } from '../utils/AuthContext';
import { ROLES } from '../constants/api';

const ProfileScreen = ({ navigation }) => {
  const { user, signOut } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [profileData, setProfileData] = useState({});
  const [settings, setSettings] = useState({
    notifications: true,
    darkMode: false,
    autoBackup: true,
    biometric: false
  });

  useEffect(() => {
    loadProfileData();
  }, []);

  const loadProfileData = async () => {
    try {
      setIsLoading(true);
      
      // Mock profile data based on current user
      const mockProfile = {
        ...user,
        fullName: getUserFullName(),
        phone: '0123456789',
        address: '123 Đường ABC, Quận 1, TP.HCM',
        birthDate: '1990-01-15',
        joinDate: '2024-01-01',
        department: getUserDepartment(),
        position: getUserPosition(),
        employeeId: getEmployeeId(),
        avatar: null
      };
      
      setProfileData(mockProfile);
    } catch (error) {
      console.error('Error loading profile:', error);
      Alert.alert('Lỗi', 'Không thể tải thông tin cá nhân');
    } finally {
      setIsLoading(false);
    }
  };

  const getUserFullName = () => {
    const names = {
      admin: 'Nguyễn Văn Admin',
      hr: 'Trần Thị HR',
      manager: 'Lê Văn Manager',
      accountant: 'Phạm Thị Accountant',
      employee: 'Hoàng Văn Employee'
    };
    return names[user?.username] || user?.username || 'Người dùng';
  };

  const getUserDepartment = () => {
    const departments = {
      admin: 'Ban Giám đốc',
      hr: 'Phòng Nhân sự',
      manager: 'Phòng Quản lý',
      accountant: 'Phòng Kế toán',
      employee: 'Phòng IT'
    };
    return departments[user?.username] || 'Chưa xác định';
  };

  const getUserPosition = () => {
    const positions = {
      admin: 'Giám đốc điều hành',
      hr: 'Trưởng phòng Nhân sự',
      manager: 'Trưởng phòng',
      accountant: 'Kế toán trưởng',
      employee: 'Nhân viên IT'
    };
    return positions[user?.username] || 'Nhân viên';
  };

  const getEmployeeId = () => {
    const ids = {
      admin: 'ADM001',
      hr: 'HR001',
      manager: 'MGR001',
      accountant: 'ACC001',
      employee: 'EMP001'
    };
    return ids[user?.username] || 'EMP000';
  };

  const getRoleColor = () => {
    const colors = {
      [ROLES.ADMIN]: '#ef4444',
      [ROLES.HR]: '#10b981',
      [ROLES.MANAGER]: '#3b82f6',
      [ROLES.ACCOUNTANT]: '#f59e0b',
      [ROLES.EMPLOYEE]: '#8b5cf6'
    };
    return colors[user?.role] || '#6b7280';
  };

  const getRoleLabel = () => {
    const labels = {
      [ROLES.ADMIN]: '🔥 Quản trị viên',
      [ROLES.HR]: '👥 Nhân sự',
      [ROLES.MANAGER]: '👔 Quản lý',
      [ROLES.ACCOUNTANT]: '💰 Kế toán',
      [ROLES.EMPLOYEE]: '🌟 Nhân viên'
    };
    return labels[user?.role] || 'Người dùng';
  };

  const handleEditProfile = () => {
    if (isEditing) {
      // Save changes
      saveProfile();
    } else {
      setIsEditing(true);
    }
  };

  const saveProfile = async () => {
    try {
      setIsLoading(true);
      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      setIsEditing(false);
      Alert.alert('Thành công', 'Đã cập nhật thông tin cá nhân');
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể cập nhật thông tin');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangePassword = () => {
    Alert.alert(
      'Đổi mật khẩu',
      'Bạn có muốn đổi mật khẩu?',
      [
        { text: 'Hủy', style: 'cancel' },
        { 
          text: 'Đổi mật khẩu', 
          onPress: () => navigation.navigate('ChangePassword') 
        }
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert(
      'Đăng xuất',
      'Bạn có chắc chắn muốn đăng xuất?',
      [
        { text: 'Hủy', style: 'cancel' },
        { 
          text: 'Đăng xuất', 
          style: 'destructive',
          onPress: confirmLogout 
        }
      ]
    );
  };

  const confirmLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể đăng xuất');
    }
  };

  const updateProfileField = (field, value) => {
    setProfileData(prev => ({ ...prev, [field]: value }));
  };

  const updateSetting = (setting, value) => {
    setSettings(prev => ({ ...prev, [setting]: value }));
  };

  if (isLoading && !profileData.fullName) {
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
        <Text style={styles.headerTitle}>Thông tin cá nhân</Text>
        <TouchableOpacity 
          style={styles.editButton}
          onPress={handleEditProfile}
          disabled={isLoading}
        >
          <Text style={styles.editButtonText}>
            {isEditing ? 'Lưu' : 'Sửa'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={[styles.avatar, { backgroundColor: getRoleColor() }]}>
            <Text style={styles.avatarText}>
              {profileData.fullName?.charAt(0)?.toUpperCase() || 'U'}
            </Text>
          </View>
          <Text style={styles.fullName}>{profileData.fullName}</Text>
          <View style={[styles.roleBadge, { backgroundColor: getRoleColor() }]}>
            <Text style={styles.roleText}>{getRoleLabel()}</Text>
          </View>
          <Text style={styles.employeeId}>ID: {profileData.employeeId}</Text>
        </View>

        {/* Basic Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Thông tin cơ bản</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Họ và tên</Text>
            {isEditing ? (
              <TextInput
                style={styles.input}
                value={profileData.fullName}
                onChangeText={(value) => updateProfileField('fullName', value)}
                placeholder="Nhập họ và tên"
              />
            ) : (
              <Text style={styles.value}>{profileData.fullName}</Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email</Text>
            <Text style={styles.value}>{profileData.email}</Text>
            <Text style={styles.note}>Email không thể thay đổi</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Số điện thoại</Text>
            {isEditing ? (
              <TextInput
                style={styles.input}
                value={profileData.phone}
                onChangeText={(value) => updateProfileField('phone', value)}
                placeholder="Nhập số điện thoại"
                keyboardType="phone-pad"
              />
            ) : (
              <Text style={styles.value}>{profileData.phone}</Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Địa chỉ</Text>
            {isEditing ? (
              <TextInput
                style={[styles.input, styles.textArea]}
                value={profileData.address}
                onChangeText={(value) => updateProfileField('address', value)}
                placeholder="Nhập địa chỉ"
                multiline
                numberOfLines={3}
              />
            ) : (
              <Text style={styles.value}>{profileData.address}</Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Ngày sinh</Text>
            {isEditing ? (
              <TextInput
                style={styles.input}
                value={profileData.birthDate}
                onChangeText={(value) => updateProfileField('birthDate', value)}
                placeholder="YYYY-MM-DD"
              />
            ) : (
              <Text style={styles.value}>
                {profileData.birthDate ? 
                  new Date(profileData.birthDate).toLocaleDateString('vi-VN') : 
                  'Chưa cập nhật'
                }
              </Text>
            )}
          </View>
        </View>

        {/* Work Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Thông tin công việc</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Phòng ban</Text>
            <Text style={styles.value}>{profileData.department}</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Chức vụ</Text>
            <Text style={styles.value}>{profileData.position}</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Ngày vào làm</Text>
            <Text style={styles.value}>
              {profileData.joinDate ? 
                new Date(profileData.joinDate).toLocaleDateString('vi-VN') : 
                'Chưa cập nhật'
              }
            </Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Trạng thái tài khoản</Text>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>
                {profileData.accountStatus === 'ACTIVE' ? '✅ Hoạt động' : '❌ Không hoạt động'}
              </Text>
            </View>
          </View>
        </View>

        {/* App Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Cài đặt ứng dụng</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Thông báo push</Text>
              <Text style={styles.settingDescription}>
                Nhận thông báo từ ứng dụng
              </Text>
            </View>
            <Switch
              value={settings.notifications}
              onValueChange={(value) => updateSetting('notifications', value)}
              trackColor={{ false: '#d1d5db', true: '#3b82f6' }}
              thumbColor={settings.notifications ? '#ffffff' : '#f4f3f4'}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Chế độ tối</Text>
              <Text style={styles.settingDescription}>
                Giao diện tối cho đôi mắt
              </Text>
            </View>
            <Switch
              value={settings.darkMode}
              onValueChange={(value) => updateSetting('darkMode', value)}
              trackColor={{ false: '#d1d5db', true: '#3b82f6' }}
              thumbColor={settings.darkMode ? '#ffffff' : '#f4f3f4'}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Tự động sao lưu</Text>
              <Text style={styles.settingDescription}>
                Sao lưu dữ liệu tự động
              </Text>
            </View>
            <Switch
              value={settings.autoBackup}
              onValueChange={(value) => updateSetting('autoBackup', value)}
              trackColor={{ false: '#d1d5db', true: '#3b82f6' }}
              thumbColor={settings.autoBackup ? '#ffffff' : '#f4f3f4'}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Đăng nhập sinh trắc học</Text>
              <Text style={styles.settingDescription}>
                Sử dụng vân tay hoặc khuôn mặt
              </Text>
            </View>
            <Switch
              value={settings.biometric}
              onValueChange={(value) => updateSetting('biometric', value)}
              trackColor={{ false: '#d1d5db', true: '#3b82f6' }}
              thumbColor={settings.biometric ? '#ffffff' : '#f4f3f4'}
            />
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionSection}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={handleChangePassword}
          >
            <Text style={styles.actionButtonIcon}>🔒</Text>
            <Text style={styles.actionButtonText}>Đổi mật khẩu</Text>
            <Text style={styles.actionButtonArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => Alert.alert('Thông báo', 'Tính năng đang được phát triển')}
          >
            <Text style={styles.actionButtonIcon}>📋</Text>
            <Text style={styles.actionButtonText}>Điều khoản sử dụng</Text>
            <Text style={styles.actionButtonArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => Alert.alert('Thông báo', 'Tính năng đang được phát triển')}
          >
            <Text style={styles.actionButtonIcon}>🛡️</Text>
            <Text style={styles.actionButtonText}>Chính sách bảo mật</Text>
            <Text style={styles.actionButtonArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => Alert.alert('Thông báo', 'Tính năng đang được phát triển')}
          >
            <Text style={styles.actionButtonIcon}>📞</Text>
            <Text style={styles.actionButtonText}>Liên hệ hỗ trợ</Text>
            <Text style={styles.actionButtonArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionButton, styles.logoutButton]}
            onPress={handleLogout}
          >
            <Text style={styles.actionButtonIcon}>🚪</Text>
            <Text style={[styles.actionButtonText, styles.logoutText]}>Đăng xuất</Text>
            <Text style={styles.actionButtonArrow}>›</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>

      {/* Loading Overlay */}
      {isLoading && isEditing && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#3b82f6" />
        </View>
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
  editButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  editButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  profileHeader: {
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
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  fullName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: 8,
    textAlign: 'center',
  },
  roleBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 8,
  },
  roleText: {
    fontSize: 12,
    color: '#ffffff',
    fontWeight: '600',
  },
  employeeId: {
    fontSize: 14,
    color: '#6b7280',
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
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#ffffff',
    color: '#1a202c',
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  value: {
    fontSize: 16,
    color: '#1a202c',
    paddingVertical: 8,
  },
  note: {
    fontSize: 12,
    color: '#6b7280',
    fontStyle: 'italic',
    marginTop: 4,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#059669',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  settingInfo: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1a202c',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 12,
    color: '#6b7280',
  },
  actionSection: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  logoutButton: {
    borderBottomWidth: 0,
  },
  actionButtonIcon: {
    fontSize: 20,
    width: 32,
    textAlign: 'center',
  },
  actionButtonText: {
    flex: 1,
    fontSize: 16,
    color: '#1a202c',
    fontWeight: '500',
    marginLeft: 12,
  },
  logoutText: {
    color: '#ef4444',
  },
  actionButtonArrow: {
    fontSize: 18,
    color: '#9ca3af',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6b7280',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomPadding: {
    height: 40,
  },
});

export default ProfileScreen;
