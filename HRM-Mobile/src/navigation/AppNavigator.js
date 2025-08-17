import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { ActivityIndicator, View, StyleSheet, TouchableOpacity, Text } from 'react-native';

import { useAuth } from '../utils/AuthContext';
import { ROLES } from '../constants/api';
import LoginScreen from '../screens/LoginScreen';
import AdminDashboard from '../screens/AdminDashboard';
import HRDashboard from '../screens/HRDashboard';
import ManagerDashboard from '../screens/ManagerDashboard';
import AccountantDashboard from '../screens/AccountantDashboard';
import EmployeeDashboard from '../screens/EmployeeDashboard';
import EmployeeListScreen from '../screens/EmployeeListScreen';
import EmployeeDetailScreen from '../screens/EmployeeDetailScreen';
import AddEmployeeScreen from '../screens/AddEmployeeScreen';
import DepartmentListScreen from '../screens/DepartmentListScreen';
import DepartmentDetailScreen from '../screens/DepartmentDetailScreen';
import AddDepartmentScreen from '../screens/AddDepartmentScreen';
import PayrollScreen from '../screens/PayrollScreen';
import ProfileScreen from '../screens/ProfileScreen';
import AttendanceScreen from '../screens/AttendanceScreen';
import StatisticsScreen from '../screens/StatisticsScreen';
import UserManagementScreen from '../screens/UserManagementScreen';
import PayrollManagementScreen from '../screens/PayrollManagementScreen';
import ContractManagementScreen from '../screens/ContractManagementScreen';

const Stack = createStackNavigator();

const AppNavigator = () => {
  const { isLoading, isLoggedIn, user } = useAuth();

  // Function to get Dashboard component based on user role
  const getDashboardComponent = () => {
    switch (user?.role) {
      case ROLES.ADMIN:
        return AdminDashboard;
      case ROLES.HR:
        return HRDashboard;
      case ROLES.MANAGER:
        return ManagerDashboard;
      case ROLES.ACCOUNTANT:
        return AccountantDashboard;
      case ROLES.EMPLOYEE:
        return EmployeeDashboard;
      default:
        return AdminDashboard; // Default fallback
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: '#ffffff' },
        }}
      >
        {isLoggedIn ? (
          // Authenticated stack
          <>
            <Stack.Screen 
              name="Dashboard" 
              component={getDashboardComponent()} 
            />
            <Stack.Screen 
              name="EmployeeList" 
              component={EmployeeListScreen} 
            />
            <Stack.Screen 
              name="Attendance" 
              component={AttendanceScreen} 
            />
            <Stack.Screen 
              name="DepartmentList" 
              component={DepartmentListScreen} 
            />
            <Stack.Screen 
              name="DepartmentDetail" 
              component={DepartmentDetailScreen} 
            />
            <Stack.Screen 
              name="Payroll" 
              component={PayrollScreen} 
            />
            <Stack.Screen 
              name="Insurance" 
              component={PlaceholderScreen} 
              initialParams={{ title: 'Bảo hiểm' }}
            />
            <Stack.Screen 
              name="Contract" 
              component={ContractManagementScreen} 
            />
            <Stack.Screen 
              name="Statistics" 
              component={StatisticsScreen} 
            />
            <Stack.Screen 
              name="AccountManagement" 
              component={UserManagementScreen} 
            />
            <Stack.Screen 
              name="PayrollManagement" 
              component={PayrollManagementScreen} 
            />
            <Stack.Screen 
              name="Profile" 
              component={ProfileScreen} 
            />
            <Stack.Screen 
              name="EmployeeDetail" 
              component={EmployeeDetailScreen} 
            />
            <Stack.Screen 
              name="AddEmployee" 
              component={AddEmployeeScreen} 
            />
            <Stack.Screen 
              name="EditEmployee" 
              component={AddEmployeeScreen} 
            />
            <Stack.Screen 
              name="AddDepartment" 
              component={AddDepartmentScreen} 
            />
            <Stack.Screen 
              name="EditDepartment" 
              component={AddDepartmentScreen} 
            />
          </>
        ) : (
          // Unauthenticated stack
          <Stack.Screen 
            name="Login" 
            component={LoginScreen} 
          />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

// Placeholder component for screens that haven't been implemented yet
const PlaceholderScreen = ({ navigation, route }) => {
  const { title } = route.params || {};
  
  return (
    <View style={styles.placeholderContainer}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>‹ Quay lại</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{title}</Text>
        <View style={styles.placeholder} />
      </View>
      
      <View style={styles.content}>
        <Text style={styles.placeholderText}>
          Màn hình "{title}" đang được phát triển
        </Text>
        <Text style={styles.placeholderSubtext}>
          Chức năng này sẽ sớm được hoàn thiện
        </Text>
      </View>
    </View>
  );
};

// Import TouchableOpacity and Text for PlaceholderScreen

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f7fa',
  },
  placeholderContainer: {
    flex: 1,
    backgroundColor: '#f5f7fa',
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
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  placeholderText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    textAlign: 'center',
    marginBottom: 12,
  },
  placeholderSubtext: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default AppNavigator;
