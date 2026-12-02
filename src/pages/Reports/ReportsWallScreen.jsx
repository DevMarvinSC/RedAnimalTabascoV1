import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, Image, TouchableOpacity } from 'react-native';
import { ref, onValue } from 'firebase/database';
import { db } from '../../../firebaseConfig';
import { COLORS } from '../../theme/colors';

export default function ReportsWallScreen({ navigation }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const reportsRef = ref(db, 'reports');
    const unsubscribe = onValue(reportsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const list = Object.keys(data)
          .map(key => ({ id: key, ...data[key] }))
          .filter(r => r.isActive !== false) // 👈 Ocultar los desactivados por el usuario
          .sort((a, b) => {
            // Primero los Pendientes/En Atención, luego los Resueltos. Y dentro de cada grupo, los más recientes.
            if (a.status === 'Resuelto' && b.status !== 'Resuelto') return 1;
            if (a.status !== 'Resuelto' && b.status === 'Resuelto') return -1;
            return new Date(b.createdAt) - new Date(a.createdAt);
          });
        setReports(list);
      } else {
        setReports([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const renderReport = ({ item }) => {
    const isResolved = item.status === 'Resuelto';

    return (
      <TouchableOpacity 
        style={[styles.card, isResolved && styles.cardResolved]} 
        onPress={() => navigation.navigate('ReportDetail', { report: item })}
        activeOpacity={0.8}
      >
        <View style={styles.cardHeader}>
          <View style={[styles.badge, isResolved ? styles.badgeSuccess : styles.badgeDanger]}>
            <Text style={styles.badgeText}>{item.status}</Text>
          </View>
          <Text style={styles.reportType}>{item.type}</Text>
        </View>

        {/* Si está resuelto, NO mostramos la imagen y reducimos el texto */}
        {!isResolved && item.imageBase64 && (
          <Image source={{ uri: `data:image/jpeg;base64,${item.imageBase64}` }} style={styles.thumbnail} />
        )}
        
        <View style={styles.cardBody}>
          <Text style={styles.description} numberOfLines={isResolved ? 1 : 2}>
            {item.description}
          </Text>
          {!isResolved && (
            <Text style={styles.reporter}>Reportado por: {item.reporterName}</Text>
          )}
        </View>
      </TouchableOpacity>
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
      {reports.length === 0 ? (
        <View style={styles.centered}>
          <Text style={styles.emptyIcon}>🕊️</Text>
          <Text style={styles.emptyText}>No hay reportes pendientes</Text>
          <Text style={styles.emptySubtext}>¡Esperemos que todo esté bien!</Text>
        </View>
      ) : (
        <FlatList
          data={reports}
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
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  list: { padding: 16 },
  card: {
    backgroundColor: COLORS.surface, borderRadius: 12, marginBottom: 16,
    overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 4, elevation: 3,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgeDanger: { backgroundColor: '#FFEBEE' },
  badgeSuccess: { backgroundColor: '#E8F5E9' },
  badgeText: { fontSize: 12, fontWeight: 'bold', color: COLORS.text },
  reportType: { fontSize: 14, fontWeight: 'bold', color: COLORS.primary },
  thumbnail: { width: '100%', height: 180 },
  cardBody: { padding: 16 },
  description: { fontSize: 14, color: COLORS.text, marginBottom: 8, lineHeight: 20 },
  reporter: { fontSize: 12, color: COLORS.textLight, fontStyle: 'italic' },
  emptyIcon: { fontSize: 60, marginBottom: 10 },
  emptyText: { fontSize: 16, fontWeight: 'bold', color: COLORS.text },
  emptySubtext: { fontSize: 13, color: COLORS.textLight, marginTop: 4 },
});