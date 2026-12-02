import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { ref, push, set } from 'firebase/database';
import { auth, db } from '../../../firebaseConfig';
import CustomInput from '../../components/CustomInput';
import CustomButton from '../../components/CustomButton';
import SelectableChip from '../../components/SelectableChip';
import ImagePickerField from '../../components/ImagePickerField';
import { COLORS } from '../../theme/colors';
import DatePickerField from '../../components/DatePickerField';

export default function AddPetScreen({ navigation }) {
    const [name, setName] = useState('');
    const [breed, setBreed] = useState('');
    const [description, setDescription] = useState('');
    const [species, setSpecies] = useState('');
    const [otherSpecies, setOtherSpecies] = useState('');
    const [gender, setGender] = useState('');
    const [ageNumber, setAgeNumber] = useState('');
    const [ageUnit, setAgeUnit] = useState('Años');
    const [health, setHealth] = useState('');
    const [imageBase64, setImageBase64] = useState(null);

    // Campos extra
    const [birthDate, setBirthDate] = useState('');
    const [adoptionDate, setAdoptionDate] = useState('');
    const [color, setColor] = useState('');
    const [weight, setWeight] = useState('');
    const [sterilized, setSterilized] = useState('');
    const [vetName, setVetName] = useState('');
    const [allergies, setAllergies] = useState('');

    const speciesOptions = ['Perro', 'Gato', 'Hámster', 'Otro'];
    const genderOptions = ['Macho', 'Hembra', 'Desconozco'];
    const ageUnitOptions = ['Meses', 'Años'];
    const healthOptions = ['Saludable', 'En tratamiento', 'Discapacidad'];
    const sterilizedOptions = ['Sí', 'No', 'Pendiente'];

    const handleSubmit = async () => {
        if (!name || !species || !description || !health) {
            return Alert.alert('Ups', 'Completa los campos obligatorios');
        }
        if (!imageBase64) {
            return Alert.alert('Ups', 'Sube una fotografía de la mascota');
        }

        const user = auth.currentUser;
        if (!user) return Alert.alert('Error', 'Debes iniciar sesión');

        try {
            const finalSpecies = species === 'Otro' ? otherSpecies.trim() : species;
            const finalAge = ageNumber ? `${ageNumber} ${ageUnit.toLowerCase()}` : 'No especificada';

            const newPetRef = push(ref(db, 'pets'));
            await set(newPetRef, {
                name,
                species: finalSpecies,
                breed: breed || 'No especificada',
                age: finalAge,
                gender: gender || 'No especificado',
                description,
                health,
                imageBase64,
                // Nuevos campos
                birthDate: birthDate || 'No Proporcionado',
                adoptionDate: adoptionDate || 'No Proporcionado',
                color: color || 'No Proporcionado',
                weight: weight || 'No Proporcionado',
                sterilized: sterilized || 'No Proporcionado',
                vetName: vetName || 'No Proporcionado',
                allergies: allergies || 'No Proporcionado',
                // Metadata
                ownerId: user.uid,
                createdAt: new Date().toISOString(),
            });

            Alert.alert('¡Registrada!', 'La mascota ha sido agregada a tu familia.');
            navigation.goBack();
        } catch (error) {
            console.log(error);
            Alert.alert('Error', 'No se pudo guardar la mascota.');
        }
    };

    return (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: COLORS.background }}>
            <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
                <Text style={styles.title}>🐾 Agregar mascota</Text>
                <Text style={styles.subtitle}>Registra los datos de tu compañero</Text>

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


                <DatePickerField label="Fecha de nacimiento" value={birthDate} onChange={setBirthDate} mode="past" placeholder="Seleccionar fecha de nacimiento" />
                <DatePickerField label="Fecha de adopción" value={adoptionDate} onChange={setAdoptionDate} mode="past" placeholder="Seleccionar fecha de adopción"/>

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

                <CustomButton title="Agregar mascota" onPress={handleSubmit} />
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