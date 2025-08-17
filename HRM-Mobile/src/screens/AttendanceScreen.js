import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  FlatList
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useAuth } from '../utils/AuthContext';

const AttendanceScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [attendanceStatus, setAttendanceStatus] = useState('not_checked_in'); // not_checked_in, checked_in, checked_out
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [recentAttendance, setRecentAttendance] = useState([]);

  useEffect(() => {
    // Update time every second
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    // Load attendance data
    loadAttendanceData();

    return () => clearInterval(timer);
  }, []);

  const loadAttendanceData = async () => {
    try {
      // TODO: Call API to get attendance data
      // Mock data for now
      setTodayAttendance({
        checkInTime: null,
        checkOutTime: null,
        workingHours: 0
      });

      setRecentAttendance([
        {
          id: 1,
          date: '2024-12-09',
          checkIn: '08:30',
          checkOut: '17:30',
          workingHours: 8.5,
          status: 'present'
        },
        {
          id: 2,
          date: '2024-12-08',
          checkIn: '08:45',
          checkOut: '17:15',
          workingHours: 8.0,
          status: 'late'
        },
        {
          id: 3,
          date: '2024-12-07',
          checkIn: '09:00',
          checkOut: '18:00',
          workingHours: 8.5,
          status: 'late'
        }
      ]);
    } catch (error) {
      console.error('Error loading attendance:', error);
    }
  };

  const handleCheckIn = () => {
    Alert.alert(
      'Xác nhận check-in',
      `Bạn có muốn check-in lúc ${currentTime.toLocaleTimeString('vi-VN')} không?`,
      [
        { text: 'Hủy', style: 'cancel' },
        { 
          text: 'Check-in',
          onPress: () => {
            setAttendanceStatus('checked_in');
            setTodayAttendance(prev => ({
              ...prev,
              checkInTime: currentTime.toLocaleTimeString('vi-VN')
            }));
            Alert.alert('Thành công', 'Check-in thành công!');
          }
        }
      ]
    );
  };

  const handleCheckOut = () => {
    Alert.alert(
      'Xác nhận check-out',
      `Bạn có muốn check-out lúc ${currentTime.toLocaleTimeString('vi-VN')} không?`,
      [
        { text: 'Hủy', style: 'cancel' },
        { 
          text: 'Check-out',
          onPress: () => {
            setAttendanceStatus('checked_out');
            setTodayAttendance(prev => ({
              ...prev,
              checkOutTime: currentTime.toLocaleTimeString('vi-VN')
            }));
            Alert.alert('Thành công', 'Check-out thành công!');
          }
        }
      ]
    );
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'present': return '#10b981';
      case 'late': return '#f59e0b';
      case 'absent': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'present': return 'Đúng giờ';
      case 'late': return 'Muộn';
      case 'absent': return 'Vắng';
      default: return 'Không xác định';
    }
  };

  const renderAttendanceItem = ({ item }) => (
    <View style={styles.attendanceItem}>
      <View style={styles.attendanceDate}>
        <Text style={styles.dateText}>{item.date}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
        </View>
      </View>
      <View style={styles.attendanceDetails}>
        <Text style={styles.timeText}>Vào: {item.checkIn}</Text>
        <Text style={styles.timeText}>Ra: {item.checkOut}</Text>
        <Text style={styles.hoursText}>{item.workingHours}h</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>‹ Quay lại</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chấm công</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content}>
        {/* Current Time */}
        <View style={styles.timeCard}>
          <Text style={styles.currentTimeLabel}>Thời gian hiện tại</Text>
          <Text style={styles.currentTime}>
            {currentTime.toLocaleTimeString('vi-VN')}
          </Text>
          <Text style={styles.currentDate}>
            {currentTime.toLocaleDateString('vi-VN', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </Text>
        </View>

        {/* Today's Attendance */}
        <View style={styles.todayCard}>
          <Text style={styles.sectionTitle}>Chấm công hôm nay</Text>
          
          <View style={styles.todayStatus}>
            <View style={styles.statusItem}>
              <Text style={styles.statusLabel}>Check-in</Text>
              <Text style={styles.statusTime}>
                {todayAttendance?.checkInTime || '--:--'}
              </Text>
            </View>
            <View style={styles.statusItem}>
              <Text style={styles.statusLabel}>Check-out</Text>
              <Text style={styles.statusTime}>
                {todayAttendance?.checkOutTime || '--:--'}
              </Text>
            </View>
          </View>

          <View style={styles.actionButtons}>
            {attendanceStatus === 'not_checked_in' && (
              <TouchableOpacity 
                style={[styles.actionButton, styles.checkInButton]}
                onPress={handleCheckIn}
              >
                <Text style={styles.actionButtonText}>Check-in</Text>
              </TouchableOpacity>
            )}
            
            {attendanceStatus === 'checked_in' && (
              <TouchableOpacity 
                style={[styles.actionButton, styles.checkOutButton]}
                onPress={handleCheckOut}
              >
                <Text style={styles.actionButtonText}>Check-out</Text>
              </TouchableOpacity>
            )}
            
            {attendanceStatus === 'checked_out' && (
              <View style={styles.completedMessage}>
                <Text style={styles.completedText}>✓ Đã hoàn thành chấm công hôm nay</Text>
              </View>
            )}
          </View>
        </View>

        {/* Recent Attendance */}
        <View style={styles.historyCard}>
          <Text style={styles.sectionTitle}>Lịch sử chấm công</Text>
          <FlatList
            data={recentAttendance}
            keyExtractor={item => item.id.toString()}
            renderItem={renderAttendanceItem}
            scrollEnabled={false}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />
          
          <TouchableOpacity style={styles.viewAllButton}>
            <Text style={styles.viewAllText}>Xem tất cả ›</Text>
          </TouchableOpacity>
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
    paddingBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    fontSize: 18,
    color: '#ffffff',
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  placeholder: {
    width: 50,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  timeCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  currentTimeLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  currentTime: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: 4,
  },
  currentDate: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
  todayCard: {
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
    shadowRadius: 8,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: 16,
  },
  todayStatus: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 24,
  },
  statusItem: {
    alignItems: 'center',
  },
  statusLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  statusTime: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a202c',
  },
  actionButtons: {
    alignItems: 'center',
  },
  actionButton: {
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: 8,
    minWidth: 200,
    alignItems: 'center',
  },
  checkInButton: {
    backgroundColor: '#10b981',
  },
  checkOutButton: {
    backgroundColor: '#f59e0b',
  },
  actionButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  completedMessage: {
    alignItems: 'center',
    padding: 16,
  },
  completedText: {
    fontSize: 16,
    color: '#10b981',
    fontWeight: '500',
  },
  historyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  attendanceItem: {
    paddingVertical: 12,
  },
  attendanceDate: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a202c',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '500',
  },
  attendanceDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeText: {
    fontSize: 14,
    color: '#6b7280',
  },
  hoursText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#3b82f6',
  },
  separator: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 8,
  },
  viewAllButton: {
    alignItems: 'center',
    paddingTop: 16,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  viewAllText: {
    fontSize: 14,
    color: '#3b82f6',
    fontWeight: '500',
  },
});

export default AttendanceScreen;
