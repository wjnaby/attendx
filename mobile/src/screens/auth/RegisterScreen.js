/**
 * Mobile Register Screen
 */

import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator, Alert
} from 'react-native';
import useAuthStore from '../../context/AuthStore';
import { colors } from '../../utils/theme';

export default function RegisterScreen({ navigation }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuthStore();

  const handleRegister = async () => {
    if (!form.name || !form.email || !form.password) {
      Alert.alert('Error', 'Please fill all required fields'); return;
    }
    if (form.password.length < 8) {
      Alert.alert('Error', 'Password must be at least 8 characters'); return;
    }
    setLoading(true);
    try {
      await register(form);
    } catch (err) {
      Alert.alert('Registration Failed', err.response?.data?.error || 'Something went wrong');
    } finally { setLoading(false); }
  };

  const Field = ({ label, key, ...props }) => (
    <View style={{ marginBottom: 14 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={form[key]} onChangeText={v => setForm({ ...form, [key]: v })}
        placeholderTextColor={colors.slate[400]}
        style={styles.input} {...props}
      />
    </View>
  );

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <View style={styles.logoBox}><Text style={styles.logoText}>A</Text></View>
          <Text style={styles.appName}>AttendX</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>Create account</Text>
          <Text style={styles.subtitle}>Join AttendX today</Text>

          <Field label="Full Name *" k="name" placeholder="Jane Smith" field="name" />
          <Field label="Email *" k="email" placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" field="email" />
          <Field label="Phone" k="phone" placeholder="+1 234 567 890" keyboardType="phone-pad" field="phone" />
          <Field label="Password *" k="password" placeholder="Min. 8 characters" secureTextEntry field="password" />

          {/* Fix: use direct fields */}
          <Text style={styles.label}>Full Name *</Text>
          <TextInput value={form.name} onChangeText={v => setForm({ ...form, name: v })}
            placeholder="Jane Smith" placeholderTextColor={colors.slate[400]} style={[styles.input, { marginBottom: 14 }]} />

          <Text style={styles.label}>Email *</Text>
          <TextInput value={form.email} onChangeText={v => setForm({ ...form, email: v })}
            placeholder="you@example.com" placeholderTextColor={colors.slate[400]}
            keyboardType="email-address" autoCapitalize="none" style={[styles.input, { marginBottom: 14 }]} />

          <Text style={styles.label}>Password *</Text>
          <TextInput value={form.password} onChangeText={v => setForm({ ...form, password: v })}
            placeholder="Min. 8 characters" placeholderTextColor={colors.slate[400]}
            secureTextEntry style={[styles.input, { marginBottom: 20 }]} />

          <TouchableOpacity style={styles.btn} onPress={handleRegister} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Create Account</Text>}
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={styles.link}>Already have an account? <Text style={styles.linkBold}>Sign in</Text></Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.slate[950] },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  header: { alignItems: 'center', marginBottom: 28 },
  logoBox: { width: 52, height: 52, borderRadius: 14, backgroundColor: colors.brand[500], alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  logoText: { color: '#fff', fontSize: 22, fontWeight: '800' },
  appName: { color: '#fff', fontSize: 24, fontWeight: '700' },
  card: { backgroundColor: colors.slate[900], borderRadius: 20, padding: 24, marginBottom: 20, borderWidth: 1, borderColor: colors.slate[800] },
  title: { color: '#fff', fontSize: 20, fontWeight: '700', marginBottom: 4 },
  subtitle: { color: colors.slate[400], fontSize: 13, marginBottom: 20 },
  label: { color: colors.slate[300], fontSize: 13, fontWeight: '500', marginBottom: 6 },
  input: { backgroundColor: colors.slate[800], borderRadius: 12, paddingHorizontal: 16, paddingVertical: 13, color: '#fff', fontSize: 14, borderWidth: 1, borderColor: colors.slate[700] },
  btn: { backgroundColor: colors.brand[500], borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  link: { color: colors.slate[400], fontSize: 13, textAlign: 'center' },
  linkBold: { color: colors.brand[400], fontWeight: '600' },
});
