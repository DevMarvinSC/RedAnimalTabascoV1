import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { ref, get } from 'firebase/database';
import { auth, db } from '../../../firebaseConfig';
import { COLORS } from '../../theme/colors';

export default function ReportsScreen({ navigation }) {
  const [isRescuer, setIsRescuer] = useState(null);

  useEffect(() => {
    const checkRole = async () => {
      const snapshot = await get(ref(db, `users/${auth.currentUser.uid}/isRescuer`));
      setIsRescuer(snapshot.exists() ? snapshot.val() : false);
    };
    checkRole();
  }, []);

  if (isRescuer === null) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>🚨 Reportes de Animales</Text>
      <Text style={styles.subtitle}>Ayuda a los animales en situación de riesgo</Text>

      <TouchableOpacity
        style={styles.optionCard}
        onPress={() => navigation.navigate('CreateReport')}
      >
        <Text style={styles.optionIcon}>📝</Text>
        <View style={styles.optionTextContainer}>
          <Text style={styles.optionTitle}>Crear un reporte</Text>
          <Text style={styles.optionDesc}>Notifica un animal abandonado, herido o maltratado</Text>
        </View>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.optionCard}
        onPress={() => navigation.navigate('MyReports')}
      >
        <Text style={styles.optionIcon}>📂</Text>
        <View style={styles.optionTextContainer}>
          <Text style={styles.optionTitle}>Mis reportes</Text>
          <Text style={styles.optionDesc}>Gestiona las alertas que has creado</Text>
        </View>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>

      {isRescuer && (
        <TouchableOpacity
          style={[styles.optionCard, { backgroundColor: '#FFF3E0', borderColor: COLORS.primary, borderWidth: 1 }]}
          onPress={() => navigation.navigate('ReportsWall')}
        >
          <Text style={styles.optionIcon}>🚑</Text>
          <View style={styles.optionTextContainer}>
            <Text style={[styles.optionTitle, { color: COLORS.primary }]}>Muro de alertas (Rescatistas)</Text>
            <Text style={styles.optionDesc}>Atiende los reportes de la comunidad</Text>
          </View>
          <Text style={[styles.arrow, { color: COLORS.primary }]}>›</Text>
        </TouchableOpacity>
      )}

      {!isRescuer && (
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            💡 Si quieres ver y atender los reportes de otros usuarios, activa el <Text style={{ fontWeight: 'bold' }}>Modo Rescatista</Text> en la configuración (⚙️).
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { padding: 20 },
  header: { fontSize: 22, fontWeight: 'bold', color: COLORS.text, marginBottom: 4 },
  subtitle: { fontSize: 14, color: COLORS.textLight, marginBottom: 24 },
  optionCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface,
    borderRadius: 12, padding: 18, marginBottom: 14, shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 3,
  },
  optionIcon: { fontSize: 32, marginRight: 14 },
  optionTextContainer: { flex: 1 },
  optionTitle: { fontSize: 17, fontWeight: 'bold', color: COLORS.text },
  optionDesc: { fontSize: 13, color: COLORS.textLight, marginTop: 2 },
  arrow: { fontSize: 26, color: COLORS.border, marginLeft: 8 },
  infoBox: { marginTop: 20, padding: 16, backgroundColor: '#E3F2FD', borderRadius: 10 },
  infoText: { color: '#1565C0', fontSize: 14, lineHeight: 20 },
});