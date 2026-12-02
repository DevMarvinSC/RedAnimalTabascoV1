import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity, Alert, Switch } from 'react-native';
import { ref, onValue, update, remove } from 'firebase/database';
import { auth, db } from '../../../firebaseConfig';
import { COLORS } from '../../theme/colors';

export default function MyReportsScreen({ navigation }) {
  const [myReports, setMyReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = auth.currentUser;
    const reportsRef = ref(db, 'reports');
    
    const unsubscribe = onValue(reportsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const filtered = Object.keys(data)
          .map(key => ({ id: key, ...data[key] }))
          .filter(r => r.reporterId === user.uid)
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setMyReports(filtered);
      } else {
        setMyReports([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const toggleActive = async (report) => {
    if (report.status === 'Resuelto') {
      return Alert.alert('No permitido', 'No puedes ocultar un reporte que ya fue resuelto por un rescatista.');
    }

    try {
      // Actualizamos directamente en Firebase
      await update(ref(db, `reports/${report.id}`), { isActive: !report.isActive });
    } catch (error) {
      Alert.alert('Error', 'No se pudo actualizar el reporte.');
    }
  };

  const handleDelete = (report) => {
    if (report.status === 'Resuelto') {
      return Alert.alert('No permitido', 'No puedes eliminar un reporte que ya fue resuelto, forma parte del historial.');
    }

    Alert.alert(
      'Eliminar reporte',
      '¿Estás seguro de que quieres eliminar este reporte? Esta acción no se puede deshacer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await remove(ref(db, `reports/${report.id}`));
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar el reporte.');
            }
          }
        }
      ]
    );
  };

  const renderReport = ({ item }) => {
    const isResolved = item.status === 'Resuelto';
    // Si isActive no existe (reportes viejos), asumimos que está activo
    const isVisible = item.isActive !== false; 

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={[styles.badge, isResolved ? styles.badgeSuccess : styles.badgeDanger]}>
            <Text style={styles.badgeText}>{item.status}</Text>
          </View>
          <Text style={styles.reportType}>{item.type}</Text>
        </View>
        
        <Text style={styles.dateText}>
          {new Date(item.createdAt).toLocaleDateString('es-MX')}
        </Text>
        <Text style={styles.description} numberOfLines={2}>{item.description}</Text>
        
        {/* Sección de Acciones */}
        <View style={styles.actionRow}>
          <View>
            <Text style={styles.switchLabel}>Reporte visible</Text>
            <Text style={styles.switchSub}>
              {isVisible ? 'Los rescatistas pueden verlo' : 'Oculto de la lista'}
            </Text>
          </View>
          <Switch
            value={isVisible}
            onValueChange={() => toggleActive(item)}
            trackColor={{ false: COLORS.border, true: COLORS.accent }}
            disabled={isResolved}
          />
        </View>

        {/* Botón de eliminar (solo si no está resuelto) */}
        {!isResolved && (
          <TouchableOpacity 
            style={styles.deleteBtn} 
            onPress={() => handleDelete(item)}
          >
            <Text style={styles.deleteBtnText}>🗑️ Eliminar reporte</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {myReports.length === 0 ? (
        <View style={styles.centered}>
          <Text style={styles.emptyIcon}>📝</Text>
          <Text style={styles.emptyText}>No has creado reportes</Text>
        </View>
      ) : (
        <FlatList
          data={myReports}
          renderItem={renderReport}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 16 },
  card: { 
    backgroundColor: COLORS.surface, 
    borderRadius: 12, 
    padding: 16, 
    marginBottom: 14, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 2 }, 
    shadowOpacity: 0.05, 
    elevation: 3 
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  badgeSuccess: { backgroundColor: '#E8F5E9' },
  badgeDanger: { backgroundColor: '#FFEBEE' },
  badgeText: { fontSize: 11, fontWeight: 'bold' },
  reportType: { fontSize: 13, fontWeight: 'bold', color: COLORS.primary },
  dateText: { fontSize: 11, color: COLORS.textLight, marginBottom: 6 },
  description: { fontSize: 14, color: COLORS.text, marginBottom: 12 },
  
  actionRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    borderTopWidth: 1, 
    borderTopColor: COLORS.border, 
    paddingTop: 12,
    marginBottom: 8
  },
  switchLabel: { fontSize: 14, fontWeight: 'bold', color: COLORS.text },
  switchSub: { fontSize: 11, color: COLORS.textLight },
  
  deleteBtn: {
    marginTop: 8,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.danger,
    alignItems: 'center',
  },
  deleteBtnText: { color: COLORS.danger, fontWeight: 'bold', fontSize: 13 },
  
  emptyIcon: { fontSize: 60, marginBottom: 10 },
  emptyText: { fontSize: 16, fontWeight: 'bold', color: COLORS.text },
});