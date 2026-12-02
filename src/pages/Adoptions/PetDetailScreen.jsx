import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import { ref, get } from 'firebase/database';
import * as Linking from 'expo-linking';
import { db } from '../../../firebaseConfig';
import { COLORS } from '../../theme/colors';

export default function PetDetailScreen({ route }) {
  const { pet } = route.params;
  const [ownerData, setOwnerData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Función auxiliar para valores por defecto
  const getOrDefault = (value) => (!value || value === ' ') ? 'No Proporcionado' : value;

  useEffect(() => {
    const fetchOwner = async () => {
      try {
        const snapshot = await get(ref(db, `users/${pet.ownerId}`));
        if (snapshot.exists()) {
          setOwnerData(snapshot.val());
        }
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };
    fetchOwner();
  }, [pet.ownerId]);

  const handleContact = async (url) => {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      Alert.alert('Error', 'No se pudo abrir esta acción');
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Imagen */}
      {pet.imageBase64 && (
        <Image source={{ uri: `data:image/jpeg;base64,${pet.imageBase64}` }} style={styles.image} />
      )}

      {/* Datos de la mascota */}
      <View style={styles.section}>
        <Text style={styles.petName}>{pet.name}</Text>
        <Text style={styles.petSpecies}>{pet.species} · {pet.breed}</Text>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Edad:</Text>
          <Text style={styles.infoValue}>{getOrDefault(pet.age)}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Género:</Text>
          <Text style={styles.infoValue}>{getOrDefault(pet.gender)}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Salud:</Text>
          <Text style={styles.infoValue}>{getOrDefault(pet.health)}</Text>
        </View>
        
        <Text style={styles.description}>{pet.description}</Text>
      </View>

      {/* Datos de contacto del dueño */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Contacto del dueño</Text>
        
        <Text style={styles.contactText}>👤 {getOrDefault(ownerData?.name || pet.ownerName)}</Text>
        <Text style={styles.contactText}>📍 {getOrDefault(ownerData?.address)}</Text>
        <Text style={styles.contactText}>📞 {getOrDefault(ownerData?.phone)}</Text>
        <Text style={styles.contactText}>✉️ {getOrDefault(ownerData?.email)}</Text>

        {/* Botones de acción */}
        <View style={styles.buttonRow}>
          {ownerData?.phone && ownerData.phone !== 'No Proporcionado' && (
            <TouchableOpacity style={styles.actionButton} onPress={() => handleContact(`tel:${ownerData.phone}`)}>
              <Text style={styles.actionButtonText}>📞 Llamar</Text>
            </TouchableOpacity>
          )}
          {ownerData?.email && ownerData.email !== 'No Proporcionado' && (
            <TouchableOpacity style={styles.actionButton} onPress={() => handleContact(`mailto:${ownerData.email}`)}>
              <Text style={styles.actionButtonText}>✉️ Correo</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { paddingBottom: 40 },
  image: { width: '100%', height: 250, resizeMode: 'cover' },
  section: { padding: 20, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  petName: { fontSize: 26, fontWeight: 'bold', color: COLORS.text },
  petSpecies: { fontSize: 16, color: COLORS.primary, fontWeight: '600', marginBottom: 16, textTransform: 'capitalize' },
  infoRow: { flexDirection: 'row', marginBottom: 8 },
  infoLabel: { fontWeight: 'bold', color: COLORS.text, width: 80 },
  infoValue: { color: COLORS.textLight, flex: 1 },
  description: { marginTop: 16, fontSize: 15, color: COLORS.text, lineHeight: 22, fontStyle: 'italic' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.text, marginBottom: 12 },
  contactText: { fontSize: 15, color: COLORS.text, marginBottom: 8 },
  buttonRow: { flexDirection: 'row', marginTop: 16, gap: 10 },
  actionButton: { backgroundColor: COLORS.primary, paddingVertical: 12, paddingHorizontal: 20, borderRadius: 8, flex: 1, alignItems: 'center' },
  actionButtonText: { color: '#fff', fontWeight: 'bold' },
});