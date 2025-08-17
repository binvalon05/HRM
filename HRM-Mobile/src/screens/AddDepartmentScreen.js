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
  Platform
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../utils/AuthContext';
import { ROLES } from '../constants/api';

const AddDepartmentScreen = ({ navigation, route }) => {
  const { user } = useAuth();
  const { department: editDepartment } = route.params || {};
  const isEditing = !!editDepartment;

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    managerName: '',
    budget: '',
    location: '',
    status: 'ACTIVE'
  });

  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEditing && editDepartment) {
      populateFormData();
    }
  }, [isEditing, editDepartment]);

  const populateFormData = () => {
    setFormData({
      name: editDepartment.name || '',
      description: editDepartment.description || '',
      managerName: editDepartment.managerName || '',
      budget: editDepartment.budget?.toString() || '',
      location: editDepartment.location || '',
      status: editDepartment.status || 'ACTIVE'
    });
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: null
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Tên phòng ban không được để trống';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Mô tả không được để trống';
    }

    if (!formData.managerName.trim()) {
      newErrors.managerName = 'Tên trưởng phòng không được để trống';
    }

    if (!formData.budget.trim()) {
      newErrors.budget = 'Ngân sách không được để trống';
    } else {
      const budgetNumber = parseFloat(formData.budget);
      if (isNaN(budgetNumber) || budgetNumber < 0) {
        newErrors.budget = 'Ngân sách phải là số dương';
      }
    }

    if (!formData.location.trim()) {
      newErrors.location = 'Vị trí không được để trống';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      Alert.alert('Lỗi', 'Vui lòng kiểm tra lại thông tin đã nhập');
      return;
    }

    try {
      setIsLoading(true);

      // Get existing departments from AsyncStorage
      const storedDepartments = await AsyncStorage.getItem('departments');
      let departmentsList = storedDepartments ? JSON.parse(storedDepartments) : [];

      if (isEditing) {
        // Update existing department
        const updatedDepartment = {
          ...editDepartment,
          name: formData.name.trim(),
          description: formData.description.trim(),
          managerName: formData.managerName.trim(),
          budget: parseFloat(formData.budget),
          location: formData.location.trim(),
          status: formData.status
        };

        departmentsList = departmentsList.map(dept => 
          dept.id === editDepartment.id ? updatedDepartment : dept
        );

        console.log('Updating department:', updatedDepartment);
        
        Alert.alert(
          'Thành công',
          'Cập nhật thông tin phòng ban thành công',
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      } else {
        // Create new department
        const newDepartment = {
          id: Math.max(...departmentsList.map(d => d.id), 0) + 1,
          name: formData.name.trim(),
          description: formData.description.trim(),
          managerName: formData.managerName.trim(),
          budget: parseFloat(formData.budget),
          location: formData.location.trim(),
          status: formData.status,
          employeeCount: 0,
          createdDate: new Date().toISOString().split('T')[0]
        };

        departmentsList.push(newDepartment);
        console.log('Creating department:', newDepartment);
        
        Alert.alert(
          'Thành công',
          'Tạo phòng ban mới thành công',
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      }

      // Save updated list back to AsyncStorage
      await AsyncStorage.setItem('departments', JSON.stringify(departmentsList));

    } catch (error) {
      console.error('Error saving department:', error);
      Alert.alert(
        'Lỗi',
        isEditing ? 'Không thể cập nhật phòng ban' : 'Không thể tạo phòng ban mới'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const canManageDepartments = () => {
    return user?.role === ROLES.ADMIN || user?.role === ROLES.HR;
  };

  if (!canManageDepartments()) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Bạn không có quyền truy cập chức năng này</Text>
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
        <Text style={styles.headerTitle}>
          {isEditing ? 'Chỉnh sửa phòng ban' : 'Thêm phòng ban mới'}
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Form */}
        <View style={styles.form}>
          {/* Department Name */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Tên phòng ban <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, errors.name && styles.inputError]}
              value={formData.name}
              onChangeText={(value) => handleInputChange('name', value)}
              placeholder="Nhập tên phòng ban"
              placeholderTextColor="#9ca3af"
            />
            {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
          </View>

          {/* Description */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Mô tả <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, styles.textArea, errors.description && styles.inputError]}
              value={formData.description}
              onChangeText={(value) => handleInputChange('description', value)}
              placeholder="Nhập mô tả phòng ban"
              placeholderTextColor="#9ca3af"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
            {errors.description && <Text style={styles.errorText}>{errors.description}</Text>}
          </View>

          {/* Manager Name */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Trưởng phòng <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, errors.managerName && styles.inputError]}
              value={formData.managerName}
              onChangeText={(value) => handleInputChange('managerName', value)}
              placeholder="Nhập tên trưởng phòng"
              placeholderTextColor="#9ca3af"
            />
            {errors.managerName && <Text style={styles.errorText}>{errors.managerName}</Text>}
          </View>

          {/* Budget */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Ngân sách (VND) <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, errors.budget && styles.inputError]}
              value={formData.budget}
              onChangeText={(value) => handleInputChange('budget', value)}
              placeholder="Nhập ngân sách"
              placeholderTextColor="#9ca3af"
              keyboardType="numeric"
            />
            {errors.budget && <Text style={styles.errorText}>{errors.budget}</Text>}
          </View>

          {/* Location */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Vị trí <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, errors.location && styles.inputError]}
              value={formData.location}
              onChangeText={(value) => handleInputChange('location', value)}
              placeholder="Nhập vị trí (ví dụ: Tầng 5)"
              placeholderTextColor="#9ca3af"
            />
            {errors.location && <Text style={styles.errorText}>{errors.location}</Text>}
          </View>

          {/* Status */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Trạng thái</Text>
            <View style={styles.statusContainer}>
              <TouchableOpacity
                style={[
                  styles.statusOption,
                  formData.status === 'ACTIVE' && styles.statusOptionActive
                ]}
                onPress={() => handleInputChange('status', 'ACTIVE')}
              >
                <Text style={[
                  styles.statusOptionText,
                  formData.status === 'ACTIVE' && styles.statusOptionTextActive
                ]}>
                  Hoạt động
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.statusOption,
                  formData.status === 'INACTIVE' && styles.statusOptionActive
                ]}
                onPress={() => handleInputChange('status', 'INACTIVE')}
              >
                <Text style={[
                  styles.statusOptionText,
                  formData.status === 'INACTIVE' && styles.statusOptionTextActive
                ]}>
                  Không hoạt động
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, isLoading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.submitButtonText}>
              {isEditing ? 'Cập nhật phòng ban' : 'Tạo phòng ban'}
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fa',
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
  placeholder: {
    width: 50,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  form: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  required: {
    color: '#ef4444',
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1a202c',
    backgroundColor: '#ffffff',
  },
  inputError: {
    borderColor: '#ef4444',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  errorText: {
    color: '#ef4444',
    fontSize: 14,
    marginTop: 4,
  },
  statusContainer: {
    flexDirection: 'row',
    marginTop: 8,
  },
  statusOption: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginRight: 8,
    alignItems: 'center',
  },
  statusOptionActive: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  statusOptionText: {
    fontSize: 16,
    color: '#6b7280',
    fontWeight: '500',
  },
  statusOptionTextActive: {
    color: '#ffffff',
  },
  submitButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 40,
  },
  submitButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default AddDepartmentScreen;
