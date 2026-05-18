/**
 * Mobile QR Scanner Screen
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator
} from 'react-native';
import { BarCodeScanner } from 'expo-barcode-scanner';
import * as Location from 'expo-location';
import { qrAPI, orgAPI } from '../../services/api';
import { colors } from '../../utils/theme';

export default function QRScanScreen() {
  const [hasPermission, setHasPermission] = useState(null);
  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeOrg, setActiveOrg] = useState(null);
  const cooldownRef = useRef(false);

  useEffect(() => {
    (async () => {
      const { status } = await BarCodeScanner.requestPermissionsAsync();
      setHasPermission(status === 'granted');
      // Load first org
      try {
        const { data } = await orgAPI.list();
        if (data.organizations?.length > 0) setActiveOrg(data.organizations[0]);
      } catch {}
    })();
  }, []);

  const handleScan = async ({ data }) => {
    if (scanned || cooldownRef.current) return;
    cooldownRef.current = true;
    setScanned(true);
    setLoading(true);

    try {
      let token = data;
      // Try parsing JSON payload from QR
      try {
        const parsed = JSON.parse(data);
        if (parsed.token) token = parsed.token;
      } catch {}

      // Get location
      let gps = {};
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const loc = await Location.getCurrentPositionAsync({});
          gps = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
        }
      } catch {}

      await qrAPI.scan({ token, ...gps });
      Alert.alert('✅ Attendance Recorded!', 'Your attendance has been marked successfully.', [
        { text: 'OK', onPress: () => { setScanned(false); cooldownRef.current = false; } }
      ]);
    } catch (err) {
      Alert.alert('❌ Scan Failed', err.response?.data?.error || 'Invalid or expired QR code', [
        { text: 'Try Again', onPress: () => { setScanned(false); cooldownRef.current = false; } }
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (hasPermission === null) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={colors.brand[500]} size="large" />
        <Text style={styles.permText}>Requesting camera permission...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.centered}>
        <Text style={styles.icon}>📷</Text>
        <Text style={styles.permTitle}>Camera Access Required</Text>
        <Text style={styles.permText}>Please allow camera access to scan QR codes.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Camera */}
      <BarCodeScanner
        onBarCodeScanned={scanned ? undefined : handleScan}
        style={StyleSheet.absoluteFillObject}
        barCodeTypes={[BarCodeScanner.Constants.BarCodeType.qr]}
      />

      {/* Overlay */}
      <View style={styles.overlay}>
        {/* Top */}
        <View style={styles.overlaySection}>
          <Text style={styles.title}>Scan QR Code</Text>
          <Text style={styles.subtitle}>Point camera at the attendance QR code</Text>
        </View>

        {/* Center with finder */}
        <View style={styles.finderRow}>
          <View style={styles.overlaySide} />
          <View style={styles.finder}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
            {loading && (
              <View style={styles.scanningOverlay}>
                <ActivityIndicator color={colors.brand[500]} size="large" />
                <Text style={styles.scanningText}>Processing...</Text>
              </View>
            )}
          </View>
          <View style={styles.overlaySide} />
        </View>

        {/* Bottom */}
        <View style={styles.overlayBottom}>
          {scanned && !loading && (
            <TouchableOpacity style={styles.rescanBtn} onPress={() => { setScanned(false); cooldownRef.current = false; }}>
              <Text style={styles.rescanText}>↺ Scan Again</Text>
            </TouchableOpacity>
          )}
          {activeOrg && (
            <View style={styles.orgBadge}>
              <Text style={styles.orgBadgeText}>📍 {activeOrg.name}</Text>
            </View>
          )}
          <Text style={styles.hint}>Align the QR code within the frame</Text>
        </View>
      </View>
    </View>
  );
}

const FINDER_SIZE = 260;
const CORNER_SIZE = 24;
const CORNER_WIDTH = 3;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  centered: { flex: 1, backgroundColor: colors.slate[950], alignItems: 'center', justifyContent: 'center', padding: 24 },
  icon: { fontSize: 48, marginBottom: 16 },
  permTitle: { color: '#fff', fontSize: 20, fontWeight: '700', marginBottom: 8 },
  permText: { color: colors.slate[400], fontSize: 14, textAlign: 'center', marginTop: 8 },
  overlay: { flex: 1 },
  overlaySection: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 24,
  },
  title: { color: '#fff', fontSize: 22, fontWeight: '700' },
  subtitle: { color: 'rgba(255,255,255,0.6)', fontSize: 13, marginTop: 4 },
  finderRow: { flexDirection: 'row', height: FINDER_SIZE },
  overlaySide: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)' },
  finder: {
    width: FINDER_SIZE, height: FINDER_SIZE,
    position: 'relative',
  },
  corner: {
    position: 'absolute', width: CORNER_SIZE, height: CORNER_SIZE,
    borderColor: colors.brand[400],
  },
  topLeft: { top: 0, left: 0, borderTopWidth: CORNER_WIDTH, borderLeftWidth: CORNER_WIDTH },
  topRight: { top: 0, right: 0, borderTopWidth: CORNER_WIDTH, borderRightWidth: CORNER_WIDTH },
  bottomLeft: { bottom: 0, left: 0, borderBottomWidth: CORNER_WIDTH, borderLeftWidth: CORNER_WIDTH },
  bottomRight: { bottom: 0, right: 0, borderBottomWidth: CORNER_WIDTH, borderRightWidth: CORNER_WIDTH },
  scanningOverlay: {
    ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  scanningText: { color: '#fff', fontSize: 13, fontWeight: '500' },
  overlayBottom: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center', justifyContent: 'flex-start', paddingTop: 28, gap: 12,
  },
  rescanBtn: { backgroundColor: colors.brand[500], paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  rescanText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  orgBadge: { backgroundColor: 'rgba(255,255,255,0.12)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  orgBadgeText: { color: '#fff', fontSize: 13, fontWeight: '500' },
  hint: { color: 'rgba(255,255,255,0.4)', fontSize: 12 },
});
