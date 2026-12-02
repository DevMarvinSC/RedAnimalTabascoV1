// src/components/TimePickerField.js
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { COLORS } from '../theme/colors';

export default function TimePickerField({ label, value, onChange, placeholder = 'Seleccionar hora' }) {
  const [show, setShow] = useState(false);

  // value viene como string "HH:MM"
  const getTimeValue = () => {
    if (value) {
      const [h, m] = value.split(':').map(Number);
      const d = new Date();
      d.setHours(h, m, 0, 0);
      return d;
    }
    return new Date();
  };

  const handleChange = (event, selectedTime) => {
    if (Platform.OS === 'android') setShow(false);
    if (event.type === 'set' && selectedTime) {
      const hours = String(selectedTime.getHours()).padStart(2, '0');
      const minutes = String(selectedTime.getMinutes()).padStart(2, '0');
      onChange(`${hours}:${minutes}`);
    } else {
      setShow(false);
    }
  };

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity style={styles.inputBox} onPress={() => setShow(true)}>
        <Text style={value ? styles.valueText : styles.placeholderText}>
          {value || placeholder}
        </Text>
      </TouchableOpacity>
      {show && (
        <DateTimePicker
          value={getTimeValue()}
          mode="time"
          is24Hour={true}
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleChange}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: 15 },
  label: { color: COLORS.text, marginBottom: 6, fontWeight: '600' },
  inputBox: { borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, padding: 12, borderRadius: 10 },
  valueText: { color: COLORS.text, fontSize: 14 },
  placeholderText: { color: COLORS.textLight, fontSize: 14 },
});