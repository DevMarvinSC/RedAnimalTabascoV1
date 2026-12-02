import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { ref, push, set, onValue } from 'firebase/database';
import * as Notifications from 'expo-notifications';
import { auth, db } from '../../../firebaseConfig';
import CustomInput from '../../components/CustomInput';
import CustomButton from '../../components/CustomButton';
import SelectableChip from '../../components/SelectableChip';
import DatePickerField from '../../components/DatePickerField';
import TimePickerField from '../../components/TimePickerField';
import { COLORS } from '../../theme/colors';

export default function AddEventScreen({ route, navigation }) {
  const { selectedDate } = route.params || {};
  
  const [title, setTitle] = useState('');
  const [type, setType] = useState('');
  const [date, setDate] = useState(selectedDate || '');
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedPet, setSelectedPet] = useState(null);
  const [myPets, setMyPets] = useState([]);

  const typeOptions = ['Cita Veterinario', 'Vacuna', 'Cumpleaños', 'Medicamento', 'Otro'];

  // Cargar las mascotas del usuario
  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;
    const petsRef = ref(db, 'pets');
    const unsubscribe = onValue(petsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const filtered = Object.keys(data)
          .map(key => ({ id: key, ...data[key] }))
          .filter(p => p.ownerId === user.uid);
        setMyPets(filtered);
      }
    });
    return () => unsubscribe();
  }, []);

  const scheduleNotification = async (eventTitle, eventDate, eventTime, petName) => {
    const { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') {
      const { status: newStatus } = await Notifications.requestPermissionsAsync();
      if (newStatus !== 'granted') {
        console.log('Permiso de notificación denegado');
        return null;
      }
    }

    // Construir fecha del evento
    const eventDateTime = new Date(`${eventDate}T${eventTime || '09:00'}:00`);
    
    // Recordatorio: 1 día antes a las 9:00 AM
    const reminderDate = new Date(eventDateTime);
    reminderDate.setDate(reminderDate.getDate() - 1);
    reminderDate.setHours(9, 0, 0, 0);

    if (reminderDate <= new Date()) {
      console.log('La fecha del recordatorio ya pasó, no se programará');
      return null;
    }

    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: `🐾 Recordatorio: ${eventTitle}`,
          body: `${petName || 'Tu mascota'} tiene ${eventTitle} el ${eventDate}`,
          data: { type: 'agenda', date: eventDate },
        },
        trigger: { date: reminderDate },
      });
      return notificationId;
    } catch (error) {
      console.log('Error al programar notificación:', error);
      return null;
    }
  };

  const handleSubmit = async () => {
    if (!title || !date || !type) {
      return Alert.alert('Ups', 'Completa el título, tipo y fecha');
    }

    const user = auth.currentUser;
    if (!user) return Alert.alert('Error', 'Debes iniciar sesión');

    try {
      const petName = selectedPet ? selectedPet.name : 'Tu mascota';
      const notificationId = await scheduleNotification(title, date, time, petName);

      const newEventRef = push(ref(db, `agenda/${user.uid}`));
      await set(newEventRef, {
        title,
        type,
        date,
        time: time || '',
        notes: notes || '',
        petId: selectedPet?.id || '',
        petName: selectedPet?.name || 'General',
        notificationId: notificationId || '',
        createdAt: new Date().toISOString(),
      });

      Alert.alert('¡Agendado!', 'El evento ha sido creado');
      navigation.goBack();
    } catch (error) {
      console.log(error);
      Alert.alert('Error', 'No se pudo guardar el evento');
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: COLORS.background }}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>📅 Nuevo Evento</Text>

        <CustomInput label="Título *" value={title} onChangeText={setTitle} placeholder="Ej. Vacuna antirrábica" />

        <View style={styles.fieldWrapper}>
          <Text style={styles.label}>Tipo *</Text>
          <View style={styles.chipRow}>
            {typeOptions.map(opt => (
              <SelectableChip key={opt} label={opt} selected={type === opt} onPress={() => setType(opt)} />
            ))}
          </View>
        </View>

        <DatePickerField 
          label="Fecha *" 
          value={date} 
          onChange={setDate} 
          placeholder="Seleccionar fecha" 
        />

        {/* Hora con TimePickerField */}
        <TimePickerField 
          label="Hora (opcional)" 
          value={time} 
          onChange={setTime} 
          placeholder="Seleccionar hora" 
        />

        <View style={styles.fieldWrapper}>
          <Text style={styles.label}>Mascota (opcional)</Text>
          <View style={styles.chipRow}>
            {myPets.map(pet => (
              <SelectableChip 
                key={pet.id} 
                label={pet.name} 
                selected={selectedPet?.id === pet.id} 
                onPress={() => setSelectedPet(pet)} 
              />
            ))}
          </View>
        </View>

        <CustomInput label="Notas" value={notes} onChangeText={setNotes} placeholder="Detalles adicionales..." multiline numberOfLines={3} style={{ height: 80, textAlignVertical: 'top' }} />

        <CustomButton title="Guardar Evento" onPress={handleSubmit} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, paddingBottom: 60 },
  title: { fontSize: 24, fontWeight: 'bold', color: COLORS.text, marginBottom: 20 },
  fieldWrapper: { marginBottom: 16 },
  label: { color: COLORS.text, marginBottom: 6, fontWeight: '600' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap' },
});