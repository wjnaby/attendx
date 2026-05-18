/**
 * Mobile Profile Screen
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import useAuthStore from '../../context/AuthStore';
import { colors } from '../../utils/theme';

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };

  const MenuItem = ({ icon, label, value, danger }) => (
    <View style={styles.menuItem}>
      <Text style={styles.menuIcon}>{icon}</Text>
      <View style={styles.menuBody}>
        <Text style={styles.menuLabel}>{label}</Text>
        {value && <Text style={styles.menuValue}>{value}</Text>}
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      {/* Avatar */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.name?.[0]?.toUpperCase()}</Text>
        </View>
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>{user?.role?.replace('_', ' ')}</Text>
        </View>
      </View>

      {/* Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account Info</Text>
        <View style={styles.card}>
          <MenuItem icon="📧" label="Email" value={user?.email} />
          <View style={styles.divider} />
          <MenuItem icon="📱" label="Phone" value={user?.phone || 'Not set'} />
          <View style={styles.divider} />
          <MenuItem icon="🌍" label="Timezone" value={user?.timezone || 'UTC'} />
          <View style={styles.divider} />
          <MenuItem icon="✅" label="Email Verified" value={user?.email_verified ? 'Yes' : 'No'} />
        </View>
      </View>

      {/* Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Actions</Text>
        <View style={styles.card}>
          <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
            <Text style={styles.menuIcon}>🚪</Text>
            <Text style={[styles.menuLabel, { color: colors.red[500] }]}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.version}>AttendX v1.0.0</Text>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.slate[950] },
  header: { alignItems: 'center', paddingTop: 60, paddingBottom: 28, paddingHorizontal: 24 },
  avatar: { width: 80, height: 80, borderRadius: 24, backgroundColor: colors.brand[500], alignItems: 'center', justifyContent: 'center', marginBottom: 14, shadowColor: colors.brand[500], shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 12 },
  avatarText: { color: '#fff', fontSize: 34, fontWeight: '800' },
  name: { color: '#fff', fontSize: 22, fontWeight: '700' },
  email: { color: colors.slate[400], fontSize: 13, marginTop: 4 },
  roleBadge: { marginTop: 10, backgroundColor: colors.brand[500] + '22', paddingHorizontal: 14, paddingVertical: 5, borderRadius: 20 },
  roleText: { color: colors.brand[400], fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
  section: { paddingHorizontal: 20, marginBottom: 16 },
  sectionTitle: { color: colors.slate[400], fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10, paddingLeft: 4 },
  card: { backgroundColor: colors.slate[900], borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: colors.slate[800] },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 14 },
  menuIcon: { fontSize: 18, marginRight: 14 },
  menuBody: { flex: 1 },
  menuLabel: { color: '#fff', fontSize: 14, fontWeight: '500' },
  menuValue: { color: colors.slate[400], fontSize: 12, marginTop: 2 },
  divider: { height: 1, backgroundColor: colors.slate[800], marginLeft: 50 },
  version: { textAlign: 'center', color: colors.slate[700], fontSize: 12, marginTop: 8 },
});
