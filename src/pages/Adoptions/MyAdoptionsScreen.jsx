import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, Image, TouchableOpacity, Alert } from 'react-native';
import { ref, onValue, remove } from 'firebase/database';
import { auth, db } from '../../../firebaseConfig';
import { COLORS } from '../../theme/colors';

export default function MyAdoptionsScreen({ navigation }) {
  const [myPets, setMyPets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    // Escuchamos TODAS las adopciones y filtramos localmente
    const adoptionsRef = ref(db, 'adoptions');
    const unsubscribe = onValue(adoptionsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        // Filtramos solo las que pertenecen al usuario actual
        const filtered = Object.keys(data)
          .map(key => ({ id: key, ...data[key] }))
          .filter(pet => pet.ownerId === user.uid)
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)); // Más recientes primero
        
        setMyPets(filtered);
      } else {
        setMyPets([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleDelete = (pet) => {
    Alert.alert(
      'Eliminar publicación',
      `¿Estás seguro de que quieres eliminar a ${pet.name}? Esta acción no se puede deshacer.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Eliminar', 
          style: 'destructive',
          onPress: async () => {
            try {
              await remove(ref(db, `adoptions/${pet.id}`));
              Alert.alert('Eliminado', 'La publicación ha sido eliminada.');
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar la publicación.');
            }
          } 
        },
      ]
    );
  };

  const renderPet = ({ item }) => (
    <View style={styles.card}>
      {item.imageBase64 && (
        <Image source={{ uri: `data:image/jpeg;base64,${item.imageBase64}` }} style={styles.petImage} />
      )}
      <View style={styles.cardBody}>
        <View style={styles.cardHeader}>
          <Text style={styles.petName}>{item.name}</Text>
          <Text style={styles.petSpecies}>{item.species}</Text>
        </View>
        <Text style={styles.petInfo}>{item.breed} · {item.age} · {item.gender}</Text>
        <Text style={styles.petHealth}>Salud: {item.health || 'No especificada'}</Text>
        
        {/* Botones de Acción CRUD */}
        <View style={styles.actionRow}>
          <TouchableOpacity 
            style={[styles.actionBtn, styles.editBtn]} 
            onPress={() => navigation.navigate('EditAdoption', { pet: item })}
          >
            <Text style={styles.actionBtnText}>✏️ Editar</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.actionBtn, styles.deleteBtn]} 
            onPress={() => handleDelete(item)}
          >
            <Text style={styles.actionBtnText}>🗑️ Eliminar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {myPets.length === 0 ? (
        <View style={styles.centered}>
          <Text style={styles.emptyIcon}>📋</Text>
          <Text style={styles.emptyText}>No tienes mascotas publicadas</Text>
          <Text style={styles.emptySubtext}>Ve a "Dar en adopción" para publicar una.</Text>
        </View>
      ) : (
        <FlatList
          data={myPets}
          renderItem={renderPet}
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
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    marginBottom: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 3,
  },
  petImage: { width: '100%', height: 180 },
  cardBody: { padding: 16 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  petName: { fontSize: 18, fontWeight: 'bold', color: COLORS.text, flex: 1 },
  petSpecies: { fontSize: 12, fontWeight: 'bold', color: COLORS.primary, textTransform: 'uppercase' },
  petInfo: { fontSize: 13, color: COLORS.textLight, marginBottom: 4, fontStyle: 'italic' },
  petHealth: { fontSize: 13, color: COLORS.secondary, marginBottom: 12 },
  actionRow: { flexDirection: 'row', gap: 10, marginTop: 8 },
  actionBtn: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  editBtn: { backgroundColor: COLORS.accent },
  deleteBtn: { backgroundColor: COLORS.danger },
  actionBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
  emptyIcon: { fontSize: 60, marginBottom: 10 },
  emptyText: { fontSize: 16, fontWeight: 'bold', color: COLORS.text },
  emptySubtext: { fontSize: 13, color: COLORS.textLight, marginTop: 4 },
});