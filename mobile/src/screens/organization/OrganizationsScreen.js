/**
 * Mobile Organizations Screen
 */

import React, { useState, useEffect } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  TextInput, Alert, ActivityIndicator, Modal, RefreshControl
} from 'react-native';
import { orgAPI } from '../../services/api';
import { colors } from '../../utils/theme';

const ORG_ICONS = { school: '🏫', university: '🎓', company: '🏢', organization: '🌐', event: '🎉', team: '👥', other: '📌' };

export default function OrganizationsScreen() {
  const [orgs, setOrgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showJoin, setShowJoin] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [joining, setJoining] = useState(false);

  useEffect(() => { loadOrgs(); }, []);

  const loadOrgs = async () => {
    try {
      const { data } = await orgAPI.list();
      setOrgs(data.organizations || []);
    } catch {} finally { setLoading(false); setRefreshing(false); }
  };

  const handleJoin = async () => {
    if (!joinCode.trim()) { Alert.alert('Error', 'Enter a join code'); return; }
    setJoining(true);
    try {
      await orgAPI.join(joinCode.toUpperCase());
      Alert.alert('🎉 Joined!', 'You have joined the organization.');
      setShowJoin(false); setJoinCode('');
      loadOrgs();
    } catch (err) {
      Alert.alert('Error', err.response?.data?.error || 'Invalid code');
    } finally { setJoining(false); }
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardIcon}>
        <Text style={{ fontSize: 24 }}>{ORG_ICONS[item.type] || '🏢'}</Text>
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.cardName}>{item.name}</Text>
        <Text style={styles.cardType}>{item.type} · Code: {item.join_code}</Text>
        {item.description && <Text style={styles.cardDesc} numberOfLines={1}>{item.description}</Text>}
      </View>
      <View style={[styles.activeDot, { backgroundColor: item.is_active ? colors.emerald[500] : colors.slate[600] }]} />
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Organizations</Text>
        <TouchableOpacity onPress={() => setShowJoin(true)} style={styles.joinBtn}>
          <Text style={styles.joinBtnText}>+ Join</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator color={colors.brand[500]} size="large" style={{ marginTop: 60 }} />
      ) : (
        <FlatList
          data={orgs}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadOrgs(); }} tintColor={colors.brand[400]} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>🏢</Text>
              <Text style={styles.emptyTitle}>No Organizations</Text>
              <Text style={styles.emptyText}>Join an organization using a join code</Text>
              <TouchableOpacity style={styles.emptyBtn} onPress={() => setShowJoin(true)}>
                <Text style={styles.emptyBtnText}>Join Organization</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}

      {/* Join Modal */}
      <Modal visible={showJoin} transparent animationType="slide" onRequestClose={() => setShowJoin(false)}>
        <View style={styles.modalBg}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Join Organization</Text>
            <Text style={styles.modalSubtitle}>Enter the join code from your admin</Text>
            <TextInput
              value={joinCode} onChangeText={v => setJoinCode(v.toUpperCase())}
              placeholder="e.g. TECH01" placeholderTextColor={colors.slate[500]}
              autoCapitalize="characters" maxLength={10}
              style={styles.modalInput}
            />
            <TouchableOpacity style={styles.modalBtn} onPress={handleJoin} disabled={joining}>
              {joining ? <ActivityIndicator color="#fff" /> : <Text style={styles.modalBtnText}>Join</Text>}
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowJoin(false)}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.slate[950] },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 24, paddingTop: 56 },
  title: { color: '#fff', fontSize: 24, fontWeight: '700' },
  joinBtn: { backgroundColor: colors.brand[500], paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10 },
  joinBtnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  list: { paddingHorizontal: 20, paddingBottom: 24 },
  card: { backgroundColor: colors.slate[900], borderRadius: 16, padding: 16, marginBottom: 10, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.slate[800] },
  cardIcon: { width: 46, height: 46, borderRadius: 12, backgroundColor: colors.slate[800], alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  cardBody: { flex: 1 },
  cardName: { color: '#fff', fontSize: 15, fontWeight: '600' },
  cardType: { color: colors.slate[400], fontSize: 12, marginTop: 2, textTransform: 'capitalize' },
  cardDesc: { color: colors.slate[500], fontSize: 12, marginTop: 3 },
  activeDot: { width: 8, height: 8, borderRadius: 4, marginLeft: 10 },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 14 },
  emptyTitle: { color: '#fff', fontSize: 18, fontWeight: '700' },
  emptyText: { color: colors.slate[400], fontSize: 13, marginTop: 6, marginBottom: 24, textAlign: 'center' },
  emptyBtn: { backgroundColor: colors.brand[500], paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  emptyBtnText: { color: '#fff', fontWeight: '600' },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' },
  modal: { backgroundColor: colors.slate[900], borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 28, paddingBottom: 44 },
  modalTitle: { color: '#fff', fontSize: 20, fontWeight: '700', marginBottom: 6 },
  modalSubtitle: { color: colors.slate[400], fontSize: 13, marginBottom: 20 },
  modalInput: { backgroundColor: colors.slate[800], borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, color: '#fff', fontSize: 18, fontWeight: '600', letterSpacing: 4, marginBottom: 16, borderWidth: 1, borderColor: colors.slate[700], textAlign: 'center' },
  modalBtn: { backgroundColor: colors.brand[500], borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginBottom: 10 },
  modalBtnText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  cancelBtn: { paddingVertical: 12, alignItems: 'center' },
  cancelBtnText: { color: colors.slate[400], fontSize: 14 },
});
