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
  ScrollView,
  SafeAreaView, // Thêm dòng này
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Picker } from '@react-native-picker/picker';
import apiService from '../services/apiService';

const ContractManagementScreen = ({ navigation }) => {
  const [contracts, setContracts] = useState([]);
  const [filteredContracts, setFilteredContracts] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedContract, setSelectedContract] = useState(null);

  const [contractForm, setContractForm] = useState({
    employeeId: '',
    employeeName: '',
    contractType: 'FULLTIME',
    startDate: '',
    endDate: '',
    salary: '',
    benefits: '',
    workingHours: '8',
    probationPeriod: '',
    status: 'ACTIVE',
    note: '',
  });

  const contractTypes = [
    { label: 'Toàn thời gian', value: 'FULLTIME' },
    { label: 'Bán thời gian', value: 'PARTTIME' },
    { label: 'Thử việc', value: 'PROBATION' },
    { label: 'Thực tập', value: 'INTERNSHIP' },
    { label: 'Hợp đồng theo dự án', value: 'PROJECT' },
  ];

  const contractStatuses = [
    { label: 'Đang hiệu lực', value: 'ACTIVE' },
    { label: 'Hết hạn', value: 'EXPIRED' },
    { label: 'Đã hủy', value: 'CANCELLED' },
    { label: 'Chờ ký', value: 'PENDING' },
  ];

  // Auto refresh when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [])
  );

  useEffect(() => {
    // Filter contracts based on search text
    if (searchText.trim() === '') {
      setFilteredContracts(contracts);
    } else {
      const filtered = contracts.filter(contract =>
        contract.employeeName?.toLowerCase().includes(searchText.toLowerCase()) ||
        contract.contractType?.toLowerCase().includes(searchText.toLowerCase()) ||
        contract.status?.toLowerCase().includes(searchText.toLowerCase())
      );
      setFilteredContracts(filtered);
    }
  }, [searchText, contracts]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load employees
      const employeesRes = await apiService.getEmployees();
      const employeeData = employeesRes.data || employeesRes || [];
      setEmployees(employeeData);

      // Generate mock contract data
      const mockContracts = employeeData.map((emp, index) => {
        const contractTypes = ['FULLTIME', 'PARTTIME', 'PROBATION', 'INTERNSHIP'];
        const statuses = ['ACTIVE', 'EXPIRED', 'PENDING'];
        const randomType = contractTypes[Math.floor(Math.random() * contractTypes.length)];
        const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
        
        const startDate = new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1);
        const endDate = new Date(startDate);
        endDate.setFullYear(endDate.getFullYear() + 1);

        return {
          id: index + 1,
          employeeId: emp.employeeId || emp.id,
          employeeName: emp.fullName,
          department: emp.departmentName || 'IT',
          contractType: randomType,
          startDate: startDate.toISOString().split('T')[0],
          endDate: endDate.toISOString().split('T')[0],
          salary: 15000000 + (index * 1000000),
          benefits: 'Bảo hiểm y tế, Bảo hiểm xã hội, Phép năm 12 ngày',
          workingHours: '8',
          probationPeriod: randomType === 'PROBATION' ? '2 tháng' : '',
          status: randomStatus,
          signedDate: startDate.toISOString().split('T')[0],
          note: `Hợp đồng ${randomType.toLowerCase()} cho ${emp.fullName}`,
        };
      });

      setContracts(mockContracts);
      setFilteredContracts(mockContracts);

    } catch (error) {
      console.error('Error loading contract data:', error);
      Alert.alert('Lỗi', 'Không thể tải dữ liệu hợp đồng');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const openModal = (contract = null) => {
    if (contract) {
      setSelectedContract(contract);
      setContractForm({
        employeeId: contract.employeeId.toString(),
        employeeName: contract.employeeName,
        contractType: contract.contractType,
        startDate: contract.startDate,
        endDate: contract.endDate,
        salary: contract.salary.toString(),
        benefits: contract.benefits,
        workingHours: contract.workingHours,
        probationPeriod: contract.probationPeriod || '',
        status: contract.status,
        note: contract.note || '',
      });
    } else {
      setSelectedContract(null);
      const today = new Date().toISOString().split('T')[0];
      const oneYearLater = new Date();
      oneYearLater.setFullYear(oneYearLater.getFullYear() + 1);
      
      setContractForm({
        employeeId: '',
        employeeName: '',
        contractType: 'FULLTIME',
        startDate: today,
        endDate: oneYearLater.toISOString().split('T')[0],
        salary: '',
        benefits: 'Bảo hiểm y tế, Bảo hiểm xã hội, Phép năm 12 ngày',
        workingHours: '8',
        probationPeriod: '',
        status: 'ACTIVE',
        note: '',
      });
    }
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedContract(null);
  };

  const handleInputChange = (field, value) => {
    setContractForm(prev => ({
      ...prev,
      [field]: value
    }));

    // Auto-fill employee name when selecting employee
    if (field === 'employeeId') {
      const selectedEmployee = employees.find(emp => 
        (emp.employeeId || emp.id).toString() === value
      );
      if (selectedEmployee) {
        setContractForm(prev => ({
          ...prev,
          employeeName: selectedEmployee.fullName
        }));
      }
    }
  };

  const validateForm = () => {
    if (!contractForm.employeeId) {
      Alert.alert('Lỗi', 'Vui lòng chọn nhân viên');
      return false;
    }
    if (!contractForm.startDate) {
      Alert.alert('Lỗi', 'Vui lòng nhập ngày bắt đầu');
      return false;
    }
    if (!contractForm.salary) {
      Alert.alert('Lỗi', 'Vui lòng nhập mức lương');
      return false;
    }
    
    // Validate dates
    const startDate = new Date(contractForm.startDate);
    const endDate = new Date(contractForm.endDate);
    if (endDate <= startDate) {
      Alert.alert('Lỗi', 'Ngày kết thúc phải sau ngày bắt đầu');
      return false;
    }
    
    return true;
  };

  const handleSubmit = () => {
    if (!validateForm()) return;

    Alert.alert(
      'Xác nhận',
      selectedContract ? 'Cập nhật hợp đồng?' : 'Tạo hợp đồng mới?',
      [
        { text: 'Hủy', style: 'cancel' },
        { 
          text: 'OK', 
          onPress: () => {
            Alert.alert(
              'Thành công',
              selectedContract ? 'Cập nhật hợp đồng thành công!' : 'Tạo hợp đồng thành công!'
            );
            closeModal();
            loadData();
          }
        }
      ]
    );
  };

  const handleDelete = (contract) => {
    Alert.alert(
      'Xác nhận xóa',
      `Bạn có chắc muốn xóa hợp đồng của "${contract.employeeName}"?`,
      [
        { text: 'Hủy', style: 'cancel' },
        { 
          text: 'Xóa', 
          style: 'destructive',
          onPress: () => {
            Alert.alert('Thành công', 'Xóa hợp đồng thành công!');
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
    const colors = {
      ACTIVE: '#28a745',
      EXPIRED: '#dc3545',
      CANCELLED: '#6c757d',
      PENDING: '#ffc107',
    };
    return colors[status] || '#6c757d';
  };

  const getStatusText = (status) => {
    const texts = {
      ACTIVE: 'Đang hiệu lực',
      EXPIRED: 'Hết hạn',
      CANCELLED: 'Đã hủy',
      PENDING: 'Chờ ký',
    };
    return texts[status] || status;
  };

  const getContractTypeText = (type) => {
    const texts = {
      FULLTIME: 'Toàn thời gian',
      PARTTIME: 'Bán thời gian',
      PROBATION: 'Thử việc',
      INTERNSHIP: 'Thực tập',
      PROJECT: 'Theo dự án',
    };
    return texts[type] || type;
  };

  const renderContract = ({ item }) => (
    <View style={styles.contractCard}>
      <View style={styles.contractHeader}>
        <View style={styles.employeeInfo}>
          <Text style={styles.employeeName}>{item.employeeName}</Text>
          <Text style={styles.department}>{item.department}</Text>
          <Text style={styles.contractType}>{getContractTypeText(item.contractType)}</Text>
        </View>
        <View style={[styles.statusTag, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
        </View>
      </View>
      
      <View style={styles.contractInfo}>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Thời hạn:</Text>
          <Text style={styles.infoValue}>
            {item.startDate} → {item.endDate}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Mức lương:</Text>
          <Text style={styles.salaryValue}>{formatCurrency(item.salary)}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Giờ làm việc:</Text>
          <Text style={styles.infoValue}>{item.workingHours} giờ/ngày</Text>
        </View>
        {item.probationPeriod && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Thời gian thử việc:</Text>
            <Text style={styles.infoValue}>{item.probationPeriod}</Text>
          </View>
        )}
      </View>
      
      <View style={styles.contractActions}>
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
        
        <TouchableOpacity
          style={[styles.actionButton, styles.viewButton]}
          onPress={() => Alert.alert('Thông báo', 'Tính năng xem chi tiết đang phát triển')}
        >
          <Text style={styles.actionButtonText}>Chi tiết</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007bff" />
          <Text style={styles.loadingText}>Đang tải danh sách hợp đồng...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Quản lý hợp đồng</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => openModal()}
          >
            <Text style={styles.addButtonText}>+ Tạo</Text>
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm kiếm theo tên, loại hợp đồng, trạng thái..."
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>

        {/* Contract List */}
        <FlatList
          data={filteredContracts}
          renderItem={renderContract}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          style={styles.list}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Chưa có hợp đồng nào</Text>
          }
        />

        {/* Contract Form Modal */}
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
                  {selectedContract ? 'Sửa hợp đồng' : 'Tạo hợp đồng mới'}
                </Text>
                <TouchableOpacity onPress={closeModal}>
                  <Text style={styles.closeButton}>✕</Text>
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.formScrollView}>
                <View style={styles.formContainer}>
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Nhân viên *</Text>
                    <View style={styles.pickerContainer}>
                      <Picker
                        selectedValue={contractForm.employeeId}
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

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Loại hợp đồng *</Text>
                    <View style={styles.pickerContainer}>
                      <Picker
                        selectedValue={contractForm.contractType}
                        onValueChange={(value) => handleInputChange('contractType', value)}
                        style={styles.picker}
                      >
                        {contractTypes.map((type) => (
                          <Picker.Item key={type.value} label={type.label} value={type.value} />
                        ))}
                      </Picker>
                    </View>
                  </View>

                  <View style={styles.rowContainer}>
                    <View style={styles.halfWidth}>
                      <Text style={styles.label}>Ngày bắt đầu *</Text>
                      <TextInput
                        style={styles.input}
                        value={contractForm.startDate}
                        onChangeText={(value) => handleInputChange('startDate', value)}
                        placeholder="YYYY-MM-DD"
                      />
                    </View>
                    
                    <View style={styles.halfWidth}>
                      <Text style={styles.label}>Ngày kết thúc</Text>
                      <TextInput
                        style={styles.input}
                        value={contractForm.endDate}
                        onChangeText={(value) => handleInputChange('endDate', value)}
                        placeholder="YYYY-MM-DD"
                      />
                    </View>
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Mức lương (VND) *</Text>
                    <TextInput
                      style={styles.input}
                      value={contractForm.salary}
                      onChangeText={(value) => handleInputChange('salary', value)}
                      placeholder="Nhập mức lương"
                      keyboardType="numeric"
                    />
                  </View>

                  <View style={styles.rowContainer}>
                    <View style={styles.halfWidth}>
                      <Text style={styles.label}>Giờ làm việc/ngày</Text>
                      <TextInput
                        style={styles.input}
                        value={contractForm.workingHours}
                        onChangeText={(value) => handleInputChange('workingHours', value)}
                        placeholder="8"
                        keyboardType="numeric"
                      />
                    </View>
                    
                    <View style={styles.halfWidth}>
                      <Text style={styles.label}>Thời gian thử việc</Text>
                      <TextInput
                        style={styles.input}
                        value={contractForm.probationPeriod}
                        onChangeText={(value) => handleInputChange('probationPeriod', value)}
                        placeholder="2 tháng"
                      />
                    </View>
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Trạng thái</Text>
                    <View style={styles.pickerContainer}>
                      <Picker
                        selectedValue={contractForm.status}
                        onValueChange={(value) => handleInputChange('status', value)}
                        style={styles.picker}
                      >
                        {contractStatuses.map((status) => (
                          <Picker.Item key={status.value} label={status.label} value={status.value} />
                        ))}
                      </Picker>
                    </View>
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Phúc lợi</Text>
                    <TextInput
                      style={[styles.input, styles.textArea]}
                      value={contractForm.benefits}
                      onChangeText={(value) => handleInputChange('benefits', value)}
                      placeholder="Nhập các phúc lợi..."
                      multiline
                      numberOfLines={3}
                    />
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Ghi chú</Text>
                    <TextInput
                      style={[styles.input, styles.textArea]}
                      value={contractForm.note}
                      onChangeText={(value) => handleInputChange('note', value)}
                      placeholder="Nhập ghi chú..."
                      multiline
                      numberOfLines={3}
                    />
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
                        {selectedContract ? 'Cập nhật' : 'Tạo mới'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>
      </View>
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
  contractCard: {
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
  contractHeader: {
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
  contractType: {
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
  contractInfo: {
    marginBottom: 15,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    textAlign: 'right',
  },
  salaryValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#007bff',
    flex: 1,
    textAlign: 'right',
  },
  contractActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 5,
    marginLeft: 8,
  },
  editButton: {
    backgroundColor: '#28a745',
  },
  deleteButton: {
    backgroundColor: '#dc3545',
  },
  viewButton: {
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
    maxHeight: '95%',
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
  formScrollView: {
    maxHeight: '85%',
  },
  formContainer: {
    padding: 20,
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
  textArea: {
    height: 80,
    textAlignVertical: 'top',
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

export default ContractManagementScreen;
