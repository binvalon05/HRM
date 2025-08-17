import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useAuth } from '../utils/AuthContext';
import ApiService from '../services/apiService';

const LoginScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { signIn } = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Lỗi', 'Vui lòng nhập email và mật khẩu');
      return;
    }

    setIsLoading(true);
    try {
      // Gọi API login
      const response = await ApiService.login(email.toLowerCase().trim(), password);
      
      if (response.message === "Đăng nhập thành công!" || response.username) {
        // Đăng nhập thành công - tạo token giả cho demo
        const fakeToken = 'demo-token-' + Date.now();
        const userData = {
          id: 1,
          username: response.username,
          email: email,
          role: response.role,
          accountStatus: response.accountStatus
        };
        
        await signIn(fakeToken, userData);
        Alert.alert('Thành công', 'Đăng nhập thành công!');
      } else {
        Alert.alert('Lỗi', response.message || 'Đăng nhập thất bại');
      }
    } catch (error) {
      console.error('Login error:', error);
      // Chỉ hiển thị lỗi nếu không phải lỗi do response format
      if (error.status !== 401) {
        Alert.alert(
          'Lỗi đăng nhập', 
          error.message || 'Không thể kết nối đến server'
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleTestLogin = (role) => {
    // Test login với các role khác nhau
    const testAccounts = {
      admin: { email: 'admin', password: 'admin123' },
      hr: { email: 'hr', password: 'hr123' },
      manager: { email: 'manager', password: 'manager123' },
      accountant: { email: 'accountant', password: 'accountant123' },
      employee: { email: 'employee', password: 'employee123' }
    };
    
    const account = testAccounts[role] || testAccounts.admin;
    setEmail(account.email);
    setPassword(account.password);
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.header}>
          <Text style={styles.title}>HRM System</Text>
          <Text style={styles.subtitle}>Hệ thống quản lý nhân sự</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="Nhập email của bạn"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Mật khẩu</Text>
            <TextInput
              style={styles.input}
              placeholder="Nhập mật khẩu"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
            />
          </View>

          <TouchableOpacity
            style={[styles.loginButton, isLoading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            <Text style={styles.loginButtonText}>
              {isLoading ? 'Đang đăng nhập...' : 'Đăng nhập'}
            </Text>
          </TouchableOpacity>

          <View style={styles.testAccountsContainer}>
            <Text style={styles.testAccountsTitle}>Tài khoản test:</Text>
            
            <View style={styles.testAccountsGrid}>
              <TouchableOpacity
                style={[styles.testAccountButton, { backgroundColor: '#fee2e2' }]}
                onPress={() => { setEmail('admin'); setPassword('admin123'); }}
              >
                <Text style={styles.testAccountIcon}>🔥</Text>
                <Text style={styles.testAccountText}>Admin</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.testAccountButton, { backgroundColor: '#d1fae5' }]}
                onPress={() => { setEmail('hr'); setPassword('hr123'); }}
              >
                <Text style={styles.testAccountIcon}>👥</Text>
                <Text style={styles.testAccountText}>HR</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.testAccountButton, { backgroundColor: '#dbeafe' }]}
                onPress={() => { setEmail('manager'); setPassword('manager123'); }}
              >
                <Text style={styles.testAccountIcon}>👔</Text>
                <Text style={styles.testAccountText}>Manager</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.testAccountButton, { backgroundColor: '#fef3c7' }]}
                onPress={() => { setEmail('accountant'); setPassword('accountant123'); }}
              >
                <Text style={styles.testAccountIcon}>💰</Text>
                <Text style={styles.testAccountText}>Accountant</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.testAccountButton, { backgroundColor: '#e9d5ff' }]}
                onPress={() => { setEmail('employee'); setPassword('employee123'); }}
              >
                <Text style={styles.testAccountIcon}>🌟</Text>
                <Text style={styles.testAccountText}>Employee</Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity style={styles.forgotPassword}>
            <Text style={styles.forgotPasswordText}>Quên mật khẩu?</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            © 2024 HRM System. All rights reserved.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 50,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#718096',
    textAlign: 'center',
  },
  form: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  inputGroup: {
    marginBottom: 20,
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
  },
  loginButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    backgroundColor: '#9ca3af',
  },
  loginButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  testAccountsContainer: {
    marginTop: 20,
  },
  testAccountsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
    textAlign: 'center',
  },
  testAccountsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  testAccountButton: {
    width: '48%',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginBottom: 8,
  },
  testAccountIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  testAccountText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#374151',
  },
  forgotPassword: {
    alignItems: 'center',
    marginTop: 20,
  },
  forgotPasswordText: {
    color: '#3b82f6',
    fontSize: 14,
  },
  footer: {
    alignItems: 'center',
    marginTop: 40,
  },
  footerText: {
    color: '#9ca3af',
    fontSize: 12,
  },
});

export default LoginScreen;
