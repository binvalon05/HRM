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
  ScrollView
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useAuth } from '../utils/AuthContext';
import { ROLES } from '../constants/api';

const PayrollScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [payrolls, setPayrolls] = useState([]);
  const [filteredPayrolls, setFilteredPayrolls] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [summary, setSummary] = useState({
    totalEmployees: 0,
    totalSalary: 0,
    paidCount: 0,
    pendingCount: 0
  });

  useEffect(() => {
    loadPayrolls();
  }, [selectedMonth]);

  useEffect(() => {
    // Filter payrolls based on search text
    if (searchText.trim() === '') {
      setFilteredPayrolls(payrolls);
    } else {
      const filtered = payrolls.filter(payroll =>
        payroll.employeeName?.toLowerCase().includes(searchText.toLowerCase()) ||
        payroll.employeeId?.toString().includes(searchText) ||
        payroll.department?.toLowerCase().includes(searchText.toLowerCase())
      );
      setFilteredPayrolls(filtered);
    }
  }, [searchText, payrolls]);

  function getCurrentMonth() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }

  const loadPayrolls = async () => {
    try {
      setIsLoading(true);
      
      const currentMonth = getCurrentMonth();
      
      // Mock payroll data - sử dụng tháng hiện tại
      const mockPayrolls = [
        {
          id: 1,
          employeeId: 'EMP001',
          employeeName: 'Nguyễn Văn A',
          department: 'Phòng IT',
          position: 'Senior Developer',
          baseSalary: 20000000,
          overtime: 2000000,
          bonus: 1000000,
          allowance: 500000,
          deduction: 300000,
          tax: 1800000,
          netSalary: 21400000,
          paymentDate: '2025-08-30',
          status: 'PAID',
          month: currentMonth
        },
        {
          id: 2,
          employeeId: 'EMP002',
          employeeName: 'Trần Thị B',
          department: 'Phòng Nhân sự',
          position: 'HR Manager',
          baseSalary: 18000000,
          overtime: 1000000,
          bonus: 2000000,
          allowance: 800000,
          deduction: 200000,
          tax: 1600000,
          netSalary: 20000000,
          paymentDate: null,
          status: 'PENDING',
          month: currentMonth
        },
        {
          id: 3,
          employeeId: 'EMP003',
          employeeName: 'Lê Văn C',
          department: 'Phòng Kế toán',
          position: 'Accountant',
          baseSalary: 15000000,
          overtime: 500000,
          bonus: 800000,
          allowance: 400000,
          deduction: 100000,
          tax: 1200000,
          netSalary: 15400000,
          paymentDate: '2025-08-28',
          status: 'PAID',
          month: currentMonth
        },
        {
          id: 4,
          employeeId: 'EMP004',
          employeeName: 'Phạm Thị D',
          department: 'Phòng Marketing',
          position: 'Marketing Specialist',
          baseSalary: 12000000,
          overtime: 800000,
          bonus: 1200000,
          allowance: 300000,
          deduction: 150000,
          tax: 1000000,
          netSalary: 13150000,
          paymentDate: null,
          status: 'PENDING',
          month: currentMonth
        },
        {
          id: 5,
          employeeId: 'EMP005',
          employeeName: 'Hoàng Văn E',
          department: 'Phòng Kinh doanh',
          position: 'Sales Manager',
          baseSalary: 16000000,
          overtime: 1500000,
          bonus: 3000000,
          allowance: 600000,
          deduction: 250000,
          tax: 1500000,
          netSalary: 19350000,
          paymentDate: '2025-08-29',
          status: 'PAID',
          month: currentMonth
        },
        {
          id: 9,
          employeeId: 'EMP006',
          employeeName: 'Trần Thị F',
          department: 'Phòng Nhân sự',
          position: 'HR Manager',
          baseSalary: 19000000,
          overtime: 900000,
          bonus: 1600000,
          allowance: 900000,
          deduction: 300000,
          tax: 1600000,
          netSalary: 20310000,
          paymentDate: '2025-07-30',
          status: 'PAID',
          month: '2025-07'
        }
      ];
      
      // Thêm data cho tháng 7-2025 để test
      const lastMonthData = [
        {
          id: 6,
          employeeId: 'EMP001',
          employeeName: 'Nguyễn Văn A',
          department: 'Phòng IT',
          position: 'Senior Developer',
          baseSalary: 20000000,
          overtime: 1500000,
          bonus: 500000,
          allowance: 500000,
          deduction: 300000,
          tax: 1700000,
          netSalary: 20500000,
          paymentDate: '2025-07-30',
          status: 'PAID',
          month: '2025-07'
        },
        {
          id: 7,
          employeeId: 'EMP002',
          employeeName: 'Trần Thị B',
          department: 'Phòng Nhân sự',
          position: 'HR Manager',
          baseSalary: 18000000,
          overtime: 800000,
          bonus: 1500000,
          allowance: 800000,
          deduction: 200000,
          tax: 1590000,
          netSalary: 19310000,
          paymentDate: '2025-07-30',
          status: 'PAID',
          month: '2025-07'
        }
      ];
      
      // Combine all data
      const allMockData = [...mockPayrolls, ...lastMonthData];
      
      const filteredByMonth = allMockData.filter(p => p.month === selectedMonth);
      setPayrolls(filteredByMonth);
      setFilteredPayrolls(filteredByMonth);
      
      // Calculate summary
      const totalSalary = filteredByMonth.reduce((sum, p) => sum + p.netSalary, 0);
      const paidCount = filteredByMonth.filter(p => p.status === 'PAID').length;
      const pendingCount = filteredByMonth.filter(p => p.status === 'PENDING').length;
      
      setSummary({
        totalEmployees: filteredByMonth.length,
        totalSalary,
        paidCount,
        pendingCount
      });
    } catch (error) {
      console.error('Error loading payrolls:', error);
      Alert.alert('Lỗi', 'Không thể tải danh sách bảng lương');
      setPayrolls([]);
      setFilteredPayrolls([]);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadPayrolls();
  };

  const handlePayrollPress = (payroll) => {
    navigation.navigate('PayrollDetail', { 
      payrollId: payroll.id,
      payroll: payroll 
    });
  };

  const handleGeneratePayroll = () => {
    Alert.alert(
      'Tạo bảng lương',
      `Bạn có muốn tạo bảng lương cho tháng ${selectedMonth}?`,
      [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Tạo', onPress: generatePayroll }
      ]
    );
  };

  const generatePayroll = async () => {
    try {
      setIsLoading(true);
      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      Alert.alert('Thành công', 'Đã tạo bảng lương cho tháng ' + selectedMonth);
      loadPayrolls();
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tạo bảng lương');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBulkPayment = () => {
    const pendingPayrolls = filteredPayrolls.filter(p => p.status === 'PENDING');
    if (pendingPayrolls.length === 0) {
      Alert.alert('Thông báo', 'Không có bảng lương nào cần thanh toán');
      return;
    }

    Alert.alert(
      'Thanh toán hàng loạt',
      `Bạn có muốn thanh toán cho ${pendingPayrolls.length} nhân viên?`,
      [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Thanh toán', onPress: processBulkPayment }
      ]
    );
  };

  const processBulkPayment = async () => {
    try {
      setIsLoading(true);
      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      Alert.alert('Thành công', 'Đã thanh toán thành công');
      loadPayrolls();
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể thực hiện thanh toán');
    } finally {
      setIsLoading(false);
    }
  };

  const canManagePayroll = () => {
    return user?.role === ROLES.ADMIN || 
           user?.role === ROLES.ACCOUNTANT || 
           user?.role === ROLES.HR;
  };

  const renderPayroll = ({ item }) => (
    <TouchableOpacity
      style={styles.payrollItem}
      onPress={() => handlePayrollPress(item)}
    >
      <View style={styles.payrollHeader}>
        <View style={styles.employeeInfo}>
          <Text style={styles.employeeName}>{item.employeeName}</Text>
          <Text style={styles.employeeId}>ID: {item.employeeId}</Text>
          <Text style={styles.department}>{item.department} • {item.position}</Text>
        </View>
        <View style={styles.salaryInfo}>
          <Text style={styles.netSalary}>
            {item.netSalary.toLocaleString('vi-VN')} ₫
          </Text>
          <View style={[
            styles.statusBadge,
            item.status === 'PAID' ? styles.paidStatus : styles.pendingStatus
          ]}>
            <Text style={[
              styles.statusText,
              item.status === 'PAID' ? styles.paidStatusText : styles.pendingStatusText
            ]}>
              {item.status === 'PAID' ? 'Đã trả' : 'Chờ trả'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.payrollDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Lương cơ bản:</Text>
          <Text style={styles.detailValue}>
            {item.baseSalary.toLocaleString('vi-VN')} ₫
          </Text>
        </View>
        {item.overtime > 0 && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Làm thêm:</Text>
            <Text style={[styles.detailValue, styles.positiveValue]}>
              +{item.overtime.toLocaleString('vi-VN')} ₫
            </Text>
          </View>
        )}
        {item.bonus > 0 && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Thưởng:</Text>
            <Text style={[styles.detailValue, styles.positiveValue]}>
              +{item.bonus.toLocaleString('vi-VN')} ₫
            </Text>
          </View>
        )}
        {item.deduction > 0 && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Khấu trừ:</Text>
            <Text style={[styles.detailValue, styles.negativeValue]}>
              -{item.deduction.toLocaleString('vi-VN')} ₫
            </Text>
          </View>
        )}
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Thuế:</Text>
          <Text style={[styles.detailValue, styles.negativeValue]}>
            -{item.tax.toLocaleString('vi-VN')} ₫
          </Text>
        </View>
      </View>

      {item.paymentDate && (
        <Text style={styles.paymentDate}>
          Đã trả ngày: {new Date(item.paymentDate).toLocaleDateString('vi-VN')}
        </Text>
      )}
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateIcon}>💰</Text>
      <Text style={styles.emptyStateText}>
        {searchText ? 'Không tìm thấy bảng lương nào' : `Chưa có bảng lương cho tháng ${selectedMonth}`}
      </Text>
      {!searchText && canManagePayroll() && (
        <TouchableOpacity 
          style={styles.generateButton}
          onPress={handleGeneratePayroll}
        >
          <Text style={styles.generateButtonText}>Tạo bảng lương tháng này</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const renderMonthSelector = () => {
    const months = [];
    const currentDate = new Date();
    
    for (let i = 0; i < 12; i++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const monthLabel = `Tháng ${date.getMonth() + 1}/${date.getFullYear()}`;
      months.push({ key: monthKey, label: monthLabel });
    }

    return (
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.monthSelector}
        contentContainerStyle={styles.monthSelectorContent}
      >
        {months.map((month) => (
          <TouchableOpacity
            key={month.key}
            style={[
              styles.monthChip,
              selectedMonth === month.key && styles.monthChipSelected
            ]}
            onPress={() => setSelectedMonth(month.key)}
          >
            <Text style={[
              styles.monthChipText,
              selectedMonth === month.key && styles.monthChipTextSelected
            ]}>
              {month.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  };

  if (isLoading) {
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
        <Text style={styles.headerTitle}>Bảng lương</Text>
        {canManagePayroll() && (
          <TouchableOpacity 
            style={styles.addHeaderButton}
            onPress={handleGeneratePayroll}
          >
            <Text style={styles.addHeaderButtonText}>Tạo</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Month Selector */}
      {renderMonthSelector()}

      {/* Summary Card */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>{summary.totalEmployees}</Text>
            <Text style={styles.summaryLabel}>Nhân viên</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>
              {(summary.totalSalary / 1000000).toFixed(0)}M
            </Text>
            <Text style={styles.summaryLabel}>Tổng lương</Text>
          </View>
        </View>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryNumber, styles.paidColor]}>{summary.paidCount}</Text>
            <Text style={styles.summaryLabel}>Đã trả</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryNumber, styles.pendingColor]}>{summary.pendingCount}</Text>
            <Text style={styles.summaryLabel}>Chờ trả</Text>
          </View>
        </View>
      </View>

      {/* Search and Actions */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm kiếm nhân viên..."
          value={searchText}
          onChangeText={setSearchText}
          autoCapitalize="none"
          autoCorrect={false}
        />
        {canManagePayroll() && summary.pendingCount > 0 && (
          <TouchableOpacity 
            style={styles.bulkPayButton}
            onPress={handleBulkPayment}
          >
            <Text style={styles.bulkPayButtonText}>Trả tất cả</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Payroll List */}
      <FlatList
        data={filteredPayrolls}
        keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
        renderItem={renderPayroll}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#3b82f6']}
          />
        }
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
      />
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
  addHeaderButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  addHeaderButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
  monthSelector: {
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  monthSelectorContent: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  monthChip: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  monthChipSelected: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  monthChipText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  monthChipTextSelected: {
    color: '#ffffff',
  },
  summaryCard: {
    backgroundColor: '#ffffff',
    margin: 20,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryItem: {
    alignItems: 'center',
    flex: 1,
  },
  summaryNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  paidColor: {
    color: '#10b981',
  },
  pendingColor: {
    color: '#f59e0b',
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#ffffff',
  },
  bulkPayButton: {
    backgroundColor: '#10b981',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
  },
  bulkPayButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 100,
    flexGrow: 1,
  },
  payrollItem: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  payrollHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  employeeInfo: {
    flex: 1,
  },
  employeeName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a202c',
    marginBottom: 4,
  },
  employeeId: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 2,
  },
  department: {
    fontSize: 12,
    color: '#3b82f6',
  },
  salaryInfo: {
    alignItems: 'flex-end',
  },
  netSalary: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#059669',
    marginBottom: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  paidStatus: {
    backgroundColor: '#d1fae5',
  },
  pendingStatus: {
    backgroundColor: '#fef3c7',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '500',
  },
  paidStatusText: {
    color: '#065f46',
  },
  pendingStatusText: {
    color: '#92400e',
  },
  payrollDetails: {
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    paddingTop: 12,
    marginBottom: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  detailLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  detailValue: {
    fontSize: 12,
    color: '#1a202c',
    fontWeight: '500',
  },
  positiveValue: {
    color: '#059669',
  },
  negativeValue: {
    color: '#dc2626',
  },
  paymentDate: {
    fontSize: 12,
    color: '#059669',
    fontStyle: 'italic',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 20,
  },
  generateButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  generateButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6b7280',
  },
});

export default PayrollScreen;
