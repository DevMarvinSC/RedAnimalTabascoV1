import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, Image, TouchableOpacity } from 'react-native';
import { ref, onValue } from 'firebase/database';
import { db } from '../../../firebaseConfig';
import { COLORS } from '../../theme/colors';

export default function AdoptScreen({navigation}) {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);

  

  const shuffleArray = (array) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  useEffect(() => {
    const petsRef = ref(db, 'adoptions');
    
    const unsubscribe = onValue(petsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const petsArray = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        }));
        setPets(shuffleArray(petsArray));
      } else {
        setPets([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Cargando mascotas...</Text>
      </View>
    );
  }

  const renderPet = ({ item }) => (
    <TouchableOpacity 
    style={styles.card} 
    onPress={() => navigation.navigate('PetDetail', { pet: item })}
    activeOpacity={0.9}
  >
    
    <View style={styles.card}>
      {/* Renderizado de imagen Base64 */}
      {item.imageBase64 && (
        <Image 
          source={{ uri: `data:image/jpeg;base64,${item.imageBase64}` }} 
          style={styles.petImage} 
        />
      )}
      
      <View style={styles.cardBody}>
        <View style={styles.cardHeader}>
          <Text style={styles.petName}>{item.name}</Text>
          <Text style={styles.petSpecies}>{item.species}</Text>
        </View>
        <Text style={styles.petInfo}>{item.breed} · {item.age} · {item.gender}</Text>
        <Text style={styles.petDesc} numberOfLines={3}>{item.description}</Text>
        <Text style={styles.owner}>Publicado por: {item.ownerName}</Text>
      </View>
    </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {pets.length === 0 ? (
        <View style={styles.centered}>
          <Text style={styles.emptyIcon}>🐾</Text>
          <Text style={styles.emptyText}>Aún no hay mascotas en adopción</Text>
          <Text style={styles.emptySubtext}>¡Sé el primero en publicar una!</Text>
        </View>
      ) : (
        <FlatList
          data={pets}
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
  loadingText: { marginTop: 10, color: COLORS.textLight },
  list: { padding: 16 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    marginBottom: 14,
    overflow: 'hidden', // Para que la imagen respete los bordes redondeados
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 3,
  },
  petImage: { 
    width: '100%', 
    height: 200, 
    backgroundColor: COLORS.border 
  },
  cardBody: { padding: 16 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  petName: { fontSize: 18, fontWeight: 'bold', color: COLORS.text, flex: 1 },
  petSpecies: { fontSize: 12, fontWeight: 'bold', color: COLORS.primary, textTransform: 'uppercase' },
  petInfo: { fontSize: 13, color: COLORS.textLight, marginBottom: 8, fontStyle: 'italic' },
  petDesc: { fontSize: 14, color: COLORS.text, marginBottom: 10, lineHeight: 20 },
  owner: { fontSize: 12, color: COLORS.textLight, borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 8 },
  emptyIcon: { fontSize: 60, marginBottom: 10 },
  emptyText: { fontSize: 16, fontWeight: 'bold', color: COLORS.text },
  emptySubtext: { fontSize: 13, color: COLORS.textLight, marginTop: 4 },
});