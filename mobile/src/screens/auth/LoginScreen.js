/**
 * Mobile Login Screen
 */

import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator, Alert
} from 'react-native';
import useAuthStore from '../../context/AuthStore';
import { colors } from '../../utils/theme';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuthStore();

  const handleLogin = async () => {
    if (!email || !password) { Alert.alert('Error', 'Please fill all fields'); return; }
    setLoading(true);
    try {
      await login({ email, password });
    } catch (err) {
      Alert.alert('Login Failed', err.response?.data?.error || 'Invalid credentials');
    } finally { setLoading(false); }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoBox}>
            <Text style={styles.logoText}>A</Text>
          </View>
          <Text style={styles.appName}>AttendX</Text>
          <Text style={styles.tagline}>Universal Attendance Management</Text>
        </View>

        {/* Card */}
        <View style={styles.card}>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Sign in to your account</Text>

          <View style={styles.form}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              value={email} onChangeText={setEmail}
              placeholder="you@example.com" placeholderTextColor={colors.slate[400]}
              keyboardType="email-address" autoCapitalize="none"
              style={styles.input}
            />

            <Text style={[styles.label, { marginTop: 16 }]}>Password</Text>
            <TextInput
              value={password} onChangeText={setPassword}
              placeholder="••••••••" placeholderTextColor={colors.slate[400]}
              secureTextEntry style={styles.input}
            />

            <TouchableOpacity style={styles.btn} onPress={handleLogin} disabled={loading}>
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.btnText}>Sign In</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity onPress={() => navigation.navigate('Register')}>
          <Text style={styles.link}>Don't have an account? <Text style={styles.linkBold}>Create one</Text></Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.slate[950] },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  header: { alignItems: 'center', marginBottom: 32 },
  logoBox: {
    width: 64, height: 64, borderRadius: 18,
    backgroundColor: colors.brand[500],
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 12,
    shadowColor: colors.brand[500], shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4, shadowRadius: 12,
  },
  logoText: { color: '#fff', fontSize: 28, fontWeight: '800' },
  appName: { color: '#fff', fontSize: 28, fontWeight: '700', letterSpacing: -0.5 },
  tagline: { color: colors.slate[500], fontSize: 13, marginTop: 4 },
  card: {
    backgroundColor: colors.slate[900], borderRadius: 20,
    padding: 24, marginBottom: 20,
    borderWidth: 1, borderColor: colors.slate[800],
  },
  title: { color: '#fff', fontSize: 20, fontWeight: '700', marginBottom: 4 },
  subtitle: { color: colors.slate[400], fontSize: 13, marginBottom: 24 },
  form: {},
  label: { color: colors.slate[300], fontSize: 13, fontWeight: '500', marginBottom: 6 },
  input: {
    backgroundColor: colors.slate[800], borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 13,
    color: '#fff', fontSize: 14,
    borderWidth: 1, borderColor: colors.slate[700],
  },
  btn: {
    backgroundColor: colors.brand[500], borderRadius: 12,
    paddingVertical: 14, alignItems: 'center', marginTop: 20,
  },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  link: { color: colors.slate[400], fontSize: 13, textAlign: 'center' },
  linkBold: { color: colors.brand[400], fontWeight: '600' },
});
