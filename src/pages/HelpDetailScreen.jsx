import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Image } from 'react-native';
import * as Linking from 'expo-linking';
import { COLORS } from '../theme/colors';
import { associations } from '../data/associations';

// Función auxiliar para valores por defecto
const getOrDefault = (value, fallback = 'No Proporcionado') => {
  if (value === null || value === undefined || value === '' || value === ' ') return fallback;
  return value;
};

export default function HelpDetailScreen({ route }) {
  const { associationId } = route.params;
  
  // Buscamos la asociación por ID en el array compartido
  const data = associations.find(a => a.id === associationId);

  // Si por alguna razón no se encuentra, mostramos fallback
  if (!data) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Asociación no encontrada</Text>
      </View>
    );
  }

  const handleOpenLink = async (url) => {
    if (url === 'No Proporcionado') {
      Alert.alert('No disponible', 'Esta asociación aún no ha proporcionado este dato.');
      return;
    }
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'No se pudo abrir el enlace.');
      }
    } catch (error) {
      Alert.alert('Error', 'Ocurrió un problema al abrir el enlace.');
    }
  };

  const getMapsUrl = () => {
    if (!data.location) return 'No Proporcionado';
    const query = encodeURIComponent(data.location);
    return `https://www.google.com/maps/search/?api=1&query=${query}`;
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      
      {/* Logo y Nombre */}
      <View style={styles.headerSection}>
        <Image source={data.logo} style={styles.logoLarge} />
        <Text style={styles.title}>{data.name}</Text>
      </View>

      <Text style={styles.description}>{data.description}</Text>

      {/* Tabla de Necesidades */}
      <Text style={styles.sectionTitle}>¿Qué necesitan?</Text>
      <View style={styles.table}>
        <View style={[styles.row, styles.headerRow]}>
          <Text style={[styles.cell, styles.headerCell, styles.keyCol]}>Tipo</Text>
          <Text style={[styles.cell, styles.headerCell, styles.valueCol]}>Detalle</Text>
        </View>
        {data.tableData.map((item, index) => (
          <View key={index} style={[styles.row, index % 2 === 0 ? styles.rowEven : styles.rowOdd]}>
            <Text style={[styles.cell, styles.keyCol, styles.keyText]}>{item.key}</Text>
            <Text style={[styles.cell, styles.valueCol, styles.valueText]}>{item.value}</Text>
          </View>
        ))}
      </View>

      {/* Contacto y Ubicación */}
      <Text style={styles.sectionTitle}>Contacto y Ubicación</Text>

      <TouchableOpacity style={styles.actionButton} onPress={() => handleOpenLink(data.contactPage ? `{data.contactPage}` : 'No Proporcionado')}>
        <Text style={styles.actionButtonText}>✅ Página Oficial</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.actionButton} onPress={() => handleOpenLink(data.contactPhone ? `tel:${data.contactPhone}` : 'No Proporcionado')}>
        <Text style={styles.actionButtonText}>📞 Llamar: {getOrDefault(data.contactPhone)}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.actionButton} onPress={() => handleOpenLink(data.contactEmail ? `mailto:${data.contactEmail}` : 'No Proporcionado')}>
        <Text style={styles.actionButtonText}>✉️ Enviar correo: {getOrDefault(data.contactEmail)}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.actionButton} onPress={() => handleOpenLink(getMapsUrl())}>
        <Text style={styles.actionButtonText}>📍 Ubicación: {getOrDefault(data.location)}</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={[styles.actionButton, styles.donateButton]} 
        onPress={() => handleOpenLink(data.donationUrl ? data.donationUrl : 'No Proporcionado')}
      >
        <Text style={[styles.actionButtonText, styles.donateText]}>❤️ Donar / Apoyar</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20, paddingBottom: 40 },
  headerSection: { alignItems: 'center', marginBottom: 20 },
  logoLarge: { 
    width: 100, 
    height: 100, 
    borderRadius: 50, 
    marginBottom: 12,
    backgroundColor: COLORS.border,
  },
  title: { fontSize: 24, fontWeight: 'bold', color: COLORS.text, textAlign: 'center' },
  description: { fontSize: 15, color: COLORS.textLight, lineHeight: 22, marginBottom: 20, textAlign: 'center' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.text, marginTop: 10, marginBottom: 12 },
  
  table: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, overflow: 'hidden', marginBottom: 20 },
  row: { flexDirection: 'row', paddingVertical: 12, paddingHorizontal: 10 },
  headerRow: { backgroundColor: COLORS.primary },
  rowEven: { backgroundColor: COLORS.surface },
  rowOdd: { backgroundColor: COLORS.background },
  cell: { fontSize: 14, color: COLORS.text },
  headerCell: { fontWeight: 'bold', color: '#fff', fontSize: 15 },
  keyCol: { flex: 1, paddingRight: 8 },
  valueCol: { flex: 2 },
  keyText: { fontWeight: '600', color: COLORS.secondary },
  valueText: { color: COLORS.textLight },
  
  actionButton: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    alignItems: 'center',
  },
  actionButtonText: { fontSize: 15, color: COLORS.text, fontWeight: '600' },
  donateButton: { backgroundColor: COLORS.primary, borderColor: COLORS.primary, marginTop: 10 },
  donateText: { color: '#fff' },
});