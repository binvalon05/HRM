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
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Picker } from '@react-native-picker/picker';
import apiService from '../services/apiService';

const PayrollManagementScreen = ({ navigation }) => {
  const [payrolls, setPayrolls] = useState([]);
  const [filteredPayrolls, setFilteredPayrolls] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedPayroll, setSelectedPayroll] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const [payrollForm, setPayrollForm] = useState({
    employeeId: '',
    employeeName: '',
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    basicSalary: '',
    bonus: '',
    deduction: '',
    overtime: '',
    workingDays: '',
    note: '',
  });

  const months = Array.from({ length: 12 }, (_, i) => ({
    label: `Tháng ${i + 1}`,
    value: i + 1
  }));

  const years = Array.from({ length: 5 }, (_, i) => ({
    label: (new Date().getFullYear() - 2 + i).toString(),
    value: new Date().getFullYear() - 2 + i
  }));

  // Auto refresh when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [selectedMonth, selectedYear])
  );

  useEffect(() => {
    // Filter payrolls based on search text
    if (searchText.trim() === '') {
      setFilteredPayrolls(payrolls);
    } else {
      const filtered = payrolls.filter(payroll =>
        payroll.employeeName?.toLowerCase().includes(searchText.toLowerCase()) ||
        payroll.department?.toLowerCase().includes(searchText.toLowerCase())
      );
      setFilteredPayrolls(filtered);
    }
  }, [searchText, payrolls]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load employees and payroll data
      const [employeesRes] = await Promise.all([
        apiService.getEmployees(),
      ]);

      const employeeData = employeesRes.data || employeesRes || [];
      setEmployees(employeeData);

      // Generate mock payroll data
      const mockPayrolls = employeeData.map((emp, index) => ({
        id: index + 1,
        employeeId: emp.employeeId || emp.id,
        employeeName: emp.fullName,
        department: emp.departmentName || 'IT',
        month: selectedMonth,
        year: selectedYear,
        basicSalary: 15000000 + (index * 1000000),
        bonus: Math.floor(Math.random() * 2000000),
        deduction: Math.floor(Math.random() * 500000),
        overtime: Math.floor(Math.random() * 1000000),
        workingDays: 22 + Math.floor(Math.random() * 3),
        totalSalary: 0,
        status: Math.random() > 0.3 ? 'PAID' : 'PENDING',
        paymentDate: Math.random() > 0.3 ? new Date().toISOString().split('T')[0] : null,
      }));

      // Calculate total salary
      mockPayrolls.forEach(payroll => {
        payroll.totalSalary = payroll.basicSalary + payroll.bonus + payroll.overtime - payroll.deduction;
      });

      setPayrolls(mockPayrolls);
      setFilteredPayrolls(mockPayrolls);

    } catch (error) {
      console.error('Error loading payroll data:', error);
      Alert.alert('Lỗi', 'Không thể tải dữ liệu bảng lương');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const openModal = (payroll = null) => {
    if (payroll) {
      setSelectedPayroll(payroll);
      setPayrollForm({
        employeeId: payroll.employeeId.toString(),
        employeeName: payroll.employeeName,
        month: payroll.month,
        year: payroll.year,
        basicSalary: payroll.basicSalary.toString(),
        bonus: payroll.bonus.toString(),
        deduction: payroll.deduction.toString(),
        overtime: payroll.overtime.toString(),
        workingDays: payroll.workingDays.toString(),
        note: payroll.note || '',
      });
    } else {
      setSelectedPayroll(null);
      setPayrollForm({
        employeeId: '',
        employeeName: '',
        month: selectedMonth,
        year: selectedYear,
        basicSalary: '',
        bonus: '0',
        deduction: '0',
        overtime: '0',
        workingDays: '22',
        note: '',
      });
    }
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedPayroll(null);
  };

  const handleInputChange = (field, value) => {
    setPayrollForm(prev => ({
      ...prev,
      [field]: value
    }));

    // Auto-fill employee name when selecting employee
    if (field === 'employeeId') {
      const selectedEmployee = employees.find(emp => 
        (emp.employeeId || emp.id).toString() === value
      );
      if (selectedEmployee) {
        setPayrollForm(prev => ({
          ...prev,
          employeeName: selectedEmployee.fullName
        }));
      }
    }
  };

  const validateForm = () => {
    if (!payrollForm.employeeId) {
      Alert.alert('Lỗi', 'Vui lòng chọn nhân viên');
      return false;
    }
    if (!payrollForm.basicSalary) {
      Alert.alert('Lỗi', 'Vui lòng nhập lương cơ bản');
      return false;
    }
    return true;
  };

  const calculateTotalSalary = () => {
    const basic = parseFloat(payrollForm.basicSalary) || 0;
    const bonus = parseFloat(payrollForm.bonus) || 0;
    const overtime = parseFloat(payrollForm.overtime) || 0;
    const deduction = parseFloat(payrollForm.deduction) || 0;
    return basic + bonus + overtime - deduction;
  };

  const handleSubmit = () => {
    if (!validateForm()) return;

    const totalSalary = calculateTotalSalary();

    Alert.alert(
      'Xác nhận',
      `Tổng lương: ${formatCurrency(totalSalary)}\n${selectedPayroll ? 'Cập nhật' : 'Tạo'} bảng lương?`,
      [
        { text: 'Hủy', style: 'cancel' },
        { 
          text: 'OK', 
          onPress: () => {
            Alert.alert(
              'Thành công',
              selectedPayroll ? 'Cập nhật bảng lương thành công!' : 'Tạo bảng lương thành công!'
            );
            closeModal();
            loadData();
          }
        }
      ]
    );
  };

  const handlePayment = (payroll) => {
    Alert.alert(
      'Xác nhận thanh toán',
      `Thanh toán lương cho ${payroll.employeeName}?\nSố tiền: ${formatCurrency(payroll.totalSalary)}`,
      [
        { text: 'Hủy', style: 'cancel' },
        { 
          text: 'Thanh toán', 
          onPress: () => {
            Alert.alert('Thành công', 'Thanh toán lương thành công!');
            loadData();
          }
        }
      ]
    );
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  const getStatusColor = (status) => {
    return status === 'PAID' ? '#28a745' : '#ffc107';
  };

  const getStatusText = (status) => {
    return status === 'PAID' ? 'Đã trả' : 'Chưa trả';
  };

  const renderPayroll = ({ item }) => (
    <View style={styles.payrollCard}>
      <View style={styles.payrollHeader}>
        <View style={styles.employeeInfo}>
          <Text style={styles.employeeName}>{item.employeeName}</Text>
          <Text style={styles.department}>{item.department}</Text>
          <Text style={styles.period}>Tháng {item.month}/{item.year}</Text>
        </View>
        <View style={[styles.statusTag, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
        </View>
      </View>
      
      <View style={styles.salaryInfo}>
        <View style={styles.salaryRow}>
          <Text style={styles.salaryLabel}>Lương cơ bản:</Text>
          <Text style={styles.salaryValue}>{formatCurrency(item.basicSalary)}</Text>
        </View>
        <View style={styles.salaryRow}>
          <Text style={styles.salaryLabel}>Thưởng:</Text>
          <Text style={[styles.salaryValue, { color: '#28a745' }]}>+{formatCurrency(item.bonus)}</Text>
        </View>
        <View style={styles.salaryRow}>
          <Text style={styles.salaryLabel}>Tăng ca:</Text>
          <Text style={[styles.salaryValue, { color: '#28a745' }]}>+{formatCurrency(item.overtime)}</Text>
        </View>
        <View style={styles.salaryRow}>
          <Text style={styles.salaryLabel}>Khấu trừ:</Text>
          <Text style={[styles.salaryValue, { color: '#dc3545' }]}>-{formatCurrency(item.deduction)}</Text>
        </View>
        <View style={[styles.salaryRow, styles.totalRow]}>
          <Text style={styles.totalLabel}>Tổng lương:</Text>
          <Text style={styles.totalValue}>{formatCurrency(item.totalSalary)}</Text>
        </View>
      </View>
      
      <View style={styles.payrollActions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.editButton]}
          onPress={() => openModal(item)}
        >
          <Text style={styles.actionButtonText}>Sửa</Text>
        </TouchableOpacity>
        
        {item.status === 'PENDING' && (
          <TouchableOpacity
            style={[styles.actionButton, styles.payButton]}
            onPress={() => handlePayment(item)}
          >
            <Text style={styles.actionButtonText}>Thanh toán</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007bff" />
        <Text style={styles.loadingText}>Đang tải bảng lương...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Quản lý bảng lương</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => openModal()}
        >
          <Text style={styles.addButtonText}>+ Tạo</Text>
        </TouchableOpacity>
      </View>

      {/* Filters */}
      <View style={styles.filtersContainer}>
        <View style={styles.filterRow}>
          <View style={styles.filterItem}>
            <Text style={styles.filterLabel}>Tháng:</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={selectedMonth}
                onValueChange={setSelectedMonth}
                style={styles.picker}
              >
                {months.map((month) => (
                  <Picker.Item key={month.value} label={month.label} value={month.value} />
                ))}
              </Picker>
            </View>
          </View>
          
          <View style={styles.filterItem}>
            <Text style={styles.filterLabel}>Năm:</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={selectedYear}
                onValueChange={setSelectedYear}
                style={styles.picker}
              >
                {years.map((year) => (
                  <Picker.Item key={year.value} label={year.label} value={year.value} />
                ))}
              </Picker>
            </View>
          </View>
        </View>

        <TextInput
          style={styles.searchInput}
          placeholder="Tìm kiếm theo tên nhân viên..."
          value={searchText}
          onChangeText={setSearchText}
        />
      </View>

      {/* Payroll List */}
      <FlatList
        data={filteredPayrolls}
        renderItem={renderPayroll}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        style={styles.list}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Chưa có bảng lương nào</Text>
        }
      />

      {/* Payroll Form Modal */}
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
                {selectedPayroll ? 'Sửa bảng lương' : 'Tạo bảng lương mới'}
              </Text>
              <TouchableOpacity onPress={closeModal}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.formContainer}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Nhân viên *</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={payrollForm.employeeId}
                    onValueChange={(value) => handleInputChange('employeeId', value)}
                    style={styles.picker}
                  >
                    <Picker.Item label="Chọn nhân viên" value="" />
                    {employees.map((emp) => (
                      <Picker.Item
                        key={emp.employeeId || emp.id}
                        label={emp.fullName}
                        value={(emp.employeeId || emp.id).toString()}
                      />
                    ))}
                  </Picker>
                </View>
              </View>

              <View style={styles.rowContainer}>
                <View style={styles.halfWidth}>
                  <Text style={styles.label}>Tháng</Text>
                  <View style={styles.pickerContainer}>
                    <Picker
                      selectedValue={payrollForm.month}
                      onValueChange={(value) => handleInputChange('month', value)}
                      style={styles.picker}
                    >
                      {months.map((month) => (
                        <Picker.Item key={month.value} label={month.label} value={month.value} />
                      ))}
                    </Picker>
                  </View>
                </View>
                
                <View style={styles.halfWidth}>
                  <Text style={styles.label}>Năm</Text>
                  <View style={styles.pickerContainer}>
                    <Picker
                      selectedValue={payrollForm.year}
                      onValueChange={(value) => handleInputChange('year', value)}
                      style={styles.picker}
                    >
                      {years.map((year) => (
                        <Picker.Item key={year.value} label={year.label} value={year.value} />
                      ))}
                    </Picker>
                  </View>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Lương cơ bản *</Text>
                <TextInput
                  style={styles.input}
                  value={payrollForm.basicSalary}
                  onChangeText={(value) => handleInputChange('basicSalary', value)}
                  placeholder="Nhập lương cơ bản"
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.rowContainer}>
                <View style={styles.halfWidth}>
                  <Text style={styles.label}>Thưởng</Text>
                  <TextInput
                    style={styles.input}
                    value={payrollForm.bonus}
                    onChangeText={(value) => handleInputChange('bonus', value)}
                    placeholder="0"
                    keyboardType="numeric"
                  />
                </View>
                
                <View style={styles.halfWidth}>
                  <Text style={styles.label}>Tăng ca</Text>
                  <TextInput
                    style={styles.input}
                    value={payrollForm.overtime}
                    onChangeText={(value) => handleInputChange('overtime', value)}
                    placeholder="0"
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <View style={styles.rowContainer}>
                <View style={styles.halfWidth}>
                  <Text style={styles.label}>Khấu trừ</Text>
                  <TextInput
                    style={styles.input}
                    value={payrollForm.deduction}
                    onChangeText={(value) => handleInputChange('deduction', value)}
                    placeholder="0"
                    keyboardType="numeric"
                  />
                </View>
                
                <View style={styles.halfWidth}>
                  <Text style={styles.label}>Ngày công</Text>
                  <TextInput
                    style={styles.input}
                    value={payrollForm.workingDays}
                    onChangeText={(value) => handleInputChange('workingDays', value)}
                    placeholder="22"
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <View style={styles.totalContainer}>
                <Text style={styles.totalLabel}>Tổng lương: </Text>
                <Text style={styles.totalValue}>{formatCurrency(calculateTotalSalary())}</Text>
              </View>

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
                    {selectedPayroll ? 'Cập nhật' : 'Tạo mới'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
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
  filtersContainer: {
    padding: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  filterItem: {
    flex: 1,
    marginHorizontal: 5,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  picker: {
    height: 40,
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
  payrollCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  payrollHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  employeeInfo: {
    flex: 1,
  },
  employeeName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  department: {
    fontSize: 14,
    color: '#666',
    marginBottom: 3,
  },
  period: {
    fontSize: 12,
    color: '#999',
  },
  statusTag: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  salaryInfo: {
    marginBottom: 15,
  },
  salaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  salaryLabel: {
    fontSize: 14,
    color: '#666',
  },
  salaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 10,
    marginTop: 10,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  totalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007bff',
  },
  payrollActions: {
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
  payButton: {
    backgroundColor: '#007bff',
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
    width: '95%',
    maxHeight: '90%',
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
    maxHeight: '80%',
  },
  inputGroup: {
    marginBottom: 15,
  },
  rowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  halfWidth: {
    width: '48%',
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
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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

export default PayrollManagementScreen;
