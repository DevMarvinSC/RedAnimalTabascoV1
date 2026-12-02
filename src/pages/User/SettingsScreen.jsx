import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Switch, Alert, ScrollView } from 'react-native';
import { ref, get, update } from 'firebase/database';
import { auth, db } from '../../../firebaseConfig';
import { COLORS } from '../../theme/colors';

export default function SettingsScreen() {
  const [isRescuer, setIsRescuer] = useState(false);
  const user = auth.currentUser;

  useEffect(() => {
    const fetchUserRole = async () => {
      const snapshot = await get(ref(db, `users/${user.uid}/isRescuer`));
      if (snapshot.exists()) setIsRescuer(snapshot.val());
    };
    fetchUserRole();
  }, [user]);

  const handleToggleRescuer = (value) => {
    if (value) {
      Alert.alert(
        '⚠️ Advertencia de Contenido',
        'Al activar el modo rescatista, podrás ver reportes e imágenes sensibles de animales heridos o en riesgo. También recibirás notificaciones de emergencia. ¿Deseas continuar?',
        [
          { text: 'Cancelar', style: 'cancel' },
          { 
            text: 'Acepto', 
            onPress: async () => {
              await update(ref(db, `users/${user.uid}`), { isRescuer: true });
              setIsRescuer(true);
            } 
          }
        ]
      );
    } else {
      Alert.alert(
        'Desactivar Rescatista',
        'Dejarás de recibir notificaciones y de ver los reportes. ¿Estás seguro?',
        [
          { text: 'Cancelar', style: 'cancel' },
          { 
            text: 'Desactivar', 
            style: 'destructive',
            onPress: async () => {
              await update(ref(db, `users/${user.uid}`), { isRescuer: false });
              setIsRescuer(false);
            } 
          }
        ]
      );
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Modo Rescatista</Text>
        <Text style={styles.desc}>
          Activa esta opción si estás dispuesto a recibir alertas de animales en peligro y ayudar en su rescate.
        </Text>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>¿Ser rescatista?</Text>
          <Switch
            value={isRescuer}
            onValueChange={handleToggleRescuer}
            trackColor={{ false: COLORS.border, true: COLORS.accent }}
          />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 20 },
  card: { backgroundColor: COLORS.surface, padding: 20, borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, elevation: 3 },
  title: { fontSize: 20, fontWeight: 'bold', color: COLORS.text, marginBottom: 8 },
  desc: { fontSize: 14, color: COLORS.textLight, lineHeight: 20, marginBottom: 20 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 15 },
  switchLabel: { fontSize: 16, fontWeight: '600', color: COLORS.text },
});