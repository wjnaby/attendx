/**
 * Mobile Attendance Screen
 */

import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, ActivityIndicator } from 'react-native';
import { attendanceAPI, orgAPI } from '../../services/api';
import useAuthStore from '../../context/AuthStore';
import { colors } from '../../utils/theme';
import { format } from 'date-fns';

const statusColors = {
  present: { bg: colors.emerald[50], text: colors.emerald[500] },
  late: { bg: colors.amber[50], text: colors.amber[500] },
  absent: { bg: colors.red[50], text: colors.red[500] },
};

export default function AttendanceScreen() {
  const { user } = useAuthStore();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeOrg, setActiveOrg] = useState(null);

  useEffect(() => {
    loadOrg();
  }, []);

  useEffect(() => {
    if (activeOrg) loadRecords();
  }, [activeOrg]);

  const loadOrg = async () => {
    try {
      const { data } = await orgAPI.list();
      if (data.organizations?.[0]) setActiveOrg(data.organizations[0]);
    } catch {}
  };

  const loadRecords = async () => {
    try {
      const from = format(new Date(new Date().setDate(1)), 'yyyy-MM-dd');
      const to = format(new Date(), 'yyyy-MM-dd');
      const { data } = await attendanceAPI.list({ organization_id: activeOrg.id, date_from: from, date_to: to });
      setRecords(data.records || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const renderItem = ({ item }) => {
    const sc = statusColors[item.status] || statusColors.absent;
    return (
      <View style={styles.card}>
        <View style={styles.cardLeft}>
          <Text style={styles.cardDate}>{format(new Date(item.date + 'T00:00:00'), 'EEE, MMM d')}</Text>
          <Text style={styles.cardTime}>
            {item.check_in ? `In: ${format(new Date(item.check_in), 'h:mm a')}` : 'No check-in'}
            {item.check_out ? `  ·  Out: ${format(new Date(item.check_out), 'h:mm a')}` : ''}
          </Text>
          <Text style={styles.cardMethod}>{item.method?.toUpperCase()} · {item.organization?.name}</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: sc.bg }]}>
          <Text style={[styles.badgeText, { color: sc.text }]}>{item.status}</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Attendance</Text>
        <Text style={styles.subtitle}>This month's records</Text>
      </View>
      {loading ? (
        <ActivityIndicator color={colors.brand[500]} size="large" style={{ marginTop: 60 }} />
      ) : (
        <FlatList
          data={records}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadRecords(); }} tintColor={colors.brand[400]} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>📋</Text>
              <Text style={styles.emptyText}>No records this month</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.slate[950] },
  header: { padding: 24, paddingTop: 56 },
  title: { color: '#fff', fontSize: 24, fontWeight: '700' },
  subtitle: { color: colors.slate[400], fontSize: 13, marginTop: 4 },
  list: { paddingHorizontal: 20, paddingBottom: 24 },
  card: {
    backgroundColor: colors.slate[900], borderRadius: 14, padding: 16, marginBottom: 10,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderWidth: 1, borderColor: colors.slate[800],
  },
  cardLeft: { flex: 1 },
  cardDate: { color: '#fff', fontSize: 14, fontWeight: '600' },
  cardTime: { color: colors.slate[400], fontSize: 12, marginTop: 3 },
  cardMethod: { color: colors.slate[600], fontSize: 11, marginTop: 4, fontWeight: '500' },
  badge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, marginLeft: 10 },
  badgeText: { fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyIcon: { fontSize: 40, marginBottom: 10 },
  emptyText: { color: colors.slate[400], fontSize: 14 },
});
