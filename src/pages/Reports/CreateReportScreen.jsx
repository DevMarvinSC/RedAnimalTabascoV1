import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native';
import { ref, push, set , get} from 'firebase/database';
import * as Location from 'expo-location';

import { auth, db } from '../../../firebaseConfig';
import CustomInput from '../../components/CustomInput';
import CustomButton from '../../components/CustomButton';
import SelectableChip from '../../components/SelectableChip';
import ImagePickerField from '../../components/ImagePickerField';
import { COLORS } from '../../theme/colors';

export default function CreateReportScreen({ navigation }) {
  const [type, setType] = useState('');
  const [description, setDescription] = useState('');
  const [imageBase64, setImageBase64] = useState(null);
  const [location, setLocation] = useState(null);
  const [loadingLocation, setLoadingLocation] = useState(false);




  const reportTypes = ['Abandono', 'Herido', 'Maltrato', 'Atrapado'];

  const handleGetLocation = async () => {
    setLoadingLocation(true);
    try {
      // 1. Pedir permiso
      let { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert('Permiso denegado', 'Ve a los ajustes de tu celular y permite la ubicación precisa para Expo Go.');
        setLoadingLocation(false);
        return;
      }

      // 2. Verificar si el GPS está encendido
      const servicesEnabled = await Location.hasServicesEnabledAsync();

      if (!servicesEnabled) {
        Alert.alert('GPS Apagado', 'Por favor, enciende la ubicación en tu celular.');
        setLoadingLocation(false);
        return;
      }

      // 3. Intentar obtener ubicación
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Timeout')), 15000)
      );

      const locationPromise = Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const currentLocation = await Promise.race([locationPromise, timeoutPromise]);
      setLocation(currentLocation.coords);


    } catch (error) {
      // 4. Plan B: Última ubicación conocida
      try {
        const lastKnown = await Location.getLastKnownPositionAsync();
        if (lastKnown) {
          setLocation(lastKnown.coords);
          Alert.alert('⚠️ Ubicación aproximada', 'No se pudo obtener señal GPS fresca. Se usó la última ubicación conocida.');
        } else {
          Alert.alert('❌ Error GPS', 'No se pudo obtener la ubicación. Sal al aire libre e intenta de nuevo.');
        }
      } catch (fallbackError) {
        Alert.alert('❌ Error GPS', error.message || 'No se pudo obtener la ubicación');
      }
    } finally {
      setLoadingLocation(false);
    }
  };

  const handleSubmit = async () => {
    if (!type || !description || !imageBase64 || !location) {
      return Alert.alert('Faltan datos', 'Por favor, completa el tipo, descripción, foto y ubicación.');
    }

    const user = auth.currentUser;
    const userSnapshot = await get(ref(db, `users/${user.uid}/phone`));
    const userPhone = userSnapshot.exists() ? userSnapshot.val() : 'No Proporcionado';

    try {
      const newReportRef = push(ref(db, 'reports'));
      await set(newReportRef, {
        type,
        description,
        imageBase64,
        location, // { latitude, longitude }
        reporterId: user.uid,
        reporterName: user.displayName || 'Anónimo',
        status: 'Pendiente',
        reporterPhone: userPhone,
        isActive: true,
        createdAt: new Date().toISOString(),
      });

      Alert.alert('¡Reporte Enviado!', 'Los rescatistas han sido notificados.');
      navigation.goBack();
    } catch (error) {
      console.log(error);
      Alert.alert('Error', 'No se pudo enviar el reporte.');
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: COLORS.background }}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>🚨 Nuevo Reporte</Text>
        <Text style={styles.subtitle}>Ayúdanos a ubicar y rescatar al animal</Text>

        <ImagePickerField imageBase64={imageBase64} onImagePicked={setImageBase64} />

        <View style={styles.fieldWrapper}>
          <Text style={styles.label}>Tipo de Reporte *</Text>
          <View style={styles.chipRow}>
            {reportTypes.map(opt => (
              <SelectableChip key={opt} label={opt} selected={type === opt} onPress={() => setType(opt)} />
            ))}
          </View>
        </View>

        <CustomInput
          label="Descripción de la situación *"
          value={description}
          onChangeText={setDescription}
          placeholder="Ej. Perrito cojeando cerca del parque..."
          multiline
          numberOfLines={4}
          style={{ height: 100, textAlignVertical: 'top' }}
        />

        <View style={styles.locationBox}>
          <Text style={styles.label}>Ubicación *</Text>
          <TouchableOpacity style={styles.gpsButton} onPress={handleGetLocation}>
            <Text style={styles.gpsButtonText}>
              {loadingLocation ? 'Obteniendo GPS...' : location ? '✅ Ubicación capturada' : '📍 Capturar ubicación GPS'}
            </Text>
          </TouchableOpacity>
          {location && (
            <Text style={styles.coordsText}>
              Lat: {location.latitude.toFixed(5)}, Lng: {location.longitude.toFixed(5)}
            </Text>
          )}
        </View>

        <CustomButton title="Enviar Reporte" onPress={handleSubmit} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, paddingBottom: 60 },
  title: { fontSize: 24, fontWeight: 'bold', color: COLORS.text, marginBottom: 6 },
  subtitle: { fontSize: 14, color: COLORS.textLight, marginBottom: 20 },
  fieldWrapper: { marginBottom: 16 },
  label: { color: COLORS.text, marginBottom: 6, fontWeight: '600' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap' },
  locationBox: { marginBottom: 20 },
  gpsButton: { backgroundColor: COLORS.surface, padding: 15, borderRadius: 10, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center' },
  gpsButtonText: { color: COLORS.text, fontWeight: 'bold' },
  coordsText: { textAlign: 'center', marginTop: 8, color: COLORS.primary, fontWeight: 'bold' }
});