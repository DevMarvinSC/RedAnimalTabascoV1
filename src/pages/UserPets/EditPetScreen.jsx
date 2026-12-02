import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { ref, update } from 'firebase/database';
import { db } from '../../../firebaseConfig';
import CustomInput from '../../components/CustomInput';
import CustomButton from '../../components/CustomButton';
import SelectableChip from '../../components/SelectableChip';
import ImagePickerField from '../../components/ImagePickerField';
import DatePickerField from '../../components/DatePickerField';
import { COLORS } from '../../theme/colors';

export default function EditPetScreen({ route, navigation }) {
  const { pet } = route.params;

  // Estados inicializados con los datos actuales de la mascota
  const [name, setName] = useState(pet.name);
  const [breed, setBreed] = useState(pet.breed === 'No especificada' ? '' : pet.breed);
  const [description, setDescription] = useState(pet.description);
  
  // Especie (parseo por si era "Otro")
  const speciesOptions = ['Perro', 'Gato', 'Hámster', 'Otro'];
  const isCustomSpecies = !speciesOptions.slice(0, 3).includes(pet.species);
  const [species, setSpecies] = useState(isCustomSpecies ? 'Otro' : pet.species);
  const [otherSpecies, setOtherSpecies] = useState(isCustomSpecies ? pet.species : '');
  
  // Género
  const [gender, setGender] = useState(pet.gender === 'No especificado' ? '' : pet.gender);
  
  // Edad (parseo del string guardado, ej. "2 años")
  const [ageNumber, setAgeNumber] = useState(pet.age.split(' ')[0] || '');
  const [ageUnit, setAgeUnit] = useState(pet.age.toLowerCase().includes('mes') ? 'Meses' : 'Años');
  
  // Salud y esterilización
  const [health, setHealth] = useState(pet.health || '');
  const [sterilized, setSterilized] = useState(pet.sterilized === 'No Proporcionado' ? '' : pet.sterilized);
  
  // Fechas (si no existen, string vacío para que el picker use "hoy")
  const [birthDate, setBirthDate] = useState(pet.birthDate !== 'No Proporcionado' ? pet.birthDate : '');
  const [adoptionDate, setAdoptionDate] = useState(pet.adoptionDate !== 'No Proporcionado' ? pet.adoptionDate : '');
  
  // Campos extra
  const [color, setColor] = useState(pet.color === 'No Proporcionado' ? '' : pet.color);
  const [weight, setWeight] = useState(pet.weight === 'No Proporcionado' ? '' : pet.weight);
  const [vetName, setVetName] = useState(pet.vetName === 'No Proporcionado' ? '' : pet.vetName);
  const [allergies, setAllergies] = useState(pet.allergies === 'No Proporcionado' ? '' : pet.allergies);
  
  // Imagen
  const [imageBase64, setImageBase64] = useState(pet.imageBase64 || null);

  const genderOptions = ['Macho', 'Hembra', 'Desconozco'];
  const ageUnitOptions = ['Meses', 'Años'];
  const healthOptions = ['Saludable', 'En tratamiento', 'Discapacidad'];
  const sterilizedOptions = ['Sí', 'No', 'Pendiente'];

  const handleUpdate = async () => {
    if (!name || !species || !description || !health) {
      return Alert.alert('Ups', 'Completa los campos obligatorios');
    }

    try {
      const finalSpecies = species === 'Otro' ? otherSpecies.trim() : species;
      const finalAge = ageNumber ? `${ageNumber} ${ageUnit.toLowerCase()}` : 'No especificada';

      await update(ref(db, `pets/${pet.id}`), {
        name,
        species: finalSpecies,
        breed: breed || 'No especificada',
        age: finalAge,
        gender: gender || 'No especificado',
        description,
        health,
        imageBase64,
        birthDate: birthDate || 'No Proporcionado',
        adoptionDate: adoptionDate || 'No Proporcionado',
        color: color || 'No Proporcionado',
        weight: weight || 'No Proporcionado',
        sterilized: sterilized || 'No Proporcionado',
        vetName: vetName || 'No Proporcionado',
        allergies: allergies || 'No Proporcionado',
      });

      Alert.alert('¡Actualizado!', 'Los datos de la mascota han sido actualizados.');
      navigation.goBack();
    } catch (error) {
      console.log(error);
      Alert.alert('Error', 'No se pudo actualizar la mascota.');
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: COLORS.background }}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>✏️ Editar mascota</Text>
        <Text style={styles.subtitle}>Actualiza los datos de {pet.name}</Text>

        <ImagePickerField imageBase64={imageBase64} onImagePicked={setImageBase64} />

        <CustomInput label="Nombre *" value={name} onChangeText={setName} placeholder="Ej. Luna" />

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

        <CustomInput label="Raza" value={breed} onChangeText={setBreed} placeholder="Ej. Labrador" />

        <View style={styles.fieldWrapper}>
          <Text style={styles.label}>Edad</Text>
          <View style={styles.ageRow}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <CustomInput
                value={ageNumber}
                onChangeText={(text) => setAgeNumber(text.replace(/[^0-9]/g, ''))}
                placeholder="Ej. 3"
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

        {/* Fechas con DatePickerField */}
        <DatePickerField
          label="Fecha de nacimiento"
          value={birthDate}
          onChange={setBirthDate}
          mode="past"
          placeholder="Seleccionar fecha de nacimiento"
        />
        <DatePickerField
          label="Fecha de adopción"
          value={adoptionDate}
          onChange={setAdoptionDate}
          mode="past"
          placeholder="Seleccionar fecha de adopción"
        />

        <CustomInput label="Color" value={color} onChangeText={setColor} placeholder="Ej. Dorado" />
        <CustomInput label="Peso" value={weight} onChangeText={setWeight} placeholder="Ej. 25 kg" />

        <View style={styles.fieldWrapper}>
          <Text style={styles.label}>¿Esterilizado?</Text>
          <View style={styles.chipRow}>
            {sterilizedOptions.map(opt => (
              <SelectableChip key={opt} label={opt} selected={sterilized === opt} onPress={() => setSterilized(opt)} />
            ))}
          </View>
        </View>

        <CustomInput label="Veterinario de cabecera" value={vetName} onChangeText={setVetName} placeholder="Ej. Clínica VetPet" />
        <CustomInput label="Alergias conocidas" value={allergies} onChangeText={setAllergies} placeholder="Ej. Al pollo" />

        <CustomInput 
          label="Descripción *" 
          value={description} 
          onChangeText={setDescription} 
          placeholder="Cuéntanos sobre su personalidad..."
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