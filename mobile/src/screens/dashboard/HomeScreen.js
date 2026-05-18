/**
 * Mobile Home / Dashboard Screen
 */

import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  RefreshControl, ActivityIndicator, Alert
} from 'react-native';
import * as Location from 'expo-location';
import { dashboardAPI, attendanceAPI, orgAPI } from '../../services/api';
import useAuthStore from '../../context/AuthStore';
import { colors } from '../../utils/theme';
import { format } from 'date-fns';

const StatCard = ({ label, value, color }) => (
  <View style={[styles.statCard, { borderLeftColor: color, borderLeftWidth: 3 }]}>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

export default function HomeScreen() {
  const { user } = useAuthStore();
  const [orgs, setOrgs] = useState([]);
  const [activeOrg, setActiveOrg] = useState(null);
  const [overview, setOverview] = useState(null);
  const [todayStatus, setTodayStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => { loadOrgs(); }, []);
  useEffect(() => { if (activeOrg) loadDashboard(); }, [activeOrg]);

  const loadOrgs = async () => {
    try {
      const { data } = await orgAPI.list();
      setOrgs(data.organizations || []);
      if (data.organizations?.length > 0) setActiveOrg(data.organizations[0]);
    } catch (e) {
      console.error(e);
    }
  };

  const loadDashboard = async () => {
    try {
      const [overviewRes, todayRes] = await Promise.all([
        dashboardAPI.overview(activeOrg.id),
        attendanceAPI.getToday(activeOrg.id),
      ]);
      setOverview(overviewRes.data);
      const myRecord = todayRes.data.records?.find(r => r.user_id === user?.id);
      setTodayStatus(myRecord || null);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const getLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return null;
    const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    return { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
  };

  const handleCheckIn = async () => {
    setActionLoading(true);
    try {
      const gps = await getLocation();
      await attendanceAPI.checkIn({ organization_id: activeOrg.id, method: 'manual', ...gps });
      Alert.alert('✅ Checked In!', `Welcome, ${user?.name?.split(' ')[0]}!`);
      loadDashboard();
    } catch (err) {
      Alert.alert('Error', err.response?.data?.error || 'Check-in failed');
    } finally { setActionLoading(false); }
  };

  const handleCheckOut = async () => {
    setActionLoading(true);
    try {
      const gps = await getLocation();
      await attendanceAPI.checkOut({ organization_id: activeOrg.id, ...gps });
      Alert.alert('👋 Checked Out!', 'See you tomorrow!');
      loadDashboard();
    } catch (err) {
      Alert.alert('Error', err.response?.data?.error || 'Check-out failed');
    } finally { setActionLoading(false); }
  };

  const today = overview?.today || {};
  const now = new Date();

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadDashboard(); }} tintColor={colors.brand[400]} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Good {now.getHours() < 12 ? 'morning' : now.getHours() < 17 ? 'afternoon' : 'evening'} 👋</Text>
          <Text style={styles.userName}>{user?.name?.split(' ')[0]}</Text>
          <Text style={styles.date}>{format(now, 'EEEE, MMM d')}</Text>
        </View>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>{user?.name?.[0]?.toUpperCase()}</Text>
        </View>
      </View>

      {/* Org Selector */}
      {orgs.length > 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.orgScroll} contentContainerStyle={styles.orgScrollContent}>
          {orgs.map(org => (
            <TouchableOpacity key={org.id} onPress={() => setActiveOrg(org)}
              style={[styles.orgChip, activeOrg?.id === org.id && styles.orgChipActive]}>
              <Text style={[styles.orgChipText, activeOrg?.id === org.id && styles.orgChipTextActive]}>
                {org.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {loading ? (
        <ActivityIndicator color={colors.brand[500]} size="large" style={{ marginTop: 60 }} />
      ) : !activeOrg ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyIcon}>🏢</Text>
          <Text style={styles.emptyTitle}>No Organization</Text>
          <Text style={styles.emptyText}>Join an organization from the Orgs tab</Text>
        </View>
      ) : (
        <>
          {/* Check-in Card */}
          <View style={styles.checkinCard}>
            <Text style={styles.checkinTitle}>Today's Attendance</Text>
            {todayStatus ? (
              <View style={styles.statusRow}>
                <View style={[styles.statusBadge, { backgroundColor: todayStatus.status === 'present' ? colors.emerald[50] : colors.amber[50] }]}>
                  <Text style={{ color: todayStatus.status === 'present' ? colors.emerald[500] : colors.amber[500], fontWeight: '600', fontSize: 12 }}>
                    {todayStatus.status?.toUpperCase()}
                  </Text>
                </View>
                <Text style={styles.checkinTime}>
                  In: {todayStatus.check_in ? format(new Date(todayStatus.check_in), 'h:mm a') : '—'}
                  {' · '}
                  Out: {todayStatus.check_out ? format(new Date(todayStatus.check_out), 'h:mm a') : '—'}
                </Text>
              </View>
            ) : (
              <Text style={styles.notCheckedIn}>Not checked in yet</Text>
            )}

            <View style={styles.btnRow}>
              {(!todayStatus || !todayStatus.check_in) && (
                <TouchableOpacity style={styles.primaryBtn} onPress={handleCheckIn} disabled={actionLoading}>
                  {actionLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryBtnText}>✓ Check In</Text>}
                </TouchableOpacity>
              )}
              {todayStatus?.check_in && !todayStatus?.check_out && (
                <TouchableOpacity style={[styles.primaryBtn, styles.secondaryBtn]} onPress={handleCheckOut} disabled={actionLoading}>
                  {actionLoading ? <ActivityIndicator color={colors.brand[500]} /> : <Text style={[styles.primaryBtnText, { color: colors.brand[500] }]}>→ Check Out</Text>}
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Stats */}
          <Text style={styles.sectionTitle}>Today's Overview</Text>
          <View style={styles.statsGrid}>
            <StatCard label="Total" value={today.total || 0} color={colors.brand[500]} />
            <StatCard label="Present" value={today.present || 0} color={colors.emerald[500]} />
            <StatCard label="Late" value={today.late || 0} color={colors.amber[500]} />
            <StatCard label="Absent" value={today.absent || 0} color={colors.red[500]} />
          </View>

          {/* Rate Banner */}
          <View style={styles.rateBanner}>
            <Text style={styles.rateLabel}>Attendance Rate</Text>
            <Text style={styles.rateValue}>{today.attendance_rate || 0}%</Text>
            <View style={styles.rateBar}>
              <View style={[styles.rateFill, { width: `${today.attendance_rate || 0}%` }]} />
            </View>
          </View>
        </>
      )}

      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.slate[950] },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: 24, paddingTop: 56 },
  greeting: { color: colors.slate[400], fontSize: 13 },
  userName: { color: '#fff', fontSize: 26, fontWeight: '700', marginTop: 2 },
  date: { color: colors.slate[500], fontSize: 12, marginTop: 2 },
  avatarCircle: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.brand[500], alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  orgScroll: { marginBottom: 4 },
  orgScrollContent: { paddingHorizontal: 24, gap: 8 },
  orgChip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: colors.slate[800], borderWidth: 1, borderColor: colors.slate[700] },
  orgChipActive: { backgroundColor: colors.brand[500], borderColor: colors.brand[500] },
  orgChipText: { color: colors.slate[400], fontSize: 13, fontWeight: '500' },
  orgChipTextActive: { color: '#fff' },
  checkinCard: { margin: 20, padding: 20, backgroundColor: colors.slate[900], borderRadius: 20, borderWidth: 1, borderColor: colors.slate[800] },
  checkinTitle: { color: colors.slate[300], fontSize: 13, fontWeight: '600', marginBottom: 12 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  checkinTime: { color: colors.slate[400], fontSize: 12 },
  notCheckedIn: { color: '#fff', fontSize: 15, fontWeight: '600', marginBottom: 12 },
  btnRow: { flexDirection: 'row', gap: 10 },
  primaryBtn: { flex: 1, backgroundColor: colors.brand[500], borderRadius: 12, paddingVertical: 13, alignItems: 'center' },
  secondaryBtn: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.brand[500] },
  primaryBtnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  sectionTitle: { color: '#fff', fontSize: 15, fontWeight: '700', paddingHorizontal: 20, marginBottom: 12 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, gap: 10, marginBottom: 16 },
  statCard: { flex: 1, minWidth: '45%', backgroundColor: colors.slate[900], borderRadius: 14, padding: 16, borderWidth: 1, borderColor: colors.slate[800] },
  statValue: { color: '#fff', fontSize: 26, fontWeight: '700' },
  statLabel: { color: colors.slate[400], fontSize: 12, marginTop: 2 },
  rateBanner: { marginHorizontal: 20, padding: 20, backgroundColor: colors.slate[900], borderRadius: 20, borderWidth: 1, borderColor: colors.slate[800] },
  rateLabel: { color: colors.slate[400], fontSize: 13, marginBottom: 4 },
  rateValue: { color: colors.brand[400], fontSize: 32, fontWeight: '800', marginBottom: 10 },
  rateBar: { height: 6, backgroundColor: colors.slate[800], borderRadius: 3 },
  rateFill: { height: '100%', backgroundColor: colors.brand[500], borderRadius: 3 },
  emptyBox: { alignItems: 'center', paddingTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { color: '#fff', fontSize: 18, fontWeight: '700' },
  emptyText: { color: colors.slate[400], fontSize: 13, marginTop: 6, textAlign: 'center' },
});
