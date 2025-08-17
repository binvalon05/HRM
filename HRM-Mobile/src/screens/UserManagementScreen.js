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
  ActivityIndicator,
  Modal,
  SafeAreaView, // Thêm dòng này
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Picker } from '@react-native-picker/picker';
import apiService from '../services/apiService';

const UserManagementScreen = ({ navigation }) => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [editMode, setEditMode] = useState(false);

  const [userForm, setUserForm] = useState({
    username: '',
    email: '',
    role: 'EMPLOYEE',
    password: '',
    confirmPassword: '',
  });

  const roles = [
    { label: 'Admin', value: 'ADMIN' },
    { label: 'HR', value: 'HR' },
    { label: 'Manager', value: 'MANAGER' },
    { label: 'Accountant', value: 'ACCOUNTANT' },
    { label: 'Employee', value: 'EMPLOYEE' },
  ];

  // Auto refresh when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      loadUsers();
    }, [])
  );

  useEffect(() => {
    // Filter users based on search text
    if (searchText.trim() === '') {
      setFilteredUsers(users);
    } else {
      const filtered = users.filter(user =>
        user.username?.toLowerCase().includes(searchText.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchText.toLowerCase()) ||
        user.role?.toLowerCase().includes(searchText.toLowerCase())
      );
      setFilteredUsers(filtered);
    }
  }, [searchText, users]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await apiService.getAllUsers();
      
      if (response.data && Array.isArray(response.data)) {
        setUsers(response.data);
        setFilteredUsers(response.data);
      } else if (Array.isArray(response)) {
        setUsers(response);
        setFilteredUsers(response);
      } else {
        // Mock data if API not available
        const mockUsers = [
          { id: 1, username: 'admin', email: 'admin@hrm.com', role: 'ADMIN', status: 'ACTIVE' },
          { id: 2, username: 'hr_user', email: 'hr@hrm.com', role: 'HR', status: 'ACTIVE' },
          { id: 3, username: 'manager1', email: 'manager@hrm.com', role: 'MANAGER', status: 'ACTIVE' },
          { id: 4, username: 'accountant1', email: 'accountant@hrm.com', role: 'ACCOUNTANT', status: 'ACTIVE' },
        ];
        setUsers(mockUsers);
        setFilteredUsers(mockUsers);
      }
    } catch (error) {
      console.error('Error loading users:', error);
      // Use mock data on error
      const mockUsers = [
        { id: 1, username: 'admin', email: 'admin@hrm.com', role: 'ADMIN', status: 'ACTIVE' },
        { id: 2, username: 'hr_user', email: 'hr@hrm.com', role: 'HR', status: 'ACTIVE' },
      ];
      setUsers(mockUsers);
      setFilteredUsers(mockUsers);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadUsers();
  };

  const openModal = (user = null) => {
    if (user) {
      setSelectedUser(user);
      setUserForm({
        username: user.username,
        email: user.email,
        role: user.role,
        password: '',
        confirmPassword: '',
      });
      setEditMode(true);
    } else {
      setSelectedUser(null);
      setUserForm({
        username: '',
        email: '',
        role: 'EMPLOYEE',
        password: '',
        confirmPassword: '',
      });
      setEditMode(false);
    }
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedUser(null);
    setUserForm({
      username: '',
      email: '',
      role: 'EMPLOYEE',
      password: '',
      confirmPassword: '',
    });
  };

  const handleInputChange = (field, value) => {
    setUserForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateForm = () => {
    if (!userForm.username.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên đăng nhập');
      return false;
    }
    if (!userForm.email.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập email');
      return false;
    }
    if (!editMode && !userForm.password) {
      Alert.alert('Lỗi', 'Vui lòng nhập mật khẩu');
      return false;
    }
    if (!editMode && userForm.password !== userForm.confirmPassword) {
      Alert.alert('Lỗi', 'Mật khẩu xác nhận không khớp');
      return false;
    }
    return true;
  };

  const handleSubmit = () => {
    if (!validateForm()) return;

    Alert.alert(
      'Xác nhận',
      editMode ? 'Bạn có chắc muốn cập nhật người dùng này?' : 'Bạn có chắc muốn tạo người dùng mới?',
      [
        { text: 'Hủy', style: 'cancel' },
        { 
          text: 'OK', 
          onPress: () => {
            // Mock successful operation
            Alert.alert(
              'Thành công',
              editMode ? 'Cập nhật người dùng thành công!' : 'Tạo người dùng thành công!'
            );
            closeModal();
            loadUsers();
          }
        }
      ]
    );
  };

  const handleDelete = (user) => {
    Alert.alert(
      'Xác nhận xóa',
      `Bạn có chắc muốn xóa người dùng "${user.username}"?`,
      [
        { text: 'Hủy', style: 'cancel' },
        { 
          text: 'Xóa', 
          style: 'destructive',
          onPress: () => {
            // Mock delete operation
            Alert.alert('Thành công', 'Xóa người dùng thành công!');
            loadUsers();
          }
        }
      ]
    );
  };

  const getRoleColor = (role) => {
    const colors = {
      ADMIN: '#dc3545',
      HR: '#007bff',
      MANAGER: '#28a745',
      ACCOUNTANT: '#ffc107',
      EMPLOYEE: '#6c757d',
    };
    return colors[role] || '#6c757d';
  };

  const getRoleLabel = (role) => {
    const labels = {
      ADMIN: 'Admin',
      HR: 'HR',
      MANAGER: 'Manager',
      ACCOUNTANT: 'Accountant',
      EMPLOYEE: 'Employee',
    };
    return labels[role] || role;
  };

  const renderUser = ({ item }) => (
    <View style={styles.userCard}>
      <View style={styles.userHeader}>
        <View style={styles.userInfo}>
          <Text style={styles.username}>{item.username}</Text>
          <Text style={styles.email}>{item.email}</Text>
        </View>
        <View style={[styles.roleTag, { backgroundColor: getRoleColor(item.role) }]}>
          <Text style={styles.roleText}>{getRoleLabel(item.role)}</Text>
        </View>
      </View>
      
      <View style={styles.userActions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.editButton]}
          onPress={() => openModal(item)}
        >
          <Text style={styles.actionButtonText}>Sửa</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handleDelete(item)}
        >
          <Text style={styles.actionButtonText}>Xóa</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007bff" />
        <Text style={styles.loadingText}>Đang tải danh sách người dùng...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Quản lý người dùng</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => openModal()}
          >
            <Text style={styles.addButtonText}>+ Thêm</Text>
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm kiếm theo tên, email, vai trò..."
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>

        {/* User List */}
        <FlatList
          data={filteredUsers}
          renderItem={renderUser}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          style={styles.list}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Không có người dùng nào</Text>
          }
        />
      </View>
      {/* User Form Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editMode ? 'Sửa người dùng' : 'Thêm người dùng mới'}
              </Text>
              <TouchableOpacity onPress={closeModal}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.formContainer}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Tên đăng nhập *</Text>
                <TextInput
                  style={styles.input}
                  value={userForm.username}
                  onChangeText={(value) => handleInputChange('username', value)}
                  placeholder="Nhập tên đăng nhập"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Email *</Text>
                <TextInput
                  style={styles.input}
                  value={userForm.email}
                  onChangeText={(value) => handleInputChange('email', value)}
                  placeholder="Nhập email"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Vai trò *</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={userForm.role}
                    onValueChange={(value) => handleInputChange('role', value)}
                    style={styles.picker}
                  >
                    {roles.map((role) => (
                      <Picker.Item key={role.value} label={role.label} value={role.value} />
                    ))}
                  </Picker>
                </View>
              </View>

              {!editMode && (
                <>
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Mật khẩu *</Text>
                    <TextInput
                      style={styles.input}
                      value={userForm.password}
                      onChangeText={(value) => handleInputChange('password', value)}
                      placeholder="Nhập mật khẩu"
                      secureTextEntry
                    />
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Xác nhận mật khẩu *</Text>
                    <TextInput
                      style={styles.input}
                      value={userForm.confirmPassword}
                      onChangeText={(value) => handleInputChange('confirmPassword', value)}
                      placeholder="Nhập lại mật khẩu"
                      secureTextEntry
                    />
                  </View>
                </>
              )}

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={closeModal}
                >
                  <Text style={styles.cancelButtonText}>Hủy</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.modalButton, styles.submitButton]}
                  onPress={handleSubmit}
                >
                  <Text style={styles.submitButtonText}>
                    {editMode ? 'Cập nhật' : 'Tạo mới'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  addButton: {
    backgroundColor: '#007bff',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 5,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  searchContainer: {
    padding: 15,
    backgroundColor: '#fff',
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f8f9fa',
  },
  list: {
    flex: 1,
    padding: 15,
  },
  userCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  userHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  userInfo: {
    flex: 1,
  },
  username: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  email: {
    fontSize: 14,
    color: '#666',
  },
  roleTag: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  roleText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  userActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  actionButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 5,
    marginLeft: 10,
  },
  editButton: {
    backgroundColor: '#28a745',
  },
  deleteButton: {
    backgroundColor: '#dc3545',
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    fontSize: 16,
    marginTop: 50,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderRadius: 10,
    width: '90%',
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    fontSize: 20,
    color: '#666',
  },
  formContainer: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 15,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  picker: {
    height: 50,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: '#6c757d',
  },
  submitButton: {
    backgroundColor: '#007bff',
  },
  cancelButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  submitButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default UserManagementScreen;
