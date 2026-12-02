import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Alert } from 'react-native';
import { ref, update } from 'firebase/database';
import * as Linking from 'expo-linking';
import { db } from '../../../firebaseConfig';
import { COLORS } from '../../theme/colors';

export default function ReportDetailScreen({ route, navigation }) {
  const { report } = route.params;
  const [currentStatus, setCurrentStatus] = useState(report.status || 'Pendiente');

  // Variable de control: true si ya está resuelto
  const isResolved = currentStatus === 'Resuelto';

  const openMaps = async () => {
    if (!report.location) return;
    const { latitude, longitude } = report.location;
    const url = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
    
    try {
      await Linking.openURL(url);
    } catch (error) {
      Alert.alert('Error', 'No se pudo abrir Google Maps');
    }
  };

  const changeStatus = async (newStatus) => {
    if (isResolved) return; // Protección extra por si acaso

    try {
      await update(ref(db, `reports/${report.id}`), { status: newStatus });
      setCurrentStatus(newStatus);
      Alert.alert('Estado actualizado', `El reporte ahora está: ${newStatus}`);
    } catch (error) {
      Alert.alert('Error', 'No se pudo actualizar el estado');
    }
  };

  const callReporter = async () => {
    if (report.reporterPhone && report.reporterPhone !== 'No Proporcionado') {
      const url = `tel:${report.reporterPhone}`;
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'No se puede realizar la llamada en este dispositivo.');
      }
    } else {
      Alert.alert('Sin teléfono', 'El reportante no proporcionó un número de contacto.');
    }
  };

  const formatDate = (isoString) => {
    if (!isoString) return 'Fecha desconocida';
    const d = new Date(isoString);
    return d.toLocaleDateString('es-MX', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      
      {/* Imagen del reporte */}
      {report.imageBase64 && (
        <Image source={{ uri: `data:image/jpeg;base64,${report.imageBase64}` }} style={styles.image} />
      )}

      {/* Información principal */}
      <View style={styles.infoSection}>
        <View style={styles.headerRow}>
          <Text style={styles.typeTitle}>{report.type}</Text>
          <View style={[styles.badge, isResolved ? styles.badgeSuccess : styles.badgeDanger]}>
            <Text style={styles.badgeText}>{currentStatus}</Text>
          </View>
        </View>
        
        <Text style={styles.dateText}>Reportado el {formatDate(report.createdAt)}</Text>
        <Text style={styles.description}>{report.description}</Text>
      </View>

      {/* Acciones de Rescate */}
      <View style={styles.actionsSection}>
        <Text style={styles.sectionTitle}>Acciones de Rescate</Text>
        
        <TouchableOpacity style={styles.mapsButton} onPress={openMaps}>
          <Text style={styles.mapsButtonText}>🗺️ Abrir ubicación en Google Maps</Text>
        </TouchableOpacity>

        {!isResolved ? (
          <View style={styles.statusRow}>
            <TouchableOpacity 
              style={[styles.statusBtn, currentStatus === 'En Atención' && styles.statusBtnActive]} 
              onPress={() => changeStatus('En Atención')}
            >
              <Text style={styles.statusBtnText}>🚑 En Atención</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.statusBtn, styles.statusBtnResolved]} 
              onPress={() => changeStatus('Resuelto')}
            >
              <Text style={styles.statusBtnText}>✅ Marcar Resuelto</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.resolvedMessage}>
            <Text style={styles.resolvedText}>✅ Este caso ha sido resuelto y cerrado.</Text>
          </View>
        )}
      </View>

      {/* Información del Reportante */}
      <View style={styles.reporterBox}>
        <Text style={styles.reporterTitle}>Información del reportante</Text>
        <Text style={styles.reporterName}>👤 {report.reporterName || 'Anónimo'}</Text>
        
        {/* Condicional: Si está resuelto, ocultamos el teléfono */}
        {!isResolved ? (
          <TouchableOpacity 
            style={[
              styles.callButton, 
              (!report.reporterPhone || report.reporterPhone === 'No Proporcionado') && styles.callButtonDisabled
            ]} 
            onPress={callReporter}
          >
            <Text style={styles.callButtonText}>
              📞 Llamar: {report.reporterPhone || 'No Proporcionado'}
            </Text>
          </TouchableOpacity>
        ) : (
          <Text style={styles.phoneHiddenText}>
            📵 El número de contacto ha sido ocultado porque el caso está cerrado.
          </Text>
        )}
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingBottom: 40 },
  
  image: { width: '100%', height: 250, resizeMode: 'cover' },
  
  infoSection: { padding: 20, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  typeTitle: { fontSize: 24, fontWeight: 'bold', color: COLORS.text },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgeDanger: { backgroundColor: '#FFEBEE' },
  badgeSuccess: { backgroundColor: '#E8F5E9' },
  badgeText: { fontSize: 12, fontWeight: 'bold', color: COLORS.text },
  dateText: { fontSize: 13, color: COLORS.textLight, marginBottom: 12 },
  description: { fontSize: 15, color: COLORS.text, lineHeight: 22 },
  
  actionsSection: { padding: 20, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.text, marginBottom: 12 },
  mapsButton: { 
    backgroundColor: COLORS.surface, 
    padding: 15, 
    borderRadius: 10, 
    borderWidth: 1, 
    borderColor: COLORS.border, 
    alignItems: 'center', 
    marginBottom: 16 
  },
  mapsButtonText: { fontSize: 15, fontWeight: 'bold', color: COLORS.primary },
  
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  statusBtn: { 
    flex: 1, 
    padding: 12, 
    borderRadius: 8, 
    backgroundColor: COLORS.surface, 
    borderWidth: 1, 
    borderColor: COLORS.border, 
    alignItems: 'center' 
  },
  statusBtnActive: { backgroundColor: '#FFF3E0', borderColor: COLORS.primary },
  statusBtnResolved: { backgroundColor: '#E8F5E9', borderColor: COLORS.accent },
  statusBtnText: { fontWeight: 'bold', color: COLORS.text, fontSize: 13 },
  
  resolvedMessage: { 
    padding: 15, 
    backgroundColor: '#E8F5E9', 
    borderRadius: 8, 
    alignItems: 'center' 
  },
  resolvedText: { color: COLORS.accent, fontWeight: 'bold' },
  
  reporterBox: { padding: 20 },
  reporterTitle: { fontSize: 14, fontWeight: 'bold', color: COLORS.textLight, marginBottom: 4 },
  reporterName: { fontSize: 16, color: COLORS.text, marginBottom: 10 },
  callButton: { 
    backgroundColor: COLORS.primary, 
    padding: 12, 
    borderRadius: 8, 
    alignItems: 'center' 
  },
  callButtonDisabled: { backgroundColor: COLORS.border },
  callButtonText: { color: '#fff', fontWeight: 'bold' },
  
  phoneHiddenText: { 
    fontSize: 14, 
    color: COLORS.textLight, 
    fontStyle: 'italic',
    backgroundColor: '#F5F5F5',
    padding: 12,
    borderRadius: 8,
  }
});