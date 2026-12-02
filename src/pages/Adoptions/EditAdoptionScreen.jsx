import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { ref, update } from 'firebase/database';
import { db } from '../../../firebaseConfig';
import CustomInput from '../../components/CustomInput';
import CustomButton from '../../components/CustomButton';
import SelectableChip from '../../components/SelectableChip';
import ImagePickerField from '../../components/ImagePickerField';
import { COLORS } from '../../theme/colors';

export default function EditAdoptionScreen({ route, navigation }) {
  const { pet } = route.params;

  const [name, setName] = useState(pet.name);
  const [breed, setBreed] = useState(pet.breed === 'No especificada' ? '' : pet.breed);
  const [description, setDescription] = useState(pet.description);
  
  // Parseamos la especie (por si era "Otro")
  const speciesOptions = ['Perro', 'Gato', 'Hámster', 'Otro'];
  const isCustomSpecies = !speciesOptions.slice(0, 3).includes(pet.species);
  const [species, setSpecies] = useState(isCustomSpecies ? 'Otro' : pet.species);
  const [otherSpecies, setOtherSpecies] = useState(isCustomSpecies ? pet.species : '');
  
  const [gender, setGender] = useState(pet.gender === 'No especificado' ? '' : pet.gender);
  
  // Parseamos la edad (ej. "2 años")
  const [ageNumber, setAgeNumber] = useState(pet.age.split(' ')[0] || '');
  const [ageUnit, setAgeUnit] = useState(pet.age.toLowerCase().includes('mes') ? 'Meses' : 'Años');
  
  const [health, setHealth] = useState(pet.health || '');
  const [imageBase64, setImageBase64] = useState(pet.imageBase64 || null);

  const genderOptions = ['Macho', 'Hembra', 'Desconozco'];
  const ageUnitOptions = ['Meses', 'Años'];
  const healthOptions = ['Saludable', 'En tratamiento', 'Esterilizado', 'Discapacidad'];

  const handleUpdate = async () => {
    if (!name || !species || !description || !health) {
      return Alert.alert('Ups', 'Completa los campos obligatorios');
    }

    try {
      const finalSpecies = species === 'Otro' ? otherSpecies.trim() : species;
      const finalAge = ageNumber ? `${ageNumber} ${ageUnit.toLowerCase()}` : 'No especificada';

      await update(ref(db, `adoptions/${pet.id}`), {
        name,
        species: finalSpecies,
        breed: breed || 'No especificada',
        age: finalAge,
        gender: gender || 'No especificado',
        description,
        health,
        imageBase64: imageBase64,
      });

      Alert.alert('¡Actualizado!', 'Los datos de la mascota han sido actualizados.');
      navigation.goBack();
    } catch (error) {
      console.log(error);
      Alert.alert('Error', 'No se pudo actualizar la publicación.');
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: COLORS.background }}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>✏️ Editar publicación</Text>
        <Text style={styles.subtitle}>Modifica los datos de {pet.name}</Text>

        <ImagePickerField imageBase64={imageBase64} onImagePicked={setImageBase64} />

        <CustomInput label="Nombre *" value={name} onChangeText={setName} placeholder="Ej. Firulais" />

        <View style={styles.fieldWrapper}>
          <Text style={styles.label}>Especie *</Text>
          <View style={styles.chipRow}>
            {speciesOptions.map(opt => (
              <SelectableChip key={opt} label={opt} selected={species === opt} onPress={() => setSpecies(opt)} />
            ))}
          </View>
          {species === 'Otro' && (
            <CustomInput placeholder="¿Cuál especie?" value={otherSpecies} onChangeText={setOtherSpecies} />
          )}
        </View>

        <CustomInput label="Raza" value={breed} onChangeText={setBreed} placeholder="Ej. Mestizo" />

        <View style={styles.fieldWrapper}>
          <Text style={styles.label}>Edad</Text>
          <View style={styles.ageRow}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <CustomInput
                value={ageNumber}
                onChangeText={(text) => setAgeNumber(text.replace(/[^0-9]/g, ''))}
                placeholder="Ej. 2"
                keyboardType="numeric"
              />
            </View>
            <View style={styles.chipRow}>
              {ageUnitOptions.map(opt => (
                <SelectableChip key={opt} label={opt} selected={ageUnit === opt} onPress={() => setAgeUnit(opt)} />
              ))}
            </View>
          </View>
        </View>

        <View style={styles.fieldWrapper}>
          <Text style={styles.label}>Género</Text>
          <View style={styles.chipRow}>
            {genderOptions.map(opt => (
              <SelectableChip key={opt} label={opt} selected={gender === opt} onPress={() => setGender(opt)} />
            ))}
          </View>
        </View>

        <View style={styles.fieldWrapper}>
          <Text style={styles.label}>Estado de salud *</Text>
          <View style={styles.chipRow}>
            {healthOptions.map(opt => (
              <SelectableChip key={opt} label={opt} selected={health === opt} onPress={() => setHealth(opt)} />
            ))}
          </View>
        </View>

        <CustomInput 
          label="Descripción *" 
          value={description} 
          onChangeText={setDescription} 
          multiline
          numberOfLines={4}
          style={{ height: 100, textAlignVertical: 'top' }}
        />

        <CustomButton title="Guardar cambios" onPress={handleUpdate} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, paddingBottom: 60 },
  title: { fontSize: 24, fontWeight: 'bold', color: COLORS.text, marginBottom: 6 },
  subtitle: { fontSize: 14, color: COLORS.textLight, marginBottom: 24 },
  fieldWrapper: { marginBottom: 16 },
  label: { color: COLORS.text, marginBottom: 6, fontWeight: '600' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap' },
  ageRow: { flexDirection: 'row', alignItems: 'flex-start' },
});