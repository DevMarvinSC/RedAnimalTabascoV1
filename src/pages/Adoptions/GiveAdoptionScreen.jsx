import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { ref, push, set } from 'firebase/database';
import { auth, db } from '../../../firebaseConfig';
import CustomInput from '../../components/CustomInput';
import CustomButton from '../../components/CustomButton';
import SelectableChip from '../../components/SelectableChip';
import ImagePickerField from '../../components/ImagePickerField';
import { COLORS } from '../../theme/colors';

export default function GiveAdoptionScreen({ navigation }) {
    // Campos de texto
    const [name, setName] = useState('');
    const [breed, setBreed] = useState('');
    const [description, setDescription] = useState('');
    const [health, setHealth] = useState('');
    const healthOptions = ['Saludable', 'En tratamiento', 'Esterilizado', 'Discapacidad'];

    // Selectores
    const [species, setSpecies] = useState('');
    const [otherSpecies, setOtherSpecies] = useState('');
    const [gender, setGender] = useState('');

    // Edad
    const [ageNumber, setAgeNumber] = useState('');
    const [ageUnit, setAgeUnit] = useState('Años');

    // Imagen (Ahora es Base64)
    const [imageBase64, setImageBase64] = useState(null);

    const speciesOptions = ['Perro', 'Gato', 'Hámster', 'Otro'];
    const genderOptions = ['Macho', 'Hembra', 'Desconozco'];
    const ageUnitOptions = ['Meses', 'Años'];

    const handleSubmit = async () => {
        // Validaciones
        if (!name || !species || !description) {
            return Alert.alert('Ups', 'El nombre, la especie y la descripción son obligatorios');
        }
        if (species === 'Otro' && !otherSpecies.trim()) {
            return Alert.alert('Ups', 'Especifica cuál es la especie');
        }
        if (!imageBase64) {
            return Alert.alert('Ups', 'Sube una fotografía de la mascota');
        }
        if (!health) {
            return Alert.alert('Ups', 'Selecciona el estado de salud');
        }

        const user = auth.currentUser;
        if (!user) return Alert.alert('Error', 'Debes iniciar sesión');

        try {
            const finalSpecies = species === 'Otro' ? otherSpecies.trim() : species;
            const finalAge = ageNumber ? `${ageNumber} ${ageUnit.toLowerCase()}` : 'No especificada';

            const newPetRef = push(ref(db, 'adoptions'));
            await set(newPetRef, {
                name,
                species: finalSpecies,
                breed: breed || 'No especificada',
                age: finalAge,
                health: health,
                gender: gender || 'No especificado',
                description,
                imageBase64: imageBase64, // 👈 Guardamos el string Base64
                ownerId: user.uid,
                ownerName: user.displayName || 'Anónimo',
                createdAt: new Date().toISOString(),
            });

            Alert.alert('¡Publicado!', 'La mascota ya está visible para adopción');
            navigation.goBack();
        } catch (error) {
            console.log(error);
            Alert.alert('Error', 'No se pudo guardar la publicación. Intenta de nuevo.');
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={{ flex: 1, backgroundColor: COLORS.background }}
        >
            <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
                <Text style={styles.title}>🐾 Publica una mascota</Text>
                <Text style={styles.subtitle}>Completa los datos para que otros puedan conocerla</Text>

                {/* Imagen */}
                <ImagePickerField imageBase64={imageBase64} onImagePicked={setImageBase64} />

                {/* Nombre */}
                <CustomInput label="Nombre *" value={name} onChangeText={setName} placeholder="Ej. Firulais" />

                {/* Especie con chips */}
                <View style={styles.fieldWrapper}>
                    <Text style={styles.label}>Especie *</Text>
                    <View style={styles.chipRow}>
                        {speciesOptions.map(opt => (
                            <SelectableChip
                                key={opt}
                                label={opt}
                                selected={species === opt}
                                onPress={() => setSpecies(opt)}
                            />
                        ))}
                    </View>
                    {species === 'Otro' && (
                        <CustomInput
                            placeholder="¿Cuál especie?"
                            value={otherSpecies}
                            onChangeText={setOtherSpecies}
                        />
                    )}
                </View>

                {/* Raza */}
                <CustomInput label="Raza" value={breed} onChangeText={setBreed} placeholder="Ej. Mestizo" />

                {/* Edad con unidad */}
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
                                <SelectableChip
                                    key={opt}
                                    label={opt}
                                    selected={ageUnit === opt}
                                    onPress={() => setAgeUnit(opt)}
                                />
                            ))}
                        </View>
                    </View>
                </View>

                {/* Género con chips */}
                <View style={styles.fieldWrapper}>
                    <Text style={styles.label}>Género</Text>
                    <View style={styles.chipRow}>
                        {genderOptions.map(opt => (
                            <SelectableChip
                                key={opt}
                                label={opt}
                                selected={gender === opt}
                                onPress={() => setGender(opt)}
                            />
                        ))}
                    </View>
                </View>

                {/*Estado de salud */}
                <View style={styles.fieldWrapper}>
                    <Text style={styles.label}>Estado de salud *</Text>
                    <View style={styles.chipRow}>
                        {healthOptions.map(opt => (
                            <SelectableChip
                                key={opt}
                                label={opt}
                                selected={health === opt}
                                onPress={() => setHealth(opt)}
                            />
                        ))}
                    </View>
                </View>


                {/* Descripción */}
                <CustomInput
                    label="Descripción *"
                    value={description}
                    onChangeText={setDescription}
                    placeholder="Cuéntanos sobre su personalidad..."
                    multiline
                    numberOfLines={4}
                    style={{ height: 100, textAlignVertical: 'top' }}
                />

                <CustomButton title="Publicar para adopción" onPress={handleSubmit} />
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