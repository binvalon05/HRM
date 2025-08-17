import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiService from '../services/apiService';

const AddEmployeeScreen = ({ navigation, route }) => {
  const { employee = null } = route.params || {};
  const isEditing = employee !== null;

  const [formData, setFormData] = useState({
    fullName: '',
    dob: '',
    gender: 'Nam',
    phone: '',
    email: '',
    address: '',
    hireDate: '',
    departmentId: '',
    departmentName: '',
  });

  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadDepartments();
    if (isEditing) {
      setFormData({
        fullName: employee.fullName || '',
        dob: employee.dob || '',
        gender: employee.gender || 'Nam',
        phone: employee.phone || '',
        email: employee.email || '',
        address: employee.address || '',
        hireDate: employee.hireDate || '',
        departmentId: employee.departmentId || '',
        departmentName: employee.departmentName || '',
      });
    }
  }, []);

  const loadDepartments = async () => {
    try {
      const storedDepartments = await AsyncStorage.getItem('departments');
      if (storedDepartments) {
        setDepartments(JSON.parse(storedDepartments));
      }
    } catch (error) {
      console.error('Error loading departments:', error);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleDepartmentChange = (departmentId) => {
    const selectedDept = departments.find(dept => dept.id.toString() === departmentId.toString());
    setFormData(prev => ({
      ...prev,
      departmentId: departmentId,
      departmentName: selectedDept ? selectedDept.name : ''
    }));
  };

  const validateForm = () => {
    if (!formData.fullName.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập họ tên');
      return false;
    }
    if (!formData.phone.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập số điện thoại');
      return false;
    }
    if (!formData.email.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập email');
      return false;
    }
    if (!formData.departmentId) {
      Alert.alert('Lỗi', 'Vui lòng chọn phòng ban');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      // Chuẩn bị data theo format backend DTO
      const submitData = {
        fullName: formData.fullName.trim(),
        dob: formData.dob.trim() || '2000-01-01',
        gender: formData.gender,
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        address: formData.address.trim(),
        hireDate: formData.hireDate.trim() || new Date().toISOString().split('T')[0],
        departmentId: parseInt(formData.departmentId),
        departmentName: formData.departmentName
      };

      console.log('Submitting employee data:', submitData);

      let response;
      if (isEditing) {
        response = await apiService.updateEmployee(employee.employeeId, submitData);
      } else {
        response = await apiService.addEmployee(submitData);
      }

      Alert.alert(
        'Thành công', 
        isEditing ? 'Cập nhật nhân viên thành công!' : 'Thêm nhân viên thành công!',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack()
          }
        ]
      );
    } catch (error) {
      console.error('Error submitting employee:', error);
      Alert.alert(
        'Lỗi', 
        error.message || 'Có lỗi xảy ra khi lưu thông tin nhân viên'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.formContainer}>
        <Text style={styles.title}>
          {isEditing ? 'Sửa thông tin nhân viên' : 'Thêm nhân viên mới'}
        </Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Họ và tên *</Text>
          <TextInput
            style={styles.input}
            value={formData.fullName}
            onChangeText={(value) => handleInputChange('fullName', value)}
            placeholder="Nhập họ và tên"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Ngày sinh (YYYY-MM-DD)</Text>
          <TextInput
            style={styles.input}
            value={formData.dob}
            onChangeText={(value) => handleInputChange('dob', value)}
            placeholder="2000-01-01"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Giới tính *</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={formData.gender}
              onValueChange={(value) => handleInputChange('gender', value)}
              style={styles.picker}
            >
              <Picker.Item label="Nam" value="Nam" />
              <Picker.Item label="Nữ" value="Nữ" />
            </Picker>
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Số điện thoại *</Text>
          <TextInput
            style={styles.input}
            value={formData.phone}
            onChangeText={(value) => handleInputChange('phone', value)}
            placeholder="Nhập số điện thoại"
            keyboardType="phone-pad"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Email *</Text>
          <TextInput
            style={styles.input}
            value={formData.email}
            onChangeText={(value) => handleInputChange('email', value)}
            placeholder="Nhập email"
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Địa chỉ</Text>
          <TextInput
            style={styles.input}
            value={formData.address}
            onChangeText={(value) => handleInputChange('address', value)}
            placeholder="Nhập địa chỉ"
            multiline
            numberOfLines={3}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Ngày vào làm (YYYY-MM-DD)</Text>
          <TextInput
            style={styles.input}
            value={formData.hireDate}
            onChangeText={(value) => handleInputChange('hireDate', value)}
            placeholder="2024-01-01"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Phòng ban *</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={formData.departmentId}
              onValueChange={handleDepartmentChange}
              style={styles.picker}
            >
              <Picker.Item label="Chọn phòng ban" value="" />
              {departments.map((dept) => (
                <Picker.Item
                  key={dept.id}
                  label={dept.name}
                  value={dept.id.toString()}
                />
              ))}
            </Picker>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.submitButtonText}>
            {loading ? 'Đang xử lý...' : (isEditing ? 'Cập nhật' : 'Thêm nhân viên')}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  formContainer: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 30,
  },
  inputGroup: {
    marginBottom: 20,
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
  submitButton: {
    backgroundColor: '#007bff',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default AddEmployeeScreen;
